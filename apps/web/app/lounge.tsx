import "@fontsource/lilita-one/latin-400.css";
import "@fontsource-variable/nunito/index.css";
import { Link, useLocation } from "react-router";
import type { Preview } from "./room-cast";
import { publicCatalog } from "@sofa/shared/public-routes";
import s from "./lounge.module.css";
import desktop from "./set.webp";
import mobile from "./set-mobile.webp";
import foreground from "./foreground.webp";

export function Decor() {
  return (
    <picture className={s.decor}>
      <source media="(max-aspect-ratio: 1/1)" srcSet={mobile} />
      <img fetchPriority="high" src={desktop} alt="" />
    </picture>
  );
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
  const fromSide = useLocation().state?.side;
  const { lang, scene, progress } = preview,
    fr = lang === "fr";
  const side = scene === "left" ? -1 : scene === "right" ? 1 : 0;
  const selecting =
    (scene === "home" || scene === "catalog" || side !== 0) && progress >= 0.82;
  const detail = scene === "quiz" || scene === "murder";
  const ready = scene === "start";
  const links = publicCatalog[lang];
  const lift = Math.sin(progress * Math.PI);
  return (
    <div
      className={s.stage}
      data-scene={scene}
      data-display={display}
      data-focused={
        (scene === "quiz" && fromSide === 1) ||
        (scene === "murder" && fromSide === -1)
      }
      onKeyDown={(e) => {
        if (!selecting || e.altKey || e.ctrlKey) return;
        if (e.key === "ArrowLeft") onTurn?.(side === 1 ? 0 : -1);
        if (e.key === "ArrowRight") onTurn?.(side === -1 ? 0 : 1);
        if (e.key === "Escape") onTurn?.(0);
      }}
    >
      <div
        className={s.camera}
        style={{ ["--p" as string]: progress, ["--dip" as string]: lift }}
      >
        <Decor />
        <div className={s.screen}>
          <div className={s.logo}>
            SOFA
            <br />
            <em>SO FUN</em>
          </div>
          <span>
            {fr
              ? "Une télé. Vos téléphones. À vous de jouer !"
              : "One TV. Your phones. Game on!"}
          </span>
        </div>
        {!display && !detail && !ready && (
          <div className={s.objects} inert={!selecting}>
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
      <img
        className={s.foreground}
        alt=""
        src={foreground}
        style={{
          transform:
            "translate(-50%, " +
            (135 * progress * progress - 36 * lift) +
            "%) scale(" +
            (1 + 1.2 * progress) +
            ")",
        }}
      />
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
