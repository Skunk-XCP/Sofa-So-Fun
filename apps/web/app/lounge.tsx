import type { Theme } from "./salon-calendar";
import "@fontsource/lilita-one/latin-400.css";
import "@fontsource-variable/nunito/index.css";
import { useEffect, useState, useRef } from "react";
import { Link, useLocation } from "react-router";
import type { Preview } from "./room-cast";
import { publicCatalog } from "@sofa/shared/public-routes";
import s from "./lounge.module.css";

// Vite only bundles URLs here. The browser requests the selected framing.
const files = import.meta.glob<string>("./salon/**/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
function frame(theme: Theme, mobile: boolean, progress: number, angle: number) {
  const folder = theme === "christmas" ? "" : theme + "/";
  const still = (name: string) => files["./salon/" + folder + name + ".webp"];
  const prefix = mobile ? "mobile-" : "";
  const track = mobile ? "phone" : "wide";
  if (Math.abs(angle) === 10)
    return still(prefix + (angle < 0 ? "dossier" : "quiz"));
  if (angle !== 0)
    return still(
      track +
        (angle < 0 ? "File" : "Quiz") +
        String(Math.abs(angle)).padStart(3, "0"),
    );
  const total = mobile ? 24 : 36;
  const index = Math.round(total * progress);
  if (index === 0) return still(mobile ? "mobile-salon" : "wide-start");
  if (index === total) return still(prefix + "meuble");
  return still(track + String(index).padStart(3, "0"));
}
export function Decor({
  theme,
  progress = 0,
  angle = 0,
}: {
  theme?: Theme;
  progress?: number;
  angle?: number;
}) {
  if (!theme)
    return (
      <noscript>
        <Decor theme="classic" progress={progress} angle={angle} />
      </noscript>
    );
  return (
    <picture data-theme={theme} className={s.decor}>
      <source
        media="(max-aspect-ratio: 1/1)"
        srcSet={frame(theme, true, progress, angle)}
      />
      <img
        fetchPriority="high"
        src={frame(theme, false, progress, angle)}
        alt=""
      />
    </picture>
  );
}

function useCamera(preview: Preview) {
  const { scene, progress, theme } = preview;
  const fromSide = useLocation().state?.side;
  const goal =
    scene === "left" || scene === "murder"
      ? -10
      : scene === "right" || scene === "quiz"
        ? 10
        : 0;
  const [angle, setAngle] = useState(() =>
    (scene === "quiz" && fromSide === 1) ||
    (scene === "murder" && fromSide === -1)
      ? goal
      : 0,
  );
  const previous = useRef(angle);
  useEffect(() => {
    const start = previous.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (start === goal || reduced) {
      previous.current = goal;
      setAngle(goal);
      return;
    }
    let request = 0;
    const then = performance.now();
    function step(now: number) {
      const t = Math.min(
        1,
        Math.max(0, now - then) / (scene === "start" ? 735 : 550),
      );
      previous.current = Math.round(start + (goal - start) * t);
      setAngle(previous.current);
      if (t < 1) request = requestAnimationFrame(step);
    }
    request = requestAnimationFrame(step);
    return () => cancelAnimationFrame(request);
  }, [goal, scene]);
  // Prepare one leg at a time. Never start the lateral shots at the table.
  const forward = scene === "home" && progress < 0.25;
  const second = scene === "home" && progress >= 0.25 && progress < 0.75;
  const sides =
    progress >= 0.75 &&
    (scene === "home" ||
      scene === "catalog" ||
      scene === "left" ||
      scene === "right");
  useEffect(() => {
    if (!theme || (!forward && !second && !sides)) return;
    const view = matchMedia("(max-aspect-ratio: 1/1)");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let generation = 0;
    const warm = () => {
      const current = ++generation;
      if (motion.matches) return;
      const mobile = view.matches;
      const count = mobile ? 24 : 36;
      const queue: string[] = [];
      if (sides)
        for (let i = 1; i <= 10; i++) {
          queue.push(frame(theme, mobile, 1, i), frame(theme, mobile, 1, -i));
        }
      if (forward || second) {
        for (
          let i = second ? count / 2 + 1 : 1;
          i <= (second ? count : count / 2);
          i++
        )
          queue.push(frame(theme, mobile, i / count, 0));
      }
      async function prepare() {
        while (current === generation && queue.length) {
          const image = new Image();
          image.fetchPriority = "low";
          image.src = queue.shift()!;
          // A missed preload must not block subsequent views.
          await image.decode().catch(() => undefined);
        }
      }
      void prepare();
      void prepare();
    };
    warm();
    view.addEventListener("change", warm);
    motion.addEventListener("change", warm);
    return () => {
      generation++;
      view.removeEventListener("change", warm);
      motion.removeEventListener("change", warm);
    };
  }, [forward, second, sides, theme]);
  return angle;
}
export function Lounge({
  preview,
  display = false,
  onTurn,
}: {
  preview: Preview;
  display?: boolean;
  onTurn?: (side: -1 | 0 | 1) => void;
}) {
  const angle = useCamera(preview);
  const { lang, scene, progress } = preview,
    fr = lang === "fr";
  const side = scene === "left" ? -1 : scene === "right" ? 1 : 0;
  const selecting =
    (scene === "home" || scene === "catalog" || side !== 0) && progress === 1;
  const detail = scene === "quiz" || scene === "murder";
  const ready = scene === "start";
  const links = publicCatalog[lang];

  return (
    <div
      className={s.stage}
      data-scene={scene}
      data-display={display}
      data-angle={angle}
      onKeyDown={(e) => {
        if (!selecting || e.altKey || e.ctrlKey) return;
        if (e.key === "ArrowLeft") onTurn?.(side === 1 ? 0 : -1);
        if (e.key === "ArrowRight") onTurn?.(side === -1 ? 0 : 1);
        if (e.key === "Escape") onTurn?.(0);
      }}
    >
      <div
        className={s.camera}
        style={
          {
            "--tv-focus":
              Math.max(0, progress * 2 - 1) * (1 - Math.abs(angle) / 10),
          } as React.CSSProperties
        }
      >
        <Decor
          theme={preview.theme ?? (display ? "classic" : undefined)}
          progress={progress}
          angle={angle}
        />
        {!display && !detail && !ready && (
          <div
            className={s.objects}
            inert={!selecting || (angle !== 0 && Math.abs(angle) !== 10)}
          >
            <Link
              className={s.file}
              aria-label="Murder Party"
              tabIndex={side === 1 ? -1 : 0}
              state={{ side }}
              to={links.murder}
            />
            <Link
              className={s.bell}
              aria-label="Quiz Sabotage"
              tabIndex={side === -1 ? -1 : 0}
              state={{ side }}
              to={links.quiz}
            />
          </div>
        )}
      </div>

      {!display && selecting && (
        <div className={s.turn}>
          {side !== -1 && (
            <button
              aria-label={
                side === 1
                  ? fr
                    ? "Recentrer"
                    : "Center"
                  : fr
                    ? "Vers le dossier"
                    : "Look at the folder"
              }
              onClick={() => onTurn?.(side === 1 ? 0 : -1)}
            >
              ‹
            </button>
          )}
          {side !== 1 && (
            <button
              aria-label={
                side === -1
                  ? fr
                    ? "Recentrer"
                    : "Center"
                  : fr
                    ? "Vers le buzzer"
                    : "Look at the buzzer"
              }
              onClick={() => onTurn?.(side === -1 ? 0 : 1)}
            >
              ›
            </button>
          )}
        </div>
      )}
      {display && detail && (
        <div className={s.caption}>
          {scene === "quiz"
            ? "Quiz Sabotage"
            : fr
              ? "Murder Party · Prochainement"
              : "Murder Party · Coming soon"}
        </div>
      )}
    </div>
  );
}
