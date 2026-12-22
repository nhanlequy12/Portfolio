/*
 * Bead-style ("hạt cườm") portrait of Nhân. Codex redrew src/assets/avatar.jpg as a flat cel-shaded waist-up portrait
 * on magenta (kept for likeness: round face, heavy fringe, narrow eyes, brown work jacket, crossed arms); that picture
 * was cut into a 64-wide grid where each cell takes the colour covering most of it (dark tones weigh more so the
 * features survive), lone cells and jacket speckle were cleaned up, holes in the fringe filled and the tones lifted
 * slightly toward pastel. Eyes and mouth are drawn in code at their measured cells so the face can change.
 */
export const W = 64;
export const H = 82;
export const OUTLINE = "#4e3026";

// a = hair / black tee, i = hair shine, b c d = jacket shadow / base / light, h = skin, g = skin shade, m = ear shade
const PAL = {
  a: "#2e2a31", i: "#4d4249", b: "#6e3c27", c: "#9b5b3b", d: "#c4825a",
  h: "#f8cba8", g: "#e3a07b", m: "#cf8364",
};
const ROWS = [
  "................................................................",
  "..............................aaa...............................",
  ".........................aaaaaaaaaaa............................",
  ".......................aaaaaaaaaaaaaaa..........................",
  "......................aaaaaaaaaaaaaaaaaa........................",
  ".....................aaaaaiaaaaaaaiiaaaaa.......................",
  "....................aaaaaiiiaaaaaaiiiiaaaa......................",
  "...................aaaiiiiiiaaaaaaaaiiiaaa......................",
  "...................aaiiiiaaaaaaaaaaaaaiiiaa.....................",
  "..................aaiiiaaaaaaaaaaaaaaaaiiaaa....................",
  "..................aaiiaaaaaaaaaaaaaaaaaaaaaa....................",
  ".................aaaaaaaaaaaaaaaiaaaaaaaaaaa....................",
  ".................aaaaaaaaaaaaaaaiiaaaaaaaaaa....................",
  ".................aaaaaaaaaiiaaaaaaaaaaaaaaaa....................",
  ".................aaaaaaaaaaahhhhaahhhaaaaaaa....................",
  ".................aaaaaaahhhgghhhhhhhhhhaaaaa....................",
  "..................aaaahhhhhhghhhhaaaahhhaaaa....................",
  "..................aaaahhhaahhhhhhhhhhhhhaaaa....................",
  "..................aaaahhhhhhhhhhhhhhhhhhaaaa....................",
  "...................aaahhhhhhhhhhhhhhhhhhamm.....................",
  "...................hmahhhhhhhhhhhhhhhhhhhmm.....................",
  "....................mahhhhhhhhbhhhhhhhhhhhm.....................",
  "....................gghhhhhhhhhhhhhhhhhhhhm.....................",
  "....................gghhhhhhhhhhhhhhhhhhhh......................",
  ".....................hhhhhhhhgggghhhhhhhhh......................",
  ".....................hhhhhhhhhhhhhhhhhhhg.......................",
  "......................ghhhhhhhhhhhhhhhhgg.......................",
  "......................ghhhhhhhhhhhhhhhhg........................",
  ".......................ghhhhhhhhhhhhhhgg........................",
  "........................ghhhhhhhhhhhhgg.........................",
  ".........................gghhhhhhhhgggg.........................",
  ".........................gggggggggggghcc........................",
  "........................chhgggggggghhhcc........................",
  ".......................ccbhhhhggghhhhhccc.......................",
  "......................cccbhhhhhhhhhhhhcccc......................",
  ".....................ccccahhhhhhhhhhhhcccdd.....................",
  "...................ccdcccahhhhhhhhhhhhcccddcc...................",
  "...............dddccddccccahhhhhhhhhhccccdddccccd...............",
  "...........ddddddddcddccccahhhhhhhhhhccccdddcccdddddd...........",
  "..........ccdddcbbbdddcccccahhhhhhhhcccccddddcccccddddd.........",
  ".........cccccccbbbddddccccaaahhhhhcccccdddddcccccdddccc........",
  "......cddddcccccbbddddddcbbccaaaacccbbcddddddcccccccccccc.......",
  ".....cccccddccccbbdddddbbbbbcaaaacbbbbbbbdddddccccccccdddc......",
  ".....cccccbccccccbbbbbbbbbbbcaaaacbbbccbbbbbbcccccccddddcc......",
  ".....ccccccccccccbbcccccccbbccaaacccccccccccccccccddddcccc......",
  ".....cddddccbbcccbbccccccccbccaaaccccccccccccccccbdddcccccc.....",
  ".....ddddddccbbbccbcccccccccccaaaccccccccccccccdbbdcccccccc.....",
  ".....dddddccccbbccccccccccccccaaacccccccccccccddbcccccccccc.....",
  "....ddccccccccccccccccccccccccaaacccccccccccccdcccccccccccc.....",
  "....ccccccccccccccccccccccccccaacccccccccccccccccccbbccccccc....",
  "...ccccccccccccccccccccccccccccaccccccccccccccccbbbbbccccccc....",
  "...ccccccccccccbbbcccccccccccccacccccccccccccccbbbbccccccccc....",
  "...ccccccccccccbbbcccccccccccccacccccccccccccccbbbccccccccccc...",
  "...cccccdddddcccbbcccccccccccccacccccccccccccccbbdddddddccccc...",
  "..cccdddddbbbbbcbbbccccccccccccaccccccccccccccbbdddddddccccbb...",
  "..dddddddbbbbdbbbbbccbbccccccccaccccccccbbccccbbddddcccccccbb...",
  "..dddddddddddddcccccccbbcccccccaaccccccbbcccccbddcccccccccccb...",
  ".cccccccdddddcccccccccbbbccccccaaccccccbbccccbbdccccccccccccc...",
  ".ccccccddddcccccccccccbbbbcccccaaccccccbbccccbbccccccccccccccc..",
  "..ccccddddccccbbbccbbddddccccccccccccccchhhhhbccccccbbbccccccc..",
  ".ccccddddccccbbbccccdddccccccccccccccccchhhhhhcccccbbbbccccccc..",
  ".bcccddccccccccccccdddcccccccccccccccccchhhhhhcccccccccccccccc..",
  ".bccddcccccccccbbdddccccccccccccccccccccchhhhhbccbbccccccccccb..",
  ".bcccccccccccbbbdddccccccccccccccccccccbhhhhcccbccbbcbbccccccb..",
  ".bccccccccccbbbcccccccccccccccccccccccbbhhhccccbbcccccbccccccb..",
  ".bbccccccccbbbccccccccccccccccccccccbbbbccccccccbbbbccccccccbb..",
  "..bbccccccbbbccccccccccccccccccccccbbbbbbbccccccccbbbbccccccbb..",
  "..bbbcccccbbcccccccccccccccbcccccbbbbccccbbbccccccccbbbbccccbb..",
  "..bbbcccccbcccccccccccccbbbbccccbbbbbcccccbbbbcccccccbbbbbccbb..",
  "..bbbccccccccccccccccbbbbbcccccbbbbbbcccccccbbcccccccccbbbbbbb..",
  "...bbbcccccccccccccbbbbbbcccccbbbccbbbcccccccbccccccccccbbbbbb..",
  "....bbcccccccccccbbbbbbbccccccbbcccbbbbccccccccccccccccccbbbbb..",
  "....bbbccccccbbbbbbbbbcccccccbbcccbbbbbbccccccccccccccccbbbbb...",
  ".....bbbbbbbbbbbbbbcccccccccbbccccbbbbbbbbccccccccccccbbbbbbb...",
  ".....bbbbbbbbbbbcccccccccccbbcccccccbbbbbbbccccccccccbbbbbbb....",
  ".......bbbbbccccccccccccccbbacccccccccccccccccccccccbbbbbbbb....",
  ".......bbbbbccccccccccccccbaacccccccccccccccccccccbbbbbbbb......",
  "......bbbbbbbbbbbbbbbbbaaaaaaaccccccccccccccccccbbbbbbbbbb......",
  "......bbbcbbbbbbbbbbbbbaaaaaaaccccccccccccccbbbbbbbbbbbbbb......",
  ".....bbcccccbbbbccccccaaaaaaaaaccccccccbbbbbbbbbbbbbbbbccc......",
  ".....bcccccccbbcccccccaaaaaaaaaaccbbbbbbbbbbbbbbbbbbbcccccc.....",
  ".....cccccccbbccccccccaaaaaaaaaaabbbbbbcccccccbbbbbbccccccc.....",
];

const EYE = "#211c20", MOUTH = "#8f4537", BLUSH = "#f4a99b", SHINE = "#fff6ee";
const HEART_C = "#ec6a73", HEART_HI = "#ffc2c6";

// left edges of the two eyes (four cells wide, measured on the portrait), the row of their upper lid, and the mouth row
const EYES = [24, 34], LID_Y = 16, MOUTH_Y = 25;

/* Returns an array of W*H colors (null = empty) for one pose frame. The resting face is the smiling one. */
export function buildGrid(frame) {
  const g = ROWS.flatMap((row) => row.split("").map((ch) => PAL[ch] ?? null));
  const set = (x, y, c) => {
    if (g[y * W + x]) g[y * W + x] = c;
  };
  const pose = frame.replace(/\d$/, "");
  const beat = frame.endsWith("1");

  // clear the traced eyes, then draw the features for this pose
  for (let y = LID_Y; y <= LID_Y + 2; y++) for (let x = 22; x <= 39; x++) set(x, y, PAL.h);
  set(30, 21, PAL.g); // nose

  const smileEye = (x) => {
    set(x, LID_Y + 1, EYE);
    set(x + 1, LID_Y, EYE);
    set(x + 2, LID_Y, EYE);
    set(x + 3, LID_Y + 1, EYE);
  };
  const openEye = (x, dy) => {
    for (let k = 0; k < 4; k++) set(x + k, LID_Y + dy, EYE);
    set(x + 1, LID_Y + dy + 1, EYE);
    set(x + 2, LID_Y + dy + 1, EYE);
    set(x + 1, LID_Y + dy, SHINE);
  };
  const smile = () => {
    set(28, MOUTH_Y, MOUTH);
    set(33, MOUTH_Y, MOUTH);
    for (let x = 29; x <= 32; x++) set(x, MOUTH_Y + 1, MOUTH);
    for (const x of [24, 25, 26, 35, 36, 37]) set(x, 22, BLUSH);
  };

  if (pose === "down" || pose === "up") {
    EYES.forEach((x) => openEye(x, pose === "down" ? 1 : 0));
    for (const [x, y] of [[30, MOUTH_Y], [31, MOUTH_Y], [30, MOUTH_Y + 1], [31, MOUTH_Y + 1]]) set(x, y, MOUTH);
  } else if (pose === "wink") {
    openEye(EYES[0], 0);
    smileEye(EYES[1]);
    smile();
  } else {
    // idle, blink, happy and heart all wear the closed-eye smile
    EYES.forEach(smileEye);
    smile();
  }

  const out = g.slice();
  if (pose === "heart") {
    // a bead heart held over the crossed arms, pulsing between two sizes, with its own brown ring
    // hand-drawn so the two lobes read at this size: H = red, s = shine
    const art = beat
      ? [".HHH.HHH.", "HssHHHHHH", "HsHHHHHHH", "HHHHHHHHH", ".HHHHHHH.", "..HHHHH..", "...HHH...", "....H...."]
      : ["..HH.HH..", ".HsHHHHH.", ".HHHHHHH.", "..HHHHH..", "...HHH...", "....H...."];
    const x0 = 30, y0 = beat ? 46 : 47;
    const at = (x, y) => art[y - y0]?.[x - x0];
    const inHeart = (x, y) => at(x, y) === "H" || at(x, y) === "s";
    for (let y = y0 - 1; y <= y0 + art.length; y++) for (let x = x0 - 1; x <= x0 + 9; x++) {
      if (inHeart(x, y)) out[y * W + x] = at(x, y) === "s" ? HEART_HI : HEART_C;
      else if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => inHeart(x + dx, y + dy))) out[y * W + x] = OUTLINE;
    }
  }

  return outline(out, W, H);
}

/* Rings the outer silhouette of a w×h color grid in the dark-brown outline (shared with the goat sprite). */
export function outline(grid, w, h) {
  return grid.map((c, i) => {
    if (c) return c;
    const x = i % w, y = (i - x) / w;
    const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
      const nx = x + dx, ny = y + dy;
      return nx >= 0 && ny >= 0 && nx < w && ny < h && grid[ny * w + nx] && grid[ny * w + nx] !== OUTLINE;
    });
    return near ? OUTLINE : null;
  });
}

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lighten = (h, t) => `rgb(${rgb(h).map((v) => Math.round(v + (255 - v) * t)).join(",")})`;

/* Draws a color grid as beads, f device pixels per cell (integer). Outline cells stay solid for a crisp edge. */
export function renderGrid(grid, w, f) {
  const h = grid.length / w;
  const cv = document.createElement("canvas");
  cv.width = w * f;
  cv.height = h * f;
  const g = cv.getContext("2d");
  grid.forEach((c, i) => {
    if (!c) return;
    const X = (i % w) * f, Y = Math.floor(i / w) * f;
    g.fillStyle = c;
    g.fillRect(X, Y, f, f);
    if (c === OUTLINE || f < 3) return;
    const d = f - 1;
    g.fillStyle = lighten(c, 0.18); // lighter rim on the right and bottom, rounded corners: reads as a bead
    g.fillRect(X + d, Y, 1, f);
    g.fillRect(X, Y + d, d, 1);
    if (f >= 5) {
      g.fillRect(X, Y, 1, 1);
      g.fillRect(X + d - 1, Y, 1, 1);
      g.fillRect(X, Y + d - 1, 1, 1);
    }
    g.fillStyle = lighten(c, 0.55); // shine
    g.fillRect(X + Math.max(1, Math.floor(f / 4)), Y + Math.max(1, Math.floor(f / 4)), 1, 1);
  });
  return cv;
}

export const FRAMES = ["idle", "blink", "wink", "happy", "heart0", "heart1", "down", "up"];

// tiny bead heart for the click burst and the restore button
export const HEART_W = 7;
export const HEART = (() => {
  const rows = [".oo.oo.", "ohhoHHo", "oHHHHHo", "oHHHHHo", ".oHHHo.", "..oHo..", "...o..."];
  return rows.join("").split("").map((ch) => (ch === "o" ? OUTLINE : ch === "H" ? HEART_C : ch === "h" ? HEART_HI : null));
})();
