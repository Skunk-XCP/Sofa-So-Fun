// The pivot is the midpoint between the shoes, in stage coordinates.
export const entrances = [
  "Coin surprise",
  "Double feinte",
  "Aller-retour",
  "Chute express",
] as const;
export type Entrance = (typeof entrances)[number];
export const brakeMs = 1500;
export const exitMs = 2840;
export const endMs = 3110;
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (n: number) => n * n * (3 - 2 * n);
type Pose = {
  x: number;
  y: number;
  face: number;
  angle: number;
  speed: number;
  scale: number;
};

export function position(kind: Entrance, ms: number): Pose {
  const reverse = kind === "Double feinte" || kind === "Chute express";
  const direction = reverse ? 1 : -1;
  const stop = reverse ? 0.26 : 0.74;
  function pose(
    x: number,
    y: number,
    face: number,
    angle = 0,
    speed = 0,
    scale = 1,
  ) {
    return { x, y, face, angle, speed, scale };
  }
  function peek(start: number, end: number, right = false, side = false) {
    const u = clamp((ms - start) / (end - start));
    const amount = smooth(clamp(u / 0.27)) * smooth(clamp((1 - u) / 0.21));
    const f = right ? -1 : 1;
    return side
      ? pose(
          right ? 1.37 - 0.36 * amount : -0.37 + 0.36 * amount,
          1.05,
          f,
          0.38 * f,
          0,
          1.05,
        )
      : pose(right ? 0.899 : 0.101, 1.91 - 0.45 * amount, f, 0.09 * f, 0, 1.08);
  }
  if (ms >= exitMs) {
    const t = clamp((ms - exitMs) / (endMs - exitMs));
    return pose(stop, 0.91 + t * t, direction);
  }
  if (ms >= brakeMs) return pose(stop, 0.91, direction);
  if (kind === "Coin surprise" && ms < 1180) return peek(45, 945);
  if (kind === "Double feinte" && ms < 1150)
    return ms < 550 ? peek(0, 540, true) : peek(555, 1060, false, true);
  if (kind === "Aller-retour" && ms < 1200) {
    if (ms < 730) return peek(0, 720, false, true);
    if (ms < 1060)
      return pose(-0.19 + (1.38 * (ms - 730)) / 330, 0.91, 1, -0.11, 1);
    return pose(1.3, 0.91, -1);
  }
  if (kind === "Chute express" && ms < 1170) {
    if (ms < 590) return peek(0, 580, true);
    const u = clamp((ms - 610) / 470);
    return pose(0.8, -0.04 + 2 * u * u, -1, -0.13);
  }
  const duration =
    kind === "Double feinte"
      ? 350
      : kind === "Coin surprise"
        ? 320
        : kind === "Chute express"
          ? 330
          : 300;
  const t = clamp((ms - brakeMs + duration) / duration);
  return pose(
    stop - direction * 0.455 * (1 - t),
    0.91,
    direction,
    -direction * 0.13 * (1 - t),
    direction,
  );
}

export function paintEntrance(
  ctx: CanvasRenderingContext2D,
  source: HTMLCanvasElement,
  kind: Entrance,
  ms: number,
  preview: boolean,
) {
  const { width: w, height: h } = ctx.canvas;
  ctx.clearRect(0, 0, w, h);
  if (ms >= endMs && !preview) return;
  const size = Math.min(0.83 * h, w * 0.58);
  const time = preview ? Math.min(ms, exitMs - 1) : ms;
  const p = position(kind, time);
  const unit = size / 800;
  const x = p.x * w,
    y = p.y * h;
  function actor(pose: Pose, alpha: number) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(pose.x * w, pose.y * h);
    ctx.rotate(pose.angle);
    ctx.scale(pose.face * pose.scale * unit, pose.scale * unit);
    ctx.drawImage(source, -284, -759, 600, 800);
    ctx.restore();
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(unit, unit);
  ctx.fillStyle = "#04051f80";
  ctx.beginPath();
  ctx.ellipse(0, 0, 155, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (p.speed) {
    for (let i = 3; i > 0; i--) {
      const previous = position(kind, time - i * 29);
      if (previous.speed === p.speed) actor(previous, 0.22 / i);
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(-p.speed * unit, unit);
    for (let i = 0; i < 11; i++) {
      const dy = -65 - ((i * 179) % 560);
      const left = 65 + ((i * 41) % 112);
      ctx.fillStyle = i % 3 === 0 ? "#ffe68b" : "#b9efff";
      ctx.globalAlpha = 0.4 + (i % 4) * 0.14;
      ctx.beginPath();
      ctx.moveTo(left, dy);
      ctx.lineTo(left + 180 + ((i * 37) % 210), dy - 5);
      ctx.lineTo(left, dy - 8);
      ctx.fill();
    }
    ctx.restore();
  }
  actor(p, 1);
  // First impact frame is also the first visible frame of smoke.
  const age = (time - brakeMs) / 540;
  if (age >= 0 && age < 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(p.face * unit, unit);
    const expand = 1 - (1 - age) ** 3;
    for (let i = 0; i < 15; i++) {
      const side = i % 4 === 0 ? -1 : 1;
      const dx = side * (64 + expand * (40 + ((i * 47) % 172)));
      const dy = -7 - expand * ((i * 23) % 66) - age * 45;
      const r = (12 + ((i * 19) % 28)) * (0.55 + expand) * (1 - age ** 2);
      ctx.globalAlpha = 0.95 * (1 - age * age);
      ctx.fillStyle = i % 3 === 0 ? "#bfdafb" : "#fffcf0";
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate(-0.16 - i * 0.21);
      ctx.fillStyle = "#ffe778";
      ctx.beginPath();
      ctx.moveTo(132 + expand * 75, 0);
      ctx.lineTo(170 + expand * 105, -6);
      ctx.lineTo(151 + expand * 75, 6);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
}
