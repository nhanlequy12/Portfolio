/*
 * The bead show: the hero photo turns into ~11,000 beads that swirl through 3D, land as a galloping goat with a
 * football, and fly back into the photo. Plain WebGL, no library. The CPU builds the two shapes once; after that the
 * vertex shader places every bead from the clock alone, so a frame costs one draw call.
 *
 * Space: CSS pixels around the photo's centre, x right, y down, z towards the viewer. The goat is built in sprite cells.
 */
import { OUTLINE } from "./beadSprite";
import { buildGoat, GOAT_W, GOAT_H } from "./goatSprite";

const COLS = 96; // beads across the photo
const SUB = 4; // beads along one side of a goat sprite cell
const GALLOP = 5.0; // seconds of goat before it turns back into the photo
const LANDED = 3.5; // when the last bead has reached the goat
const FLIGHT_BACK = 2.6;
const FADE = 0.35;
const CELLS_WIDE = 29; // goat plus ball

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

const shuffle = (list) => {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
};

/*
 * Blows the flat goat sprite up into a solid: every point inside the silhouette carries the largest ball that fits
 * there, and the surface is the union of those balls. Returns beads as { p, n, c, kind, phase }.
 */
function goatBeads() {
  const near = buildGoat("stand"), far = buildGoat("stand", true); // `far` keeps the 10 readable from the other side
  // the sprite's outline bridges the tail to the back; without it the tail needs two beads, and the chest loses a nub
  for (const [x, y, from] of [[3, 7, 3], [4, 8, 3], [17, 10, null]]) {
    near[y * GOAT_W + x] = from && near[8 * GOAT_W + from];
    far[(y + 1) * GOAT_W - 1 - x] = near[y * GOAT_W + x];
  }
  const w = GOAT_W * SUB, h = GOAT_H * SUB;
  const cell = (x, y) => Math.floor(y / SUB) * GOAT_W + Math.floor(x / SUB);
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && near[cell(x, y)] && near[cell(x, y)] !== OUTLINE;

  const inside = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (solid(x, y)) inside.push([x, y]);

  const R = 4 * SUB; // no part of the goat is thicker than this
  const height = new Float32Array(w * h), ball = new Array(w * h);
  for (const [x, y] of inside) {
    let r2 = R * R;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 < r2 && !solid(x + dx, y + dy)) r2 = d2;
    }
    const r = Math.ceil(Math.sqrt(r2));
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const z2 = r2 - dx * dx - dy * dy, i = (y + dy) * w + x + dx;
      if (z2 > 0 && z2 > height[i] ** 2) {
        height[i] = Math.sqrt(z2);
        ball[i] = [x, y, Math.sqrt(r2)];
      }
    }
  }

  const beads = [];
  for (const [x, y] of inside) {
    const i = y * w + x, [bx, by, br] = ball[i], top = height[i];
    const rim = Math.min(...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => (solid(x + dx, y + dy) ? height[i + dy * w + dx] : 0)));
    const leg = y >= 14 * SUB; // only legs reach below the belly
    const cx = x / SUB, front = cx > 11, nearSide = front ? cx < 15.5 : cx < 6.5;
    const zLeg = leg ? (nearSide ? 1.7 : -1.7) : 0;
    const phase = (front ? Math.PI : 0) + (nearSide ? 0 : 0.7);
    for (const side of [1, -1]) {
      const c = rgb(side === 1 ? near[cell(x, y)] : far[cell(w - 1 - x, y)]);
      // steep walls get extra beads downwards, or gaps would show when the goat turns
      for (let z = top; z === top || z > rim + 0.5; z--) {
        // the top row of a leg is repeated up into the belly, so a swinging leg never comes off
        for (let up = y === 14 * SUB ? 2 * SUB : 0; up >= 0; up--) {
          beads.push({
            p: [(x + 0.5) / SUB, (y - up + 0.5) / SUB, (side * z) / SUB + zLeg],
            n: [(x - bx) / br, (y - by) / br, (side * z) / br],
            c, kind: leg ? 1 : 0, phase,
          });
        }
      }
    }
  }
  return beads;
}

/* A football: evenly spread beads, dark around the 12 corners of an icosahedron. Positions are relative to its centre. */
function footballBeads(count = 1100, radius = 2.3) {
  const g = (1 + Math.sqrt(5)) / 2, len = Math.hypot(1, g);
  const corners = [];
  for (const a of [-1, 1]) for (const b of [-g, g]) corners.push([0, a, b], [a, b, 0], [b, 0, a]);
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / count, r = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5));
    const n = [r * Math.cos(a), y, r * Math.sin(a)];
    const dark = corners.some((k) => (k[0] * n[0] + k[1] * n[1] + k[2] * n[2]) / len > 0.93);
    return { p: n.map((v) => v * radius), n, c: dark ? [0.13, 0.12, 0.13] : [0.97, 0.96, 0.94], kind: 2, phase: 0 };
  });
}

/* Specks streaming past the hooves, so running on the spot reads as running. */
const dustBead = () => ({
  p: [Math.random() * 40 - 6, 19 + Math.random() * 0.4, (Math.random() - 0.5) * 16],
  n: [0, -1, 0], c: rgb(Math.random() < 0.6 ? "#d97757" : "#e8b48f"), kind: 3, phase: Math.random(),
});

let solidCache;
const solidBeads = () => (solidCache ??= [...goatBeads(), ...footballBeads()]);

/* The photo as beads: same crop and rounded corners as `.portrait` in the stylesheet. */
function photoBeads(img, w, h, radii) {
  const rows = Math.round((COLS * h) / w), s = w / COLS;
  const cv = document.createElement("canvas");
  cv.width = COLS;
  cv.height = rows;
  const g = cv.getContext("2d");
  g.imageSmoothingQuality = "high";
  const k = Math.max(COLS / img.naturalWidth, rows / img.naturalHeight), iw = img.naturalWidth * k, ih = img.naturalHeight * k;
  g.drawImage(img, (COLS - iw) * 0.5, (rows - ih) * 0.3, iw, ih);
  const px = g.getImageData(0, 0, COLS, rows).data;
  const [tl, tr, br, bl] = radii;
  const beads = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < COLS; c++) {
    const x = (c + 0.5) * s, y = (r + 0.5) * s;
    const rad = y < h / 2 ? (x < w / 2 ? tl : tr) : x < w / 2 ? bl : br;
    const ox = rad - Math.min(x, w - x), oy = rad - Math.min(y, h - y);
    if (ox > 0 && oy > 0 && Math.hypot(ox, oy) > rad) continue;
    const i = (r * COLS + c) * 4;
    beads.push({ x: x - w / 2, y: y - h / 2, c: [px[i] / 255, px[i + 1] / 255, px[i + 2] / 255] });
  }
  return beads;
}

const VERT = `
precision highp float;
attribute vec2 aPhoto; attribute vec3 aPhotoColor;
attribute vec3 aGoat; attribute vec3 aGoatColor; attribute vec3 aNormal; attribute vec2 aPart; attribute vec3 aRand;
uniform float uTime, uBack, uYaw, uUnit, uDpr, uPhotoSize, uReach;
uniform vec2 uCanvas, uCenter, uOrigin;
uniform vec3 uMouse; // position, and how recently it moved (1 to 0)
uniform vec3 uPoke; // where and when the goat was last poked
varying vec3 vColor, vNormal; varying float vSolid;
const float TAU = 6.2831853;
float ease(float x) { x = clamp(x, 0., 1.); return x * x * x * (x * (x * 6. - 15.) + 10.); }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }

void main() {
  float wave = clamp(length(aPhoto - uOrigin) / uReach, 0., 1.); // everything ripples out from the click
  float go = ease((uTime - .8 - wave * .5 - aRand.x * .3) / 1.9);
  float back = ease((uTime - uBack - aRand.x * .6) / 1.9);
  float m = go * (1. - back);
  float air = sin(3.14159 * m); // 0 while part of a shape, 1 in mid-flight

  // the goat, in sprite cells
  vec3 g = aGoat, n = aNormal;
  float stride = uTime * 13., size = 1.;
  if (aPart.x < 1.5) {
    if (aPart.x > .5) {
      mat2 swing = rot(.62 * sin(stride + aPart.y));
      vec2 hip = vec2(g.x < 11. ? (aGoat.z > 0. ? 5. : 8.) : (aGoat.z > 0. ? 14. : 17.), 13.);
      g.xy = hip + swing * (g.xy - hip);
      n.xy = swing * n.xy;
    }
    mat2 pitch = rot(.06 * sin(stride + 1.2));
    g.xy = vec2(11., 11.) + pitch * (g.xy - vec2(11., 11.));
    n.xy = pitch * n.xy;
    g.y -= .55 + .55 * sin(stride + .4);
  } else if (aPart.x < 2.5) {
    mat2 roll = rot(uTime * 7.);
    g.xy = roll * g.xy + vec2(26.4 + .5 * sin(uTime * 3.1), 16.7 - 2.6 * abs(sin(uTime * 4.3)));
    n.xy = roll * n.xy;
  } else {
    float lane = fract((g.x + 6.) / 40. - uTime * (.45 + .2 * aPart.y));
    g.x = lane * 40. - 6.;
    g.y -= aRand.y * aRand.y * 1.8;
    size = .85 * sin(3.14159 * lane) * (1. - g.z * g.z / 64.); // fades out on all four sides
  }
  g = (g - vec3(14.5, 10.5, 0.)) * uUnit;

  // fly around the vertical axis: blend radius and angle instead of x and z, plus one turn on the way out and one back
  float r0 = abs(aPhoto.x), a0 = aPhoto.x < 0. ? 3.14159 : 0.;
  float a1 = atan(g.z, g.x) + uYaw;
  float r = mix(r0, length(g.xz), m) + air * (30. + 190. * aRand.y);
  float a = mix(a0, a1, m) + TAU * (go + back);
  vec3 p = vec3(r * cos(a), mix(aPhoto.y, g.y, m) + air * (aRand.z - .5) * 260., r * sin(a));
  p.y += p.z * .16 * m; // look slightly down on the goat
  float persp = 1000. / (1000. - p.z);
  vec2 s = uCenter + p.xy * persp;

  // beads dodge a moving pointer, and a poke blows a hole that closes again
  vec2 d = s - uMouse.xy; float l = length(d) + .001;
  s += d / l * 34. * uMouse.z * m * pow(max(0., 1. - l / 80.), 2.);
  d = s - uPoke.xy; l = length(d) + .001;
  float since = uTime - uPoke.z;
  s += d / l * m * (120. + 160. * aRand.y) * exp(-l / 110.) * (1. - exp(-since * 16.)) * exp(-since * 3.2);

  float cy = cos(uYaw), sy = sin(uYaw);
  vNormal = vec3(n.x * cy - n.z * sy, n.y, n.x * sy + n.z * cy);
  vSolid = m;
  vColor = mix(aPhotoColor, aGoatColor, smoothstep(.35, .85, m)) * (1. + .25 * air);
  float grow = smoothstep(0., .3, uTime - wave * .45);
  gl_Position = vec4(s.x / uCanvas.x * 2. - 1., 1. - s.y / uCanvas.y * 2., -p.z / 4000., 1.);
  gl_PointSize = mix(uPhotoSize, uUnit / ${SUB}. * 1.45 * size, m) * (1. + air * aRand.z * .9) * persp * grow * uDpr;
}`;

const FRAG = `
precision mediump float;
uniform float uAlpha;
varying vec3 vColor, vNormal; varying float vSolid;
void main() {
  vec2 q = gl_PointCoord * 2. - 1.;
  float r = dot(q, q);
  if (r > 1.) discard;
  vec3 light = normalize(vec3(-.45, -.75, .65)), bead = vec3(q, sqrt(1. - r));
  float shape = mix(1., .56 + .56 * max(dot(normalize(vNormal), light), 0.), vSolid);
  float shine = pow(max(dot(bead, normalize(light + vec3(0., 0., 1.))), 0.), 18.);
  vec3 c = vColor * shape * (.8 + .28 * dot(bead, light)) + shine * .2;
  gl_FragColor = vec4(c, 1.) * uAlpha;
}`;

const ATTRS = [["aPhoto", 2], ["aPhotoColor", 3], ["aGoat", 3], ["aGoatColor", 3], ["aNormal", 3], ["aPart", 2], ["aRand", 3]];
const STRIDE = ATTRS.reduce((sum, [, n]) => sum + n, 0);

/* Compiles the program once per canvas. Returns null when WebGL is missing. */
function setUp(canvas) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false });
  if (!gl || gl.isContextLost()) return null;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  let offset = 0;
  for (const [name, n] of ATTRS) {
    const at = gl.getAttribLocation(prog, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, n, gl.FLOAT, false, STRIDE * 4, offset * 4);
    offset += n;
  }
  gl.enable(gl.DEPTH_TEST);
  const at = {};
  const set = (name, ...v) => gl[`uniform${v.length}f`]((at[name] ??= gl.getUniformLocation(prog, name)), ...v);
  return { gl, set };
}

const smooth = (x) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

/*
 * Runs the show once over `visual` (the hero picture), drawing on `canvas`, which covers the hero. `from` is the click
 * in viewport pixels, or null for the centre. Returns { stop, poke, kill }, or null when WebGL is missing
 * or the browser took the graphics context away.
 */
export function playBeadShow({ canvas, visual, from, onEnd }) {
  const ctx = (canvas.beadShow ??= setUp(canvas));
  if (!ctx || ctx.gl.isContextLost()) return null;
  const { gl, set } = ctx;
  const portrait = visual.querySelector(".portrait"), img = portrait.querySelector("img");

  const area = canvas.getBoundingClientRect(), box = portrait.getBoundingClientRect();
  const w = portrait.offsetWidth, h = portrait.offsetHeight;
  const cx = box.left + box.width / 2 - area.left, cy = box.top + box.height / 2 - area.top;
  const css = getComputedStyle(portrait), tilt = (parseFloat(css.rotate) || 0) * (Math.PI / 180);
  const radii = [css.borderTopLeftRadius, css.borderTopRightRadius, css.borderBottomRightRadius, css.borderBottomLeftRadius].map(parseFloat);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(area.width * dpr);
  canvas.height = Math.round(area.height * dpr);
  gl.viewport(0, 0, canvas.width, canvas.height);

  // pair every photo bead with a random goat bead; the ones left over become dust
  const photo = shuffle(photoBeads(img, w, h, radii)), goat = solidBeads();
  const data = new Float32Array(photo.length * STRIDE);
  const cos = Math.cos(tilt), sin = Math.sin(tilt);
  photo.forEach((b, i) => {
    const t = goat[i] ?? dustBead();
    data.set([
      b.x * cos - b.y * sin, b.x * sin + b.y * cos, ...b.c,
      ...t.p, ...t.c, ...t.n, t.kind, t.phase, Math.random(), Math.random(), Math.random(),
    ], i * STRIDE);
  });
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

  const local = (x, y) => { // the page may have scrolled since the start
    const r = canvas.getBoundingClientRect();
    return [x - r.left, y - r.top];
  };
  const origin = from ? local(from.x, from.y) : [cx, cy];
  const room = 2 * Math.min(cx, area.width - cx) - 12;
  set("uCanvas", area.width, area.height);
  set("uCenter", cx, cy);
  set("uOrigin", origin[0] - cx, origin[1] - cy);
  set("uReach", Math.hypot(w, h) * 0.75);
  set("uUnit", Math.min(w * 1.4, room) / CELLS_WIDE);
  set("uPhotoSize", (w / COLS) * 1.25);
  set("uDpr", dpr);
  set("uPoke", 0, 0, -99);

  let t = 0, last = 0, raf = 0, back = LANDED + GALLOP, mouse = [-999, -999], moved = 0, lean = 0;
  const onMove = (e) => {
    if (e.pointerType !== "mouse") return;
    mouse = local(e.clientX, e.clientY);
    moved = t;
  };

  const kill = () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("resize", onResize);
    canvas.removeEventListener("webglcontextlost", finish);
    visual.classList.remove("is-beads");
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  };
  const finish = () => {
    kill();
    onEnd();
  };
  // phones fire resize when the address bar slides away; only a new width moves the photo
  const onResize = () => canvas.clientWidth !== Math.round(area.width) && finish();

  const frame = (now) => {
    t += last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    const end = back + FLIGHT_BACK;
    if (t > end + FADE * 2 || canvas.getBoundingClientRect().bottom < 0) return finish();
    visual.classList.toggle("is-beads", t > 0.8 && t < end);

    lean += ((mouse[0] > -999 ? Math.max(-1, Math.min(1, (mouse[0] - cx) / 500)) : 0) - lean) * 0.06;
    const turn = smooth((t - LANDED - 1.2) / 2.4) * Math.PI * 2;
    set("uTime", t);
    set("uBack", back);
    set("uYaw", 0.45 + 0.18 * Math.sin(t * 1.3) + lean * 0.5 + turn);
    set("uMouse", ...mouse, 1 - smooth((t - moved) / 0.8));
    set("uAlpha", 1 - smooth((t - end - FADE) / FADE)); // the photo fades in underneath first
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, photo.length);
    raf = requestAnimationFrame(frame);
  };

  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("resize", onResize);
  canvas.addEventListener("webglcontextlost", finish);
  raf = requestAnimationFrame(frame);

  return {
    stop: () => { back = Math.min(back, Math.max(t, 0.8)); },
    poke: (x, y) => set("uPoke", ...local(x, y), t),
    kill,
  };
}
