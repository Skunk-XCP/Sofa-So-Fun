import { useEffect, useRef, useState } from "react";
import type { Rive } from "@rive-app/canvas";
import wasm from "@rive-app/canvas/rive.wasm?url";
import fallback from "@rive-app/canvas/rive_fallback.wasm?url";
import vince from "./presenters/vince-volt.riv?url";
import jojo from "./presenters/jojo-boom.riv?url";
import type { quizPresenters } from "@sofa/shared/quiz";

import { moods } from "./presenter-moods";
// Order follows the Mood input of the Rive projects.
const tracks = [
  [0, 20, 21, 22],
  [1],
  [2],
  [3],
  [4],
  [5],
  [6],
  [7],
  [8, 9, 10, 11],
  [12, 13, 14, 15],
  [16],
  [17],
  [18],
  [19],
];
type Props = {
  variant?: number;
  pull?: number;
  onPose?: (source: HTMLCanvasElement) => void;
  name: (typeof quizPresenters)[number];
  mood: (typeof moods)[number];
  className?: string;
};
export function Presenter({
  name,
  mood,
  className,
  variant = 0,
  pull,
  onPose,
}: Props) {
  const finalShot = mood === "Fin de partie";
  const controlled = pull !== undefined;
  const canvas = useRef<HTMLCanvasElement>(null);
  const instance = useRef<Rive | null>(null);
  const [ready, setReady] = useState<Rive | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    const el = canvas.current!;
    let disposed = false;
    setError(false);
    const fail = () => {
      if (!disposed) setError(true);
    };
    import("@rive-app/canvas")
      .then(({ Rive, RuntimeLoader, Layout, Fit, Alignment }) => {
        if (disposed) return;
        RuntimeLoader.setWasmUrl(wasm);
        RuntimeLoader.setWasmFallbackUrl(fallback);
        RuntimeLoader.setWasmThreadsUrl(null);
        const player = new Rive({
          canvas: el,
          layout: new Layout({
            fit: Fit.None,
            alignment: Alignment.BottomCenter,
          }),
          src: name === "Vince Volt" ? vince : jojo,
          ...(onPose
            ? { animations: "Pause", autoplay: false }
            : controlled
              ? { animations: "Lever", autoplay: false }
              : { stateMachine: "Presenter", autoplay: true }),
          onLoad() {
            if (!disposed) setReady(player);
          },
          onLoadError: fail,
        });
        instance.current = player;
      })
      .catch(fail);
    return () => {
      disposed = true;
      instance.current?.cleanup();
      instance.current = null;
    };
  }, [name, controlled, finalShot, onPose]);
  useEffect(() => {
    if (!ready || ready !== instance.current) return;
    if (onPose) {
      ready.scrub("Pause", 0.1);
      const frame = requestAnimationFrame(() => {
        if (canvas.current) onPose(canvas.current);
      });
      return () => cancelAnimationFrame(frame);
    }
    if (pull !== undefined) {
      ready.scrub("Lever", pull);
      return;
    }
    const input = ready
      .stateMachineInputs("Presenter")
      ?.find((i) => i.name === "Mood");
    if (input)
      input.value =
        tracks[moods.indexOf(mood)][variant] ?? tracks[moods.indexOf(mood)][0];
  }, [ready, mood, variant, pull, onPose]);
  const drawing = (
    <canvas
      hidden={error}
      className={finalShot ? undefined : className}
      style={
        finalShot
          ? {
              position: "absolute",
              bottom: 0,
              left: 0,
              width: "100%",
              height: "250%",
              pointerEvents: "none",
            }
          : undefined
      }
      aria-label={name + " · " + mood}
      ref={canvas}
      width={600}
      height={finalShot ? 2000 : 800}
    />
  );
  return (
    <>
      {finalShot ? (
        <span
          className={className}
          style={{ display: "block", aspectRatio: "3/4" }}
        >
          {drawing}
        </span>
      ) : (
        drawing
      )}
      {error && <span role="alert">Animation indisponible</span>}
    </>
  );
}
