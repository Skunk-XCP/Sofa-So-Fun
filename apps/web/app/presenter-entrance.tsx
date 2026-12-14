import { useEffect, useRef, useState } from "react";
import type { quizPresenters } from "@sofa/shared/quiz";
import { Presenter } from "./presenter";
import {
  type Entrance,
  paintEntrance,
  endMs,
  brakeMs,
} from "./entrance-motion";
import css from "./entrance.module.css";

export function PresenterEntrance({
  name,
  kind,
  elapsed,
  paused = false,
  slow = false,
}: {
  name: (typeof quizPresenters)[number];
  kind: Entrance;
  elapsed?: number;
  paused?: boolean;
  slow?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [pose, setPose] = useState<HTMLCanvasElement | null>(null);
  const preview = elapsed === undefined;
  useEffect(() => {
    const target = ref.current;
    if (!pose || !target) return;
    const width = Math.round(
      (720 * target.clientWidth) / (target.clientHeight || 720),
    );
    if (width > 0 && target.width !== width) target.width = width;
    const ctx = target.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const start = performance.now();
    let id = 0;
    function frame(now: number) {
      const ms =
        (elapsed ?? 0) +
        (paused ? 0 : Math.max(0, now - start) * (slow ? 0.35 : 1));
      const time = reduced && ms < endMs ? brakeMs + 600 : ms;
      paintEntrance(
        ctx!,
        pose!,
        kind,
        preview ? Math.min(time, brakeMs + 600) : time,
        preview,
      );
      target!.dataset.phase =
        ms >= endMs && !preview
          ? "finished"
          : time < brakeMs
            ? "approach"
            : time < brakeMs + 540
              ? "brake"
              : "rest";
      if (
        !paused &&
        (!preview || !reduced) &&
        ms < (preview ? brakeMs + 600 : endMs)
      )
        id = requestAnimationFrame(frame);
    }
    frame(start);
    return () => cancelAnimationFrame(id);
  }, [pose, kind, elapsed, paused, preview, slow]);
  return (
    <div className={preview ? css.preview : css.overlay}>
      <div className={css.source} aria-hidden="true">
        <Presenter name={name} mood="Pause" onPose={setPose} />
      </div>
      <canvas
        ref={ref}
        className={css.display}
        width={1280}
        height={720}
        aria-label={name + " · " + kind}
      />
    </div>
  );
}
