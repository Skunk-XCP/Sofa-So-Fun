import { quizStageMs, quizItems, type Sabotage } from "@sofa/shared/quiz";
import { type CSSProperties, useRef, useState } from "react";
import type { RoomReply } from "@sofa/shared/rooms";
import { randomNumber } from "./mini-game-random";
import styles from "./quiz-phone.module.css";

type Choice = { id: string; label: string };

function rearrange(options: Choice[], steps: number) {
  const shuffled = [...options];
  if (shuffled.length < 2) return shuffled;
  const seed = options.reduce(
    (hash, { id }) =>
      Array.from(id).reduce(
        (next, char) => Math.imul(next, 31) + char.charCodeAt(0),
        hash,
      ),
    0,
  );
  const random = randomNumber(seed);
  for (let step = 0; step < steps; step++) {
    // Sattolo moves every choice away from its previous slot.
    for (let index = shuffled.length - 1; index > 0; index--) {
      const other = random(index);
      [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
    }
  }
  return shuffled;
}

// Keep the answer grid in place without rendering hidden choices or answer IDs.
export function ReadingSlots({ locale }: { locale: string }) {
  const label =
    locale === "en"
      ? "Answers unlock after reading"
      : "Réponses disponibles après la lecture";
  return (
    <div className={styles.quizOptions} role="group" aria-label={label}>
      {[1, 2, 3, 4].map((n) => (
        <button
          type="button"
          disabled
          key={n}
          aria-label={(locale === "en" ? "Answer " : "Réponse ") + n}
        />
      ))}
    </div>
  );
}
export function QuizAnswerOptions({
  options,
  selected,
  elapsed,
  duration = quizStageMs.question,
  effect,
  disabled,
  locale,
  onAnswer,
}: {
  options: Choice[];
  selected: string | null;
  elapsed: number;
  duration?: number;
  effect?: Sabotage;
  disabled: boolean;
  locale: string;
  onAnswer?: (id: string) => Promise<RoomReply>;
}) {
  const pointer = useRef<{ slot: number; id: string } | null>(null);
  const [submittedStep, setSubmittedStep] = useState<number>();
  // Derive recovery from the shared question clock, including after a resume.
  const fading = effect === "shrink" || effect === "blur";
  const intensity = Math.min(1, Math.max(0, 2 * (1 - elapsed / duration)));
  const perturbed = effect === "disrupt";
  const step = perturbed ? 1 + Math.floor(elapsed / 1000) : 0;
  const choices = rearrange(options, submittedStep ?? step);
  const moving =
    perturbed && !disabled && selected === null && submittedStep === undefined;
  return (
    <div
      className={styles.quizOptions}
      style={
        fading ? ({ "--intensity": intensity } as CSSProperties) : undefined
      }
      role="group"
      aria-label="Choix de réponse"
    >
      {effect && onAnswer && (
        <p className={styles.quizSabotage} role="status">
          <strong>
            {quizItems[effect].label}{" "}
            {effect === "reverse" ? "active" : "actif"}
          </strong>
          {effect === "chrono" && (
            <span>
              {disabled && selected === null
                ? "Temps écoulé"
                : "Chronophage · 7 secondes en moins"}
            </span>
          )}
          {perturbed && (
            <span>Les réponses changent de place chaque seconde.</span>
          )}
        </p>
      )}
      {choices.map(({ id, label }, slot) => (
        <button
          key={slot}
          type="button"
          lang={locale}
          aria-label={label}
          data-reserve={effect === "shrink" ? label : undefined}
          aria-disabled={!onAnswer || undefined}
          disabled={
            disabled || selected !== null || submittedStep !== undefined
          }
          aria-pressed={selected === id}
          onPointerDown={(event) => {
            if (event.isPrimary && event.button === 0)
              pointer.current = { slot, id };
          }}
          onPointerCancel={() => {
            pointer.current = null;
          }}
          onClick={async (event) => {
            if (!onAnswer) return;
            const captured =
              event.detail > 0 && pointer.current?.slot === slot
                ? pointer.current.id
                : id;
            pointer.current = null;
            setSubmittedStep(step);
            const reply = await onAnswer(captured);
            if (!reply.ok) setSubmittedStep(undefined);
          }}
        >
          <span
            key={id}
            className={
              effect === "blur" && intensity > 0
                ? styles.blur
                : effect === "shrink"
                  ? styles.shrink
                  : effect === "flip"
                    ? styles.flip
                    : effect === "mirror"
                      ? styles.mirror
                      : moving
                        ? styles.quizShiftingChoice
                        : undefined
            }
          >
            {effect === "reverse"
              ? Array.from(label.normalize("NFC")).reverse().join("")
              : label}
          </span>
          {selected === id && (
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path
                stroke="currentColor"
                fill="none"
                strokeWidth="3"
                d="m3 12 6 6L21 5"
              />
            </svg>
          )}
        </button>
      ))}
      {onAnswer && selected !== null && (
        <p role="status">Réponse enregistrée.</p>
      )}
    </div>
  );
}
