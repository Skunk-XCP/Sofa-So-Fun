import { useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import {
  defenseTiming,
  quizItems,
  type Defense,
  type DefenseResult,
} from "@sofa/shared/quiz";
import { ItemSlot } from "./quiz-phone";
import { QuizAnswerOptions } from "./quiz-answer-options";
import s from "./defense-lab.module.css";

export const meta = () => [
  { title: "Duel de défenses | Sofa So Fun" },
  { name: "robots", content: "noindex" },
];
const options = ["Piano", "Violon", "Harpe", "Flûte"].map((label, i) => ({
  label,
  id: String(i),
}));
type Round = { id: number; defense: Defense; start: number; active: boolean };
function verdict(result: DefenseResult) {
  if (!result.sent) return "Envoi échoué";
  if (!result.activated) return "Défense non activée";
  if (result.phone || result.pc !== (result.defense === "reflect"))
    return "Effet inattendu";
  return result.pc ? "Attaque renvoyée" : "Attaque bloquée";
}
export default function DefenseLab() {
  const socket = useRef<Socket | null>(null);
  const [ready, setReady] = useState(false);
  const [round, setRound] = useState<Round>();
  const [history, setHistory] = useState<DefenseResult[]>([]);
  const [now, setNow] = useState(0);
  useEffect(() => {
    const client = io("/defense-lab");
    socket.current = client;
    client.on("connect", () => setReady(true));
    client.on("disconnect", () => {
      setReady(false);
      setRound(undefined);
      setHistory([]);
    });
    client.on("round", ({ id, defense }: Pick<Round, "id" | "defense">) => {
      const start = performance.now();
      setNow(start);
      setRound({ id, defense, start, active: false });
      if (defense === "shield") setHistory([]);
    });
    client.on("activated", (id: number) =>
      setRound((r) => (r?.id === id ? { ...r, active: true } : r)),
    );
    client.on("result", (result: DefenseResult) => {
      setNow(performance.now());
      setHistory((list) => [...list, result]);
    });
    client.on("complete", () => setRound(undefined));
    return () => {
      client.disconnect();
      socket.current = null;
    };
  }, []);
  useEffect(() => {
    if (!round) return;
    const timer = setInterval(() => setNow(performance.now()), 50);
    return () => clearInterval(timer);
  }, [round]);
  const result = history.find((r) => r.defense === round?.defense);
  const age = round ? now - round.start : 0;
  const left = Math.max(0, defenseTiming.attack - age);
  const start = (
    <button disabled={!ready} onClick={() => socket.current?.emit("start")}>
      {!ready ? "Connexion…" : history.length ? "Rejouer" : "Commencer"}
    </button>
  );
  return (
    <main className={s.stage}>
      <div className={s.panel}>
        <small>Quiz Sabotage · Défenses</small>
        {round ? (
          <>
            <h1>{quizItems[round.defense].label}</h1>
            <div className={s.bar}>
              <i
                style={{
                  width: Math.min(100, (age / defenseTiming.end) * 100) + "%",
                }}
              />
            </div>
            <p role="status">
              {result
                ? verdict(result)
                : "Perturbateur dans " + Math.ceil(left / 1000) + " s"}
            </p>
            <div className={s.duel}>
              {(["phone", "pc"] as const).map((side) => (
                <section
                  key={side}
                  aria-label={side === "phone" ? "Toi" : "Joueur PC"}
                  data-hit={!!result?.[side]}
                >
                  <h2>{side === "phone" ? "Toi" : "Joueur PC"}</h2>
                  <strong>
                    {!result
                      ? "En attente"
                      : !result.sent
                        ? "Erreur"
                        : result[side]
                          ? "Perturbateur"
                          : "Aucun effet"}
                  </strong>
                  <QuizAnswerOptions
                    options={options}
                    selected={null}
                    effect={result?.[side] ? "disrupt" : undefined}
                    elapsed={Math.max(0, age - defenseTiming.attack)}
                    disabled={false}
                    locale="fr"
                  />
                </section>
              ))}
            </div>
            <button
              disabled={round.active || !!result || !left}
              onClick={() => socket.current?.emit("activate", round.id)}
            >
              {round.active
                ? "Défense activée"
                : result || !left
                  ? "Trop tard"
                  : round.defense === "shield"
                    ? "Activer mon bouclier"
                    : "Activer mon miroir"}
            </button>
          </>
        ) : history.length === 2 ? (
          <>
            <h1>Bilan du duel</h1>
            {history.map((r) => (
              <article key={r.defense}>
                <h2>{quizItems[r.defense].label}</h2>
                <strong>{verdict(r)}</strong>
                <p>Toi · {r.phone ? "Perturbateur" : "Aucun effet"}</p>
                <p>Joueur PC · {r.pc ? "Perturbateur" : "Aucun effet"}</p>
              </article>
            ))}
            {start}
          </>
        ) : (
          <>
            <h1>Duel de défenses</h1>
            <div className={s.icons}>
              <ItemSlot item="shield" />
              <ItemSlot item="reflect" />
            </div>
            <p>Deux manches de 6 secondes.</p>
            <p>
              Active ta défense avant la frappe du joueur PC à 4 secondes.
              Observe ensuite les réponses des deux côtés.
            </p>
            {start}
          </>
        )}
      </div>
    </main>
  );
}
