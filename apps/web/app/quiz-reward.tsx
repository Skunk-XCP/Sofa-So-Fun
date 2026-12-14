import { quizItems } from "@sofa/shared/quiz";
import type { QuizItem } from "@sofa/shared/quiz";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createSphere } from "./quiz-sphere";
import styles from "./quiz-reward.module.css";

export function QuizReward({
  item,
  onOpen,
  canOpen = true,
  children,
}: {
  item?: QuizItem;
  onOpen: () => Promise<boolean>;
  canOpen?: boolean;
  children?: ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<ReturnType<typeof createSphere> | null>(null);
  const [pending, setPending] = useState(false);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    const draw = (renderer.current ??= createSphere(context));
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let frame = 0;
    function tick(now: number) {
      const done = draw(now, pending || Boolean(item), item, reduced);
      if (done && !settled) setSettled(true);
      if (!reduced) frame = requestAnimationFrame(tick);
    }
    tick(performance.now());
    return () => cancelAnimationFrame(frame);
  }, [pending, item, settled]);

  const awarded = settled ? item : undefined;
  return (
    <main className={styles.screen}>
      <section className={styles.panel} aria-labelledby="reward-title">
        <h1 id="reward-title">Sphère mystère</h1>
        <h2 className={styles.kicker}>Victoire</h2>
        <div className={styles.sphere}>
          <canvas width="640" height="640" ref={canvas} aria-hidden="true" />
          {!item && (
            <button
              type="button"
              aria-label="Ouvrir la sphère"
              className={styles.trigger}
              disabled={!canOpen || pending}
              onClick={async () => {
                setPending(true);
                if (!(await onOpen())) setPending(false);
              }}
            />
          )}
        </div>
        <p className={styles.result} role="status">
          {awarded ? (
            <>
              <span>Objet récupéré</span>
              <strong>{quizItems[awarded].label}</strong>
              {awarded !== "disrupt" && <small>Effet à venir</small>}
            </>
          ) : item || pending ? (
            "Tirage en cours…"
          ) : (
            "Touche la sphère"
          )}
        </p>
        {children}
      </section>
    </main>
  );
}
