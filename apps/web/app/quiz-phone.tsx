import { useEffect, useRef, type ReactNode } from "react";
import { quizItems, type QuizItem } from "@sofa/shared/quiz";
import { createQuizGraphics } from "./quiz-sphere";
import s from "./quiz-phone.module.css";

type DisplayItem = QuizItem | "blur";
function itemName(item: DisplayItem) {
  return item === "blur" ? "Flou" : quizItems[item].label;
}
export function ItemIcon({ item }: { item: DisplayItem }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c || !item) return;
    c.clearRect(0, 0, 320, 320);
    c.save();
    c.translate(160, 160);
    createQuizGraphics(c).icon(item);
    c.restore();
  }, [item]);
  return <canvas aria-hidden="true" ref={ref} width={320} height={320} />;
}
export function ItemSlot({ item }: { item?: DisplayItem }) {
  return (
    <footer className={s.inventory}>
      <div
        className={s.slot}
        data-filled={!!item}
        role="img"
        aria-label={
          item ? "Objet : " + itemName(item) : "Emplacement d’objet vide"
        }
      >
        {item ? (
          <ItemIcon item={item} />
        ) : (
          <svg
            viewBox="0 0 32 32"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M16 2 29 9v14l-13 7-13-7V9Z M3 9l13 7 13-7 M16 16v14 M9.5 5.5l13 7" />
          </svg>
        )}
      </div>
      <span>{item ? itemName(item) : "Objet"}</span>
    </footer>
  );
}

export function QuizPhone({
  score,
  number,
  total,
  item,
  remaining,
  duration,
  notice,
  onPause,
  onStop,
  children,
}: {
  score: number;
  number: number;
  total: number;
  item?: QuizItem;
  remaining: number;
  duration: number;
  notice?: string | null;
  onPause?: () => void;
  onStop?: () => void;
  children: ReactNode;
}) {
  return (
    <main className={s.stage}>
      <div className={s.controller}>
        <header className={s.top}>
          <div className={s.score}>
            <svg aria-hidden="true" viewBox="0 0 32 32">
              <path
                fill="#ffda38"
                stroke="#ffac14"
                strokeWidth="2"
                strokeLinejoin="round"
                d="m16 2 4.5 9 10 1.5-7.3 7 1.8 10-9-4.8-9 4.8 1.8-10-7.3-7 10-1.5Z"
              />
            </svg>
            <span>Ton score : </span>
            {score}
          </div>
          <h1 aria-label="Quiz Sabotage">
            Quiz <b>Sabotage</b>
          </h1>
          <div className={s.controls}>
            {onStop && (
              <button aria-label="Interrompre la partie" onClick={onStop}>
                <svg viewBox="0 0 24 24">
                  <rect x="5" y="5" width="14" height="14" rx="3" />
                </svg>
              </button>
            )}
            <button
              aria-label="Mettre en pause"
              disabled={!onPause}
              onClick={onPause}
            >
              <svg viewBox="0 0 24 24">
                <path d="M5 4h5v16H5zm9 0h5v16h-5z" />
              </svg>
            </button>
          </div>
        </header>
        <div className={s.timer}>
          <div>
            Question <strong>{number}</strong>
            <span> / {total}</span>
          </div>
          <b>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="14" r="8" />
              <path d="M10 2h4m-2 0v3m6 3 2-2m-8 4v4l2 1" />
            </svg>
            {Math.ceil(remaining / 1000)} s
          </b>
          <progress
            aria-label="Temps restant"
            value={remaining}
            max={duration}
          />
        </div>
        {notice && <p role="status">{notice}</p>}
        {children}
        <ItemSlot item={item} />
      </div>
    </main>
  );
}
