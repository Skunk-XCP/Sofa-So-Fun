import {
  rewardBrakeMs as brakeMs,
  quizItemIds,
  type QuizItem,
} from "@sofa/shared/quiz";

const tau = Math.PI * 2;
const iconMs = 40;

// Centre each of the last six icons long enough to recognise it.
const intervals = [200, 240, 310, 410, 580, 830];
const fastMs = brakeMs - intervals.reduce((sum, ms) => sum + ms, 0);
export function reelPosition(initial: number, age: number, target: number) {
  const count = quizItemIds.length;
  const startSpeed = 1 / iconMs;
  const endSpeed = 1 / intervals[0];
  const distance = (fastMs * (startSpeed + endSpeed)) / 2;
  const end =
    target +
    count *
      Math.round((initial + distance + intervals.length - target) / count);
  const pivot = end - intervals.length;
  if (age < fastMs) {
    const t = Math.max(0, age / fastMs);
    // Match the exact sector while preserving the entry and exit speeds.
    return (
      initial +
      fastMs * t * (startSpeed + ((endSpeed - startSpeed) * t) / 2) +
      (pivot - initial - distance) * t * t * (3 - 2 * t)
    );
  }
  let remaining = age - fastMs;
  for (const [index, duration] of intervals.entries()) {
    if (remaining < duration) {
      const t = remaining / duration;
      const ease = t * t * (3 - 2 * t);
      return pivot + index + (index === 0 ? t + t * t - t * t * t : ease);
    }
    remaining -= duration;
  }
  return end;
}

export function createQuizGraphics(c: CanvasRenderingContext2D) {
  function gradient(g: CanvasGradient, colors: string[]) {
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function oval(
    x: number,
    y: number,
    r: number,
    h: number,
    fill: string | CanvasGradient,
    angle = 0,
  ) {
    c.beginPath();
    c.ellipse(x, y, r, h, angle, 0, tau);
    c.fillStyle = fill;
    c.fill();
  }
  function glow(x: number, y: number, r: number, color: string) {
    oval(
      x,
      y,
      r,
      r,
      gradient(c.createRadialGradient(x, y, 0, x, y, r), [
        color,
        "transparent",
      ]),
    );
  }
  function star(x: number, y: number, r: number) {
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    c.fillStyle = "#fffbe8";
    c.fill(
      new Path2D(
        "M0 -1 Q.06 -.06 .78 0 Q.06 .06 0 1 Q-.06 .06 -.78 0 Q-.06 -.06 0 -1",
      ),
    );
    c.restore();
  }
  function candy(
    d: string,
    colors: string[],
    top = -95,
    bottom = 95,
    border = 9,
  ) {
    const p = new Path2D(d);
    c.lineJoin = "round";
    c.lineWidth = border;
    c.strokeStyle = "#2a052e";
    c.save();
    c.translate(0, 7);
    c.stroke(p);
    c.fillStyle = "#530d41";
    c.fill(p);
    c.restore();
    c.stroke(p);
    c.fillStyle = gradient(c.createLinearGradient(0, top, 0, bottom), colors);
    c.fill(p);
    c.save();
    c.clip(p);
    c.translate(0, 4);
    c.lineWidth = 5;
    c.strokeStyle = "#ffffff78";
    c.stroke(p);
    c.restore();
  }
  const gold = ["#fff686", "#ffde00", "#ffb400", "#ff7100"],
    pink = ["#ff9bdf", "#ff3184", "#ed0053", "#a50058"],
    blue = ["#abffff", "#00edfe", "#0999fb", "#1741d9"];

  function icon(item: QuizItem | "blur") {
    c.save();
    if (item === "disrupt") {
      const arrow =
        "M-112 -40 Q-142 -62 -111 -83 C-6 -104 -23 40 63 40 L63 13 Q63 4 74 13 L125 58 Q134 67 124 76 L74 111 Q63 119 63 107 L63 84 C-47 84 -31 -57 -112 -40 Z";
      c.save();
      c.scale(1, -1);
      candy(arrow, ["#bd78ff", "#9d27ff", "#690abe"]);
      c.restore();
      candy(arrow, pink);
      oval(85, 51, 17, 5, "#ffffffbc", 0.55);
    } else if (item === "shrink") {
      candy("M7 39L39 7L120 85Q140 104 119 122Q101 140 83 120Z", pink, 10, 122);
      candy("M14 51L51 14L67 30L30 67Z", gold, 14, 67);
      candy(
        "M-33 -129A96 96 0 1 1 -33 63A96 96 0 1 1 -33 -129Z",
        gold,
        -129,
        63,
      );
      candy(
        "M-33 -109A76 76 0 1 1 -33 43A76 76 0 1 1 -33 -109Z",
        blue,
        -109,
        43,
        6,
      );
      candy(
        "M-72 -46H6Q18 -46 18 -33Q18 -20 6 -20H-72Q-84 -20 -84 -33Q-84 -46 -72 -46Z",
        ["#ffffff", "#d8f8ff"],
        -46,
        -20,
        6,
      );
      oval(-68, -81, 20, 7, "#fffe", -0.6);
      star(35, -99, 29);
    } else if (item === "blur") {
      c.rotate(-0.1);
      candy(
        "M-138 -47L-96 -99Q-74 -106 -80 -83L-113 -19H-138ZM138 -47L96 -99Q74 -106 80 -83L113 -19H138Z",
        pink,
        -100,
        -20,
      );
      candy(
        "M-143 -57Q-78 -75 -15 -46Q0 -41 15 -46Q78 -75 143 -57V-26L133 -19Q130 61 74 66Q16 71 10 -7Q0 -18 -10 -7Q-16 71 -74 66Q-130 61 -133 -19L-143 -26Z",
        gold,
        -67,
        66,
      );
      for (const sign of [-1, 1]) {
        c.save();
        c.scale(sign, 1);
        candy(
          "M32 -27Q69 -46 113 -35Q120 44 73 44Q31 44 32 -27Z",
          ["#dcffff", "#54eafa", "#488bfa", "#7037ee"],
          -40,
          46,
          6,
        );
        c.restore();
        oval(sign * 73 - 10, -9, 24, 6, "#fffd", -0.86);
        oval(sign * 73 + 4, -3, 20, 3, "#fffb", -0.86);
      }
      star(110, -55, 31);
      star(-94, 56, 19);
    } else if (item === "flip") {
      candy(
        "M-128 -18A123 123 0 0 1 101 -65L135 -83L121 12L37 -31L68 -46A82 82 0 0 0 -87 -12Z",
        gold,
        -120,
        12,
      );
      candy("M-76 -14H76V33H25V128H-25V33H-76Z", blue, -14, 128);
    } else if (item === "chrono") {
      candy(
        "M-76 -104H76Q76 -34 22 0Q76 34 76 104H-76Q-76 34 -22 0Q-76 -34 -76 -104Z",
        blue,
      );
      candy("M-48 -60H48L6 0V52L56 90H-56L-6 52V0Z", gold);
      for (const y of [-109, 108]) {
        c.save();
        c.translate(0, y);
        candy("M-98 -17H98V17H-98Z", pink, -17, 17);
        c.restore();
      }
      star(77, -48, 32);
    } else if (item === "double") {
      c.save();
      c.rotate(-0.16);
      candy(
        "M-138 -29L-108 -59L-77 -25L-47 -59L-19 -29L-49 3L-19 35L-47 65L-77 33L-108 65L-138 35L-106 3Z",
        pink,
      );
      candy(
        "M-1 -51Q6 -116 75 -104Q139 -99 123 -38Q116 -12 54 46H125V90H-4V47L69 -29Q94 -64 58 -62Q42 -62 39 -38Z",
        gold,
      );
      c.restore();
      star(109, -88, 27);
    } else if (item === "reflect") {
      candy(
        "M0 -120Q46 -78 108 -73Q110 57 0 126Q-110 57 -108 -73Q-46 -78 0 -120",
        ["#ffa5f6", "#7e25ff", "#471199"],
      );
      candy("M-122 -12L-33 -86V-43Q113 -54 65 78Q51 2 -33 7V53Z", gold);
      star(84, -77, 30);
    } else if (item === "mirror") {
      c.save();
      c.rotate(0.35);
      candy("M-17 26H17L24 118Q0 141 -24 118Z", gold);
      candy("M0 -123 A91 94 0 1 1 -0.1 -123Z", gold);
      candy("M0 -103 A71 74 0 1 1 -0.1 -103Z", blue, -105, 50, 5);
      oval(-27, -43, 10, 40, "#fff9", 0.2);
      c.restore();
      star(106, -95, 33);
      star(126, -35, 19);
      star(76, -131, 15);
    } else if (item === "reverse") {
      const arrow =
        "M-110 -9Q-110 -80 -43 -80H57V-116L137 -57 57 1V-36H-40Q-66 -36 -66 -9Z";
      candy(arrow, ["#ff9990", "#ff312d", "#9f0826"], -120, 0);
      c.save();
      c.rotate(Math.PI);
      candy(arrow, ["#ceff84", "#3cec51", "#009945"], -120, 0);
      c.restore();
    } else if (item === "shield") {
      candy(
        "M0 -120 Q46 -78 108 -73 Q110 57 0 126 Q-110 57 -108 -73 Q-46 -78 0 -120",
        ["#f2ffff", "#71e6ff", "#227bc0", "#ccfaff"],
        -120,
        126,
      );
      candy(
        "M0 -94 Q45 -60 87 -56 Q85 40 0 100 Q-85 40 -87 -56 Q-45 -60 0 -94",
        blue,
        -94,
        100,
        5,
      );
      c.fillStyle = "#01ebdba6";
      c.fill(new Path2D("M0 -94 V100 Q-85 40 -87 -56 Q-45 -60 0 -94"));
      star(68, -62, 32);
    } else {
      candy("M0 -112 A112 112 0 0 0 0 112 Z", gold, -112, 112);
      oval(-58, -69, 10, 32, "#fffde5", 0.79);
      oval(-86, -29, 6, 8, "white");
      for (let i = 0; i < 10; i++) {
        const a = -1.38 + (i * 2.76) / 9,
          x = 112 * Math.cos(a),
          y = 112 * Math.sin(a);
        oval(x, y + 3, 15, 16, "#470632");
        oval(
          x,
          y,
          12,
          12,
          gradient(c.createLinearGradient(x, y - 12, x, y + 12), gold),
        );
        oval(x - 3, y - 5, 4, 3, "white", -0.5);
      }
    }
    c.restore();
  }
  return { icon, oval, glow, star };
}
export function createSphere(c: CanvasRenderingContext2D) {
  const { icon, oval, glow, star } = createQuizGraphics(c);
  function ring(phase: number, front: boolean) {
    // Rigid rotation around one inclined world axis, one revolution in five seconds.
    const tilt = 0.49,
      cone = 1.16,
      radius = 273;
    const point = (a: number) => {
      const x = Math.cos(a),
        y = Math.sin(a) * Math.cos(cone),
        z = Math.sin(a) * Math.sin(cone);
      const across = x * Math.cos(phase) - y * Math.sin(phase);
      const up = x * Math.sin(phase) + y * Math.cos(phase);
      return [
        radius * across,
        radius * (up * Math.cos(tilt) + z * Math.sin(tilt)),
        z * Math.cos(tilt) - up * Math.sin(tilt),
      ];
    };
    const start =
      Math.atan2(-point(0)[2], point(Math.PI / 2)[2]) + (front ? 0 : Math.PI);
    c.save();
    c.rotate(-0.42);
    c.lineCap = "round";
    c.beginPath();
    for (let j = 0; j <= 160; j++) {
      const [x, y] = point(start + (Math.PI * j) / 160);
      c.lineTo(x, y);
    }
    c.shadowColor = "#368dff";
    c.shadowBlur = 18;
    c.lineWidth = 10;
    c.strokeStyle = front ? "#4ebeff9c" : "#409dff79";
    c.stroke();
    c.lineWidth = front ? 4 : 3;
    c.shadowBlur = 7;
    c.strokeStyle = front ? "#cbf6ff" : "#81c9ff";
    c.stroke();
    for (let i = 48; i >= 0; i--) {
      const [x, y, z] = point(0.16 - i * 0.015);
      if (z >= 0 !== front) continue;
      const strength = 1 - i / 49;
      const size = (1 + 5 * strength) * (1 + 0.3 * z);
      c.globalAlpha = strength;
      oval(x, y, size, size, "#dcfaff");
      if (i === 0) {
        glow(x, y, 48, "#52cfff");
        star(x, y, 22 + 6 * z);
      }
    }
    c.restore();
  }

  const start = performance.now();
  let brakingAt: number | undefined;
  function draw(
    now: number,
    stopping: boolean,
    item: QuizItem | undefined,
    reduced: boolean,
  ) {
    const elapsed = Math.max(0, now - start);
    if (stopping && brakingAt === undefined) brakingAt = elapsed;
    if (!stopping) brakingAt = undefined;
    const progress =
      brakingAt === undefined
        ? 0
        : Math.min(1, Math.max(0, (elapsed - brakingAt) / brakeMs));
    const settled = Boolean(item) && progress === 1;
    const phase = reduced ? 0 : (tau * elapsed) / 5000;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, 640, 640);
    c.translate(320, 320);
    ring(phase, false);
    const glass = c.createRadialGradient(-22, -35, 0, 0, 0, 245);
    for (const [a, col] of [
      [0, "#922cd7"],
      [0.58, "#511074"],
      [0.87, "#310d50"],
      [0.97, "#72225f"],
      [1, "#e37282"],
    ] as const)
      glass.addColorStop(a, col);
    oval(0, 0, 245, 245, glass);
    c.strokeStyle = "#fff1bc";
    c.lineWidth = 5;
    c.shadowBlur = 16;
    c.shadowColor = "#ff9066";
    c.stroke();
    c.shadowBlur = 0;
    oval(-121, -158, 65, 21, "#ffffff26", -0.65);
    oval(-130, -169, 39, 12, "#fffaff", -0.65);
    oval(-175, -127, 8, 7, "#ffdeef");

    // Land on the awarded sprite without a speed jump at the start of braking.
    const initial = (brakingAt ?? elapsed) / iconMs;
    const position = reelPosition(
      initial,
      progress * brakeMs,
      item ? quizItemIds.indexOf(item) : 0,
    );
    const slot = Math.floor(position);
    const revealAge = elapsed - (brakingAt ?? elapsed) - brakeMs;
    const pulse =
      settled && !reduced
        ? Math.sin(Math.PI * Math.min(1, Math.max(0, revealAge / 450)))
        : 0;
    c.save();
    c.scale(1.16 + 0.14 * pulse, 1.16 + 0.14 * pulse);
    if (settled && item) icon(item);
    else if (reduced) star(0, 0, 90);
    else {
      // Roll both neighbours along the inside of the glass, including the last fraction of a turn.
      c.beginPath();
      c.arc(0, 0, 193, 0, tau);
      c.clip();
      for (const i of [slot, slot + 1]) {
        const offset = i - position;
        const depth = Math.cos((offset * Math.PI) / 2);
        if (depth < 0.01) continue;
        c.save();
        c.translate(0, 185 * Math.sin((offset * Math.PI) / 2));
        c.scale(0.7 + 0.3 * depth, depth);
        c.globalAlpha = depth;
        icon(quizItemIds[i % quizItemIds.length]);
        c.restore();
      }
    }
    c.restore();
    if (pulse > 0)
      for (let i = 0; i < 14; i++) {
        const angle = (i * tau) / 14;
        const radius = 155 + revealAge / 10;
        star(
          radius * Math.cos(angle),
          radius * Math.sin(angle),
          pulse * (10 + (i % 4) * 3),
        );
      }
    ring(phase, true);
    return settled;
  }
  return draw;
}
