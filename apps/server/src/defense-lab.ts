import type { Namespace } from "socket.io";
import {
  defenseTiming,
  quizPrivateView,
  type DefenseResult,
  type Defense,
} from "@sofa/shared/quiz";
import { quizSabotage } from "./engine/quiz";

// One isolated game instance per trial, with no membership in the room namespace.
export function defenseRound(defense: Defense) {
  const game = quizSabotage.create(["phone", "pc"], "fr", {
    directMiniGame: true,
    trialDefense: defense,
  });
  game.onDeadline!(); // countdown -> mini
  game.onDeadline!(); // no rewards -> interlude
  const started = performance.now();
  let locked = false;
  return {
    activate() {
      if (locked || performance.now() - started >= defenseTiming.attack)
        return false;
      return game.sabotage!("phone", "phone") === "ok";
    },
    attack(): DefenseResult {
      locked = true;
      const sent = game.sabotage!("pc", "phone") === "ok";
      game.onDeadline!(); // interlude -> reading
      game.onDeadline!(); // reading -> question
      const phone = quizPrivateView.parse(game.privateView("phone"));
      const pc = quizPrivateView.parse(game.privateView("pc"));
      return {
        defense,
        sent,
        activated: phone.used === defense,
        phone: phone.effect === "disrupt",
        pc: pc.effect === "disrupt",
      };
    },
  };
}
export function attachDefenseLab(ns: Namespace) {
  ns.use((socket, next) => {
    const { origin, host } = socket.handshake.headers;
    if (origin && origin !== "http://" + host && origin !== "https://" + host)
      return next(new Error("origine_invalide"));
    next();
  });
  ns.on("connection", (socket) => {
    let round: ReturnType<typeof defenseRound> | undefined;
    let id = 0;
    let timer: ReturnType<typeof setTimeout>;
    function begin(defense: Defense) {
      const current = defenseRound(defense);
      round = current;
      socket.emit("round", { id: ++id, defense });
      timer = setTimeout(() => {
        socket.emit("result", current.attack());
        timer = setTimeout(() => {
          if (defense === "shield") begin("reflect");
          else {
            round = undefined;
            socket.emit("complete");
          }
        }, defenseTiming.end - defenseTiming.attack);
      }, defenseTiming.attack);
    }
    socket.on("start", () => {
      if (!round) begin("shield");
    });
    socket.on("activate", (token: unknown) => {
      if (token === id && round?.activate()) socket.emit("activated", id);
    });
    socket.on("disconnect", () => clearTimeout(timer));
  });
}
