import { test, expect } from "@playwright/test";
import { moods, variants } from "../apps/web/app/presenter-moods";
test("Les deux présentateurs jouent chaque variante", async ({ page }) => {
  test.setTimeout(90000);
  await page.goto("/labo-presentateurs");
  const canvas = page.locator("canvas");
  for (const name of ["Vince Volt", "Jojo Boom"]) {
    await page.getByRole("button", { name }).click();
    for (const mood of moods) {
      await page.getByRole("button", { name: mood, exact: true }).click();
      for (const variant of variants[mood] ?? [""]) {
        if (variant)
          await page
            .getByRole("button", { name: variant, exact: true })
            .click();
        await expect(canvas).toHaveAttribute("aria-label", name + " · " + mood);
        if (mood === "Levier") {
          const handle = page.locator("[data-handle]");
          const wheel = page.locator("[data-spinning]");
          await expect(handle).toHaveAttribute("transform", /^rotate\(-/);
          await expect(wheel).toHaveAttribute("data-spinning", "false");
          await expect(wheel).toHaveAttribute("data-spinning", "true");
          await expect(handle).toHaveAttribute("transform", /^rotate\(50/);
          const knob = handle.locator("circle").first();
          const grip = await knob.boundingBox();
          const actor = await canvas.boundingBox();
          if (!grip || !actor) throw Error("Poignée ou personnage absent");
          // Canvas is mirrored in the wheel scene. Its opaque pixels must
          // cover the centre of the red knob, not just touch its edge.
          const point = {
            x: 600 * (1 - (grip.x + grip.width / 2 - actor.x) / actor.width),
            y: (800 * (grip.y + grip.height / 2 - actor.y)) / actor.height,
          };
          await expect
            .poll(() =>
              canvas.evaluate(
                (el, { x, y }) =>
                  (el as HTMLCanvasElement)
                    .getContext("2d")!
                    .getImageData(x, y, 1, 1).data[3],
                point,
              ),
            )
            .toBe(255);
          continue;
        }
        if (mood === "Fin de partie") {
          const result = await canvas.evaluate(async (el) => {
            const ctx = (el as HTMLCanvasElement).getContext("2d")!;
            function count(x: number, y: number, w: number, h: number) {
              const data = ctx.getImageData(x, y, w, h).data;
              let n = 0;
              for (let i = 0; i < data.length; i += 16)
                if (
                  // Match the card fill (#fff090), excluding skin and bow ties.
                  data[i] === 255 &&
                  data[i + 1] === 240 &&
                  data[i + 2] === 144 &&
                  data[i + 3] === 255
                )
                  n++;
              return n;
            }
            const start = performance.now();
            let flight = false,
              returned = false,
              still = "",
              stable = true;
            while (performance.now() - start < 8100) {
              const time = performance.now() - start;
              if (time < 3500) flight ||= count(320, 400, 280, 800) > 100;
              if (time > 3500) returned ||= count(0, 1200, 600, 800) > 100;
              if (time > 6200) {
                const current = ctx.canvas.toDataURL();
                if (still && still !== current) stable = false;
                still = current;
              }
              await new Promise((resolve) => setTimeout(resolve, 85));
            }
            return { flight, returned, stable };
          });
          expect(result).toEqual({
            flight: true,
            returned: false,
            stable: true,
          });
          continue;
        }
        const sample = () =>
          canvas.evaluate((c) => {
            const ctx = (c as HTMLCanvasElement).getContext("2d")!;
            const pixels = ctx.getImageData(
              240,
              ctx.canvas.height - 500,
              120,
              160,
            ).data;
            let hash = 0;
            for (let k = 0; k < pixels.length; k += 16)
              hash = (Math.imul(hash, 31) + pixels[k]) | 0;
            return hash;
          });
        await expect.poll(sample).not.toBe(0);
        const initial = await sample();
        await expect.poll(sample).not.toBe(initial);
        await expect(page.getByRole("alert")).toHaveCount(0);
      }
    }
  }
});
