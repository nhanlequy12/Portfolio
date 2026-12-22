/*
 * Bead-style goat (the Year of the Goat, Nhân's zodiac sign), facing right. It is built from simple shapes on a small
 * grid (body and head ellipses, neck, horns, beard, legs) so each frame only changes a few parameters: leg angles for
 * the run cycle, a tuck for the jump, the head lowered to the grass for grazing. Outline and beads match the buddy.
 * It wears the Argentina number 10 shirt (GOAT, after all).
 */
import { outline } from "./beadSprite";

export const GOAT_W = 26;
export const GOAT_H = 20;
export const GOAT_FRAMES = ["stand", "run0", "run1", "run2", "jump", "eat0", "eat1"];

const BODY = "#f8f2e8", SHADE = "#e4d7c4", HORN = "#9c7046", DARK = "#3b302c", PINK = "#f2a3a0", HOOF = "#5a4636";
const SKY = "#75b8e6", SKY_DARK = "#5a9fd0", WHITE = "#ffffff", WHITE_DARK = "#dfe6ee", NAVY = "#1c2c56";
const TEN = [".#.###", "##.#.#", ".#.#.#", ".#.#.#", ".#.###"];
const GRASS = "#8dbb63", GRASS_DARK = "#6f9c4c";

// legs as [hip x, foot shift, length]; back pair first. The hip row sits under the body.
const STAND = [[4, 0, 6], [7, 0, 6], [13, 0, 6], [16, 0, 6]];
const POSES = {
  stand: { lift: 0, legs: STAND },
  run0: { lift: 0, legs: [[4, -2, 6], [7, -1, 6], [13, 1, 6], [16, 2, 6]] }, // stretched out
  run1: { lift: -1, legs: [[4, 0, 5], [7, 0, 5], [13, 0, 5], [16, 0, 5]] }, // pushed off, body up
  run2: { lift: 0, legs: [[4, 1, 6], [7, -1, 6], [13, 1, 6], [16, -1, 6]] }, // legs crossing
  jump: { lift: -1, legs: [[5, 1, 4], [8, 1, 4], [13, -1, 4], [16, -1, 4]] },
  eat0: { lift: 0, legs: STAND, graze: 0 },
  eat1: { lift: 0, legs: STAND, graze: 1 },
};

/* Returns GOAT_W*GOAT_H colors (null = empty) for one frame. Facing left mirrors all but the number, so it never reads "01". */
export function buildGoat(frame, facingLeft = false) {
  const { lift, legs, graze } = POSES[frame];
  const g = new Array(GOAT_W * GOAT_H).fill(null);
  const put = (x, y, c) => {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < GOAT_W && y < GOAT_H) g[y * GOAT_W + x] = c;
  };
  const ellipse = (cx, cy, rx, ry, c) => {
    for (let y = 0; y < GOAT_H; y++) for (let x = 0; x < GOAT_W; x++) {
      if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) put(x, y, c);
    }
  };

  const eating = graze !== undefined;
  const hx = eating ? 21.4 : 19.6, hy = (eating ? 12.4 : 6.4) + lift + (graze === 1 ? 0.6 : 0);

  // legs first so the body overlaps their tops; a dark hoof on the last bead
  const hip = 13 + lift;
  for (const [x0, dx, len] of legs) {
    for (let k = 0; k < len; k++) {
      const x = x0 + (dx * k) / (len - 1), c = k === len - 1 ? HOOF : SHADE;
      put(x, hip + k, c);
      put(x + 1, hip + k, c);
    }
  }

  // body with a shaded belly, a perky tail
  ellipse(10.5, 10.5 + lift, 7.2, 3.4, BODY);
  for (let y = 0; y < GOAT_H; y++) for (let x = 0; x < GOAT_W; x++) {
    const inBody = ((x + 0.5 - 10.5) / 7.2) ** 2 + ((y + 0.5 - 10.5 - lift) / 3.4) ** 2 <= 1;
    if (inBody && y + 0.5 > 12.3 + lift) put(x, y, SHADE);
  }
  put(3, 8 + lift, BODY);
  put(2, 7 + lift, BODY);
  put(2, 6 + lift, BODY);

  // neck: a thick stroke from the shoulders to the head
  for (let t = 0; t <= 1; t += 0.1) ellipse(15.6 + (hx - 15.6) * t, 8.6 + lift + (hy - 8.6 - lift) * t, 1.7, 1.7, BODY);

  // the shirt: sky and white stripes over the back and chest, darker on the belly, and the number
  for (let y = 0; y < GOAT_H; y++) for (let x = 5; x < 15; x++) {
    if (((x + 0.5 - 10.5) / 7.2) ** 2 + ((y + 0.5 - 10.5 - lift) / 3.4) ** 2 > 1) continue;
    const belly = y + 0.5 > 13 + lift;
    put(x, y, (x - 5) % 4 < 2 ? (belly ? SKY_DARK : SKY) : belly ? WHITE_DARK : WHITE);
  }
  TEN.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch === "#") put(7 + (facingLeft ? 5 - c : c), 8 + lift + r, NAVY);
  }));

  // head, muzzle, eye, cheek, droopy ear, curled horns, beard
  ellipse(hx, hy, 3, 2.3, BODY);
  ellipse(hx + 2.4, hy + 1, 1.5, 1.2, BODY);
  put(hx + 3.6, hy + 0.4, PINK);
  put(hx + 0.6, hy - 0.5, DARK);
  put(hx + 0.6, hy + 0.4, DARK); // eye two beads tall so it reads at a glance
  put(hx + 1.5, hy + 1.2, PINK);
  // ear sticking out sideways, pink inside
  for (const [dx, dy, c] of [[-2.6, -0.6, BODY], [-3.6, -0.6, BODY], [-4.6, -0.2, BODY], [-3.6, 0.4, PINK]]) put(hx + dx, hy + dy, c);
  // horns: a thick base curling up and back
  for (const [dx, dy] of [[-0.3, -2.4], [-1.2, -2.6], [-0.8, -3.5], [-1.7, -4.2], [-2.7, -4.3], [-3.6, -3.7], [-4.1, -2.8]]) {
    put(hx + dx, hy + dy, HORN);
  }
  // pointed beard under the chin
  for (const [dx, dy] of [[1.4, 2.4], [2.2, 2.4], [1.6, 3.3], [2.2, 3.3], [1.9, 4.2]]) put(hx + dx, hy + dy, SHADE);

  // a tuft of grass under the muzzle while grazing
  if (eating) {
    for (const [x, y, c] of [[23, 17, GRASS], [24, 16, GRASS], [24, 17, GRASS_DARK], [25, 17, GRASS], [22, 18, GRASS_DARK],
      [23, 18, GRASS], [24, 18, GRASS], [25, 18, GRASS_DARK]]) put(x, y, c);
  }

  if (facingLeft) for (let y = 0; y < GOAT_H; y++) g.splice(y * GOAT_W, GOAT_W, ...g.slice(y * GOAT_W, (y + 1) * GOAT_W).reverse());
  return outline(g, GOAT_W, GOAT_H);
}
