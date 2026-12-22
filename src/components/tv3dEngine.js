/*
 * The 3D television: a walnut cabinet with a terracotta control plate, brass trim, rabbit ears and splayed legs, all
 * built from code (no model files). The clip plays on a curved tube drawn by its own shader: scanlines, a little
 * colour fringing, snow and a rolling picture between channels, and a line that opens up when the set is switched on.
 * The camera moves, the set does not, so the shadows are drawn once.
 */
import {
  ACESFilmicToneMapping, BufferAttribute, CanvasTexture, CatmullRomCurve3, CircleGeometry, Color, CustomBlending, CylinderGeometry,
  DirectionalLight, ExtrudeGeometry, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  MirroredRepeatWrapping, OneFactor, Path, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Raycaster, Scene,
  ShaderMaterial, Shape, SphereGeometry, SrcAlphaFactor, SRGBColorSpace, TextureLoader, TubeGeometry, Vector2, Vector3,
  VideoTexture, WebGLRenderer, ZeroFactor, NoColorSpace,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { CHANNELS, walnut } from "./tvParts";

const W = 3.3, H = 2.2, D = 1.5, LEG = 0.5; // the cabinet
const FACE = D / 2 - 0.13; // front of the cream panel, set back behind the wooden lip
const SCREEN = { x: -0.345, y: 0.08, w: 2.1, h: 1.5 };
const PLATE = { x: 1.2, w: 0.6, h: 1.84 };
const DIAL = { x: PLATE.x, y: 0.55 }, SMALL = { x: PLATE.x, y: -0.06 };
const REST = { yaw: 0, pitch: 0.07 };
const STEP = (Math.PI * 2) / CHANNELS.length;
// adds light to whatever is behind, the page included, without making the canvas opaque there
const LIGHT = { transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: SrcAlphaFactor, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

const box = (Kind, w, h, r) => {
  const s = new Kind(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0);
  s.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return s;
};
// the outline of a picture tube: a rectangle whose sides bow out
const tube = (w, h, n = 128) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = 2 / 6.5;
  return new Vector2(Math.sign(c) * Math.abs(c) ** e * (w / 2), Math.sign(s) * Math.abs(s) ** e * (h / 2));
});

const SCREEN_VERT = "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
const SCREEN_FRAG = `
uniform sampler2D clip, osd;
uniform float time, snow, power, osdOn;
varying vec2 vUv;
float rand(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 q = vUv - 0.5;
  // switching on: a dot becomes a line, the line opens into a picture
  float sx = smoothstep(0.0, 0.4, power), sy = smoothstep(0.35, 1.0, power);
  vec2 p = vec2(q.x / max(sx, 0.01), q.y / max(sy, 0.008));
  float lit = step(abs(p.x), 0.56) * step(abs(p.y), 0.56) * step(0.001, power);
  vec2 uv = p + 0.5;
  uv.y = fract(uv.y + snow * snow * 1.4);                                          // the picture rolls
  uv.x += snow * 0.05 * sin(uv.y * 34.0 + time * 50.0) + snow * 0.03 * (rand(vec2(floor(uv.y * 120.0), time)) - 0.5);
  uv.x = (uv.x - 0.5) * 0.93 + 0.5;                                                // the clip is a little wider than the tube
  float f = 0.0011 + abs(q.x) * 0.0014 + snow * 0.012;
  vec3 c = vec3(texture2D(clip, uv + vec2(f, 0.0)).r, texture2D(clip, uv).g, texture2D(clip, uv - vec2(f, 0.0)).b);
  float n = rand(floor(vUv * vec2(300.0, 210.0)) + fract(time) * 91.7);
  c = mix(c, vec3(n * 0.9 + 0.05) * vec3(0.92, 0.98, 1.08), clamp(snow * 1.5, 0.0, 0.94));
  float rows = vUv.y * 230.0;
  c *= 1.0 - 0.16 * clamp(1.0 - fwidth(rows) * 1.3, 0.0, 1.0) * (0.5 + 0.5 * cos(rows * 6.2832));
  c *= 1.0 + 0.05 * smoothstep(0.12, 0.0, abs(fract(vUv.y + time * 0.09) - 0.5));  // a slow refresh band
  vec4 t = texture2D(osd, vUv);
  c = mix(c, t.rgb, t.a * osdOn);
  c += (1.0 - sy) * vec3(0.9, 0.96, 1.0);                                          // the opening line is white hot
  float edge = pow(abs(q.x) * 2.0, 5.0) + pow(abs(q.y) * 2.0, 5.0);
  c *= lit * (1.06 - 0.6 * clamp(edge, 0.0, 1.0));
  gl_FragColor = vec4(c + vec3(0.018, 0.02, 0.022), 1.0);
}`;

function paint(w, h, draw) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d"));
  const t = new CanvasTexture(cv);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const drawDial = (g) => {
  g.fillStyle = "#231d19";
  g.fillRect(0, 0, 512, 512);
  g.translate(256, 256);
  g.textAlign = "center";
  g.textBaseline = "middle";
  for (let i = 0; i < CHANNELS.length * 6; i++) {
    g.save();
    g.rotate((i / (CHANNELS.length * 6)) * Math.PI * 2);
    if (i % 6) {
      g.fillStyle = "rgba(240,226,200,.55)";
      g.fillRect(-2, -226, 4, i % 3 ? 16 : 28);
    } else {
      g.fillStyle = "#f6e8cd";
      g.font = "600 70px 'DM Sans', sans-serif";
      g.translate(0, -192);
      g.rotate((-i / (CHANNELS.length * 6)) * Math.PI * 2); // upright all the way round
      g.fillText(i / 6 + 1, 0, 0);
    }
    g.restore();
  }
};

/* Starts the set on `canvas`, playing `video`. Returns { setChannel, setPlaying, destroy }. */
export function startTv(canvas, video, { channel, playing, still, onNext, onToggle }) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  const scene = new Scene(), camera = new PerspectiveCamera(25, 1, 0.1, 40), trash = [renderer];
  const keep = (x) => (trash.push(x), x);
  const pmrem = new PMREMGenerator(renderer), room = new RoomEnvironment();
  scene.environment = keep(pmrem.fromScene(room, 0.03)).texture;
  scene.environmentIntensity = 0.5;
  room.dispose();
  pmrem.dispose();

  /* ── materials ── */
  const wood = keep(paint(1024, 512, (g) => g.drawImage(walnut(1024, 512), 0, 0)));
  wood.wrapS = wood.wrapT = MirroredRepeatWrapping;
  wood.repeat.set(0.34, 0.5);
  const upright = keep(wood.clone()); // grain along the legs
  upright.rotation = Math.PI / 2;
  upright.repeat.set(0.4, 0.4);
  const std = (o) => keep(new MeshStandardMaterial(o)), phys = (o) => keep(new MeshPhysicalMaterial(o));
  const walnutMat = phys({ map: wood, bumpMap: wood, bumpScale: 0.6, roughness: 0.46, clearcoat: 0.55, clearcoatRoughness: 0.22 });
  const legMat = phys({ map: upright, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  const cream = phys({ color: "#dcc79c", roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3 });
  const terracotta = phys({ color: "#a8431a", roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.16 });
  const brass = std({ color: "#d9a95a", metalness: 1, roughness: 0.27 });
  const chrome = std({ color: "#e4e2de", metalness: 1, roughness: 0.14 });
  const bakelite = phys({ color: "#1d1815", roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.12 });
  const rubber = std({ color: "#0d0b0a", roughness: 0.7 });

  /* ── building blocks ── */
  const add = (geometry, material, x = 0, y = 0, z = 0, parent = scene, shadow = true) => {
    const m = new Mesh(keep(geometry), material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = shadow;
    parent.add(m);
    return m;
  };
  const slab = (shape, depth, bevel, curve = 14, UVGenerator = undefined) =>
    new ExtrudeGeometry(shape, { UVGenerator, depth: depth - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 4, curveSegments: curve }).translate(0, 0, bevel);
  const loop = (points, r) => new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(p.x, p.y, 0)), true), 200, r, 10, true);

  /* ── cabinet ── */
  const shell = box(Shape, W, H, 0.24);
  shell.holes.push(box(Path, W - 0.2, H - 0.2, 0.15));
  // the veneer is wrapped round the cabinet in one piece: across the top, then down both sides
  const wrap = {
    generateTopUV: (_, v, ...at) => at.map((i) => new Vector2(v[i * 3], v[i * 3 + 1])),
    generateSideWallUV: (_, v, ...at) => at.map((i) => {
      const [x, y, z] = v.slice(i * 3, i * 3 + 3);
      return new Vector2(x + Math.sign(x) * (H / 2 - y), z);
    }),
  };
  add(slab(shell, D, 0.035, 14, wrap), walnutMat, 0, 0, -D / 2);
  add(slab(box(Shape, W - 0.12, H - 0.12, 0.18), 0.06, 0.01), rubber, 0, 0, -D / 2 + 0.03);

  const face = box(Shape, W - 0.18, H - 0.18, 0.15);
  face.holes.push(new Path(tube(SCREEN.w + 0.1, SCREEN.h + 0.1).map((p) => p.add(new Vector2(SCREEN.x, SCREEN.y)))));
  add(slab(face, 0.16, 0.045), cream, 0, 0, FACE - 0.16);
  add(loop(tube(SCREEN.w + 0.22, SCREEN.h + 0.22), 0.014), brass, SCREEN.x, SCREEN.y, FACE + 0.002);
  add(loop(tube(SCREEN.w + 0.01, SCREEN.h + 0.01), 0.032), rubber, SCREEN.x, SCREEN.y, FACE - 0.06);

  /* ── tube ── */
  const glassShape = new PlaneGeometry(SCREEN.w + 0.06, SCREEN.h + 0.06, 48, 36), pos = glassShape.attributes.position, uvs = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    pos.setZ(i, 0.1 - 0.075 * (x / (SCREEN.w / 2)) ** 2 - 0.06 * (y / (SCREEN.h / 2)) ** 2);
    uvs.push(x / SCREEN.w + 0.5, y / SCREEN.h + 0.5);
  }
  glassShape.setAttribute("uv", new BufferAttribute(new Float32Array(uvs), 2));
  glassShape.computeVertexNormals();
  const film = keep(new VideoTexture(video)), loader = new TextureLoader();
  film.colorSpace = NoColorSpace; // the screen shader passes the picture through as it is
  const posters = CHANNELS.map((c) => {
    const t = keep(loader.load(c.poster, () => wake()));
    t.colorSpace = NoColorSpace;
    return t;
  });
  const osdCanvas = document.createElement("canvas"), osd = keep(new CanvasTexture(osdCanvas));
  osdCanvas.width = 1024;
  osdCanvas.height = 704;
  osd.colorSpace = NoColorSpace;
  const u = {
    clip: { value: posters[channel] }, osd: { value: osd }, osdOn: { value: 0 },
    time: { value: 0 }, snow: { value: 0 }, power: { value: still ? 1 : 0 },
  };
  add(glassShape, keep(new ShaderMaterial({ uniforms: u, vertexShader: SCREEN_VERT, fragmentShader: SCREEN_FRAG, toneMapped: false })), SCREEN.x, SCREEN.y, FACE - 0.1, scene, false);
  // the glass in front adds reflections and nothing else; its own, dimmer room, or the ceiling lights wash out the picture
  add(glassShape, phys({ color: "#000", roughness: 0.07, envMap: scene.environment, envMapIntensity: 0.05, ...LIGHT }), SCREEN.x, SCREEN.y, FACE - 0.094, scene, false);

  /* ── control plate ── */
  add(slab(box(Shape, PLATE.w, PLATE.h, 0.1), 0.06, 0.018), terracotta, PLATE.x, 0, FACE - 0.012);
  const top = FACE + 0.048;
  const knob = (r, h, flutes) => {
    const s = new Shape(Array.from({ length: 240 }, (_, i) => {
      const a = (i / 240) * Math.PI * 2, k = r * (1 + 0.035 * Math.cos(a * flutes));
      return new Vector2(Math.cos(a) * k, Math.sin(a) * k);
    }));
    return slab(s, h, 0.018);
  };
  const ring = (r, thick) => loop(tube(1, 1, 64).map((_, i) => new Vector2(Math.cos((i / 64) * Math.PI * 2) * r, Math.sin((i / 64) * Math.PI * 2) * r)), thick);
  const cap = (r, h) => new LatheGeometry([[r, 0], [r * 0.85, h * 0.62], [r * 0.5, h * 0.93], [0, h]].map(([x, y]) => new Vector2(x, y)), 48).rotateX(Math.PI / 2);

  const dial = new Group();
  dial.position.set(DIAL.x, DIAL.y, top);
  scene.add(dial);
  const dialTex = keep(paint(512, 512, drawDial));
  add(new CircleGeometry(0.255, 64), phys({ map: dialTex, roughness: 0.35, clearcoat: 0.7 }), DIAL.x, DIAL.y, top + 0.012);
  add(knob(0.134, 0.14, 22), bakelite, 0, 0, 0.012, dial);
  add(cap(0.1, 0.03), brass, 0, 0, 0.15, dial);
  add(slab(box(Shape, 0.022, 0.085, 0.01), 0.012, 0.003, 4), terracotta, 0, 0.05, 0.171, dial);
  add(ring(0.26, 0.012), brass, DIAL.x, DIAL.y, top + 0.008);

  const small = new Group();
  small.position.set(SMALL.x, SMALL.y, top);
  scene.add(small);
  add(knob(0.1, 0.11, 16), bakelite, 0, 0, 0, small);
  add(cap(0.072, 0.02), brass, 0, 0, 0.108, small);
  add(slab(box(Shape, 0.016, 0.06, 0.007), 0.01, 0.002, 4), terracotta, 0, 0.034, 0.12, small);
  add(ring(0.115, 0.007), brass, SMALL.x, SMALL.y, top);

  const lamp = std({ color: "#3a0d06", emissive: "#ff5a2c", emissiveIntensity: 0, roughness: 0.3 });
  add(new SphereGeometry(0.022, 20, 14), lamp, SMALL.x + 0.22, SMALL.y, top);
  const label = keep(paint(512, 96, (g) => {
    g.fillStyle = "#f6e8cd";
    g.font = "600 44px 'DM Sans', sans-serif";
    g.textAlign = "center";
    g.letterSpacing = "9px";
    g.fillText("PLAY · PAUSE", 260, 62);
  }));
  add(new PlaneGeometry(0.42, 0.079), keep(new MeshBasicMaterial({ map: label, transparent: true, opacity: 0.85 })), SMALL.x, SMALL.y - 0.185, top + 0.001, scene, false);

  // speaker: brass bars over a dark opening
  add(slab(box(Shape, 0.48, 0.44, 0.05), 0.02, 0.004), rubber, PLATE.x, -0.6, top - 0.012);
  for (let i = 0; i < 8; i++) add(slab(box(Shape, 0.44, 0.026, 0.013), 0.035, 0.01, 6), brass, PLATE.x, -0.6 + (i - 3.5) * 0.052, top - 0.004);

  // name plate under the tube
  const badge = keep(paint(1024, 160, (g) => {
    g.fillStyle = "#8a5a2b";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "italic 500 104px Fraunces, Georgia, serif";
    g.fillText("Nhân Vision", 512, 84);
  }));
  add(new PlaneGeometry(0.86, 0.134), keep(new MeshBasicMaterial({ map: badge, transparent: true })), SCREEN.x, -H / 2 + 0.205, FACE + 0.002, scene, false);

  /* ── rabbit ears ── */
  const puck = new LatheGeometry([[0.175, 0], [0.17, 0.03], [0.13, 0.09], [0.07, 0.125], [0, 0.13]].map(([x, y]) => new Vector2(x, y)), 40);
  add(puck, bakelite, 0.1, H / 2 - 0.004, -0.15);
  for (const side of [-1, 1]) {
    const ear = new Group();
    ear.position.set(0.1 + side * 0.05, H / 2 + 0.08, -0.15);
    ear.rotation.set(-0.12, 0, side * -0.72);
    ear.scale.setScalar(0.74);
    scene.add(ear);
    [[0.022, 0.5, 0], [0.015, 0.45, 0.48], [0.009, 0.42, 0.91]].forEach(([r, len, y]) => add(new CylinderGeometry(r, r, len, 16), chrome, 0, y + len / 2, 0, ear));
    add(new SphereGeometry(0.034, 20, 16), chrome, 0, 1.34, 0, ear);
  }

  /* ── legs and floor ── */
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = new Group();
      leg.position.set(sx * (W / 2 - 0.36), -H / 2 + 0.01, sz * (D / 2 - 0.3));
      leg.rotation.set(sz * -0.17, 0, sx * 0.2);
      scene.add(leg);
      add(new CylinderGeometry(0.078, 0.042, LEG, 28), legMat, 0, -LEG / 2, 0, leg);
      add(new CylinderGeometry(0.047, 0.038, 0.13, 28), brass, 0, -LEG + 0.04, 0, leg);
      add(new CylinderGeometry(0.105, 0.105, 0.025, 28), brass, 0, -0.012, 0, leg);
    }
  }
  const floorY = -H / 2 - LEG + 0.03;
  // painted rather than cast, so it is soft and fades out before the edge of the canvas
  const shade = keep(paint(512, 512, (g) => {
    const spot = (x, y, r, a) => {
      const f = g.createRadialGradient(x, y, 0, x, y, r);
      f.addColorStop(0, `rgba(34,18,8,${a})`);
      f.addColorStop(0.5, `rgba(34,18,8,${a * 0.42})`);
      f.addColorStop(1, "rgba(34,18,8,0)");
      g.fillStyle = f;
      g.fillRect(0, 0, 512, 512);
    };
    spot(256, 256, 256, 0.5);
    for (const x of [-1, 1]) for (const y of [-1, 1]) spot(256 + x * 198, 256 + y * 136, 36, 0.75);
  }));
  add(new PlaneGeometry(3.6, 2.4).rotateX(-Math.PI / 2), keep(new MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false, toneMapped: false })), 0, floorY, 0, scene, false);
  // the light the picture throws on the floor: only in the dark theme, a lit room drowns it
  const glow = keep(new MeshBasicMaterial({
    map: keep(paint(256, 256, (g) => {
      const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      r.addColorStop(0, "#fff");
      r.addColorStop(0.4, "#555");
      r.addColorStop(1, "#000");
      g.fillStyle = r;
      g.fillRect(0, 0, 256, 256);
    })),
    ...LIGHT, toneMapped: false,
  }));
  add(new PlaneGeometry(2.9, 1.7).rotateX(-Math.PI / 2), glow, SCREEN.x + 0.2, floorY + 0.004, 0.95, scene, false);

  /* ── light ── */
  const key = new DirectionalLight("#fff1dc", 2);
  key.position.set(-3.2, 5.2, 4.6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -3.4, right: 3.4, top: 3.2, bottom: -3.2, near: 1, far: 14 });
  key.shadow.radius = 5;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  const rim = new DirectionalLight("#ffb48c", 1.1);
  rim.position.set(5, 2.4, -2.5);
  const beam = new PointLight("#fff", 0, 6, 1.6); // the picture lighting its own surround
  beam.position.set(SCREEN.x, SCREEN.y, FACE + 0.7);
  scene.add(key, rim, beam);

  /* ── the average colour of the picture ── */
  const tiny = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const tint = new Color("#8899aa"), tintTo = new Color("#8899aa");
  let tintAt = 0;
  const readTint = (now) => {
    if (now - tintAt < 180) return;
    tintAt = now;
    const src = u.clip.value === film ? video : posters[channel].image;
    if (!src) return;
    tiny.drawImage(src, 0, 0, 1, 1);
    const [r, g, b] = tiny.getImageData(0, 0, 1, 1).data;
    tintTo.setRGB(r / 255, g / 255, b / 255, SRGBColorSpace);
  };

  const drawOsd = () => {
    const g = osdCanvas.getContext("2d");
    g.clearRect(0, 0, 1024, 704);
    g.font = "700 58px 'JetBrains Mono', monospace";
    g.textAlign = "right";
    g.lineWidth = 12;
    g.strokeStyle = "rgba(0,20,8,.85)";
    [[`CH ${channel + 1}`, 118], [(CHANNELS[channel].short ?? CHANNELS[channel].title).toUpperCase(), 190]].forEach(([text, y]) => {
      g.strokeText(text, 942, y);
      g.fillStyle = "#7dff9b";
      g.fillText(text, 942, y);
    });
    osd.needsUpdate = true;
  };

  /* ── running ── */
  let visible = false, raf = 0, last = 0, tuned = -1e9, changing = false, booted = still;
  let turn = -channel * STEP, smallTurn = playing ? 0 : 0.9, distance = 10;
  const look = { ...REST }, aim = { ...REST };
  dial.rotation.z = turn;
  small.rotation.z = smallTurn;

  const frame = (now) => {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    const ease = (rate) => (still ? 1 : 1 - Math.exp(-dt * rate));
    if (visible && !booted) u.power.value = Math.min(1, u.power.value + dt * 1.15), booted = u.power.value === 1;
    // snow until the next clip has a picture, but always long enough to read as a channel change
    const ready = video.readyState >= 2 && video.currentTime > 0;
    if (changing && now - tuned > (still ? 0 : 420) && (ready || !playing || now - tuned > 1600)) changing = false;
    u.clip.value = ready && !changing ? film : posters[channel];
    u.snow.value += ((changing && !still ? 1 : 0) - u.snow.value) * ease(changing ? 40 : 9);
    u.osdOn.value += ((now - tuned < 2600 ? 1 : 0) - u.osdOn.value) * ease(12);
    u.time.value = (now / 1000) % 60;
    dial.rotation.z += (turn - dial.rotation.z) * ease(11);
    small.rotation.z += (smallTurn - small.rotation.z) * ease(14);
    look.yaw += (aim.yaw - look.yaw) * ease(drag ? 18 : 4.5);
    look.pitch += (aim.pitch - look.pitch) * ease(drag ? 18 : 4.5);
    camera.position.set(Math.sin(look.yaw) * Math.cos(look.pitch), Math.sin(look.pitch), Math.cos(look.yaw) * Math.cos(look.pitch)).multiplyScalar(distance * (1 + 0.1 * Math.abs(Math.sin(look.yaw)))); // a step back when seen from the side
    camera.position.y += 0.13;
    camera.lookAt(0, 0.13, 0);
    readTint(now);
    tint.lerp(tintTo, ease(6));
    const light = u.power.value * (1 - u.snow.value * 0.4);
    beam.color.copy(tint);
    beam.intensity = 1.5 * light;
    glow.color.copy(tint).multiplyScalar(canvas.closest(".theme-dark, [data-theme=dark]") ? 0.2 * light : 0);
    lamp.emissiveIntensity = playing ? 2.6 : 0;
    renderer.render(scene, camera);
    const settling = Math.abs(turn - dial.rotation.z) + Math.abs(smallTurn - small.rotation.z) + Math.abs(aim.yaw - look.yaw) + Math.abs(aim.pitch - look.pitch) > 0.002;
    if (visible && (playing || settling || drag || !booted || changing || u.snow.value > 0.01 || u.osdOn.value > 0.01)) wake();
  };
  // draws only while on screen and something moves
  function wake() {
    if (visible && !raf) raf = requestAnimationFrame(frame);
  }

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const half = Math.tan((camera.fov * Math.PI) / 360);
    distance = Math.max(3.72 / 2 / half, 3.5 / 2 / half / camera.aspect) + D / 2;
    camera.updateProjectionMatrix();
    wake();
  };

  /* ── pointer ── */
  let drag = null;
  const ray = new Raycaster(), ndc = new Vector2(), hit = new Vector3();
  const under = (e) => {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    const t = (top + 0.08 - ray.ray.origin.z) / ray.ray.direction.z; // where the pointer meets the plane of the knobs
    ray.ray.at(t, hit);
    if (Math.hypot(hit.x - DIAL.x, hit.y - DIAL.y) < 0.3) return "dial";
    if (Math.hypot(hit.x - SMALL.x, hit.y - SMALL.y) < 0.24) return "small";
    return null;
  };
  const onDown = (e) => {
    if (e.pointerType === "mouse" && e.button) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: aim.yaw, pitch: aim.pitch, moved: false };
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e) => {
    if (drag && e.pointerId === drag.id) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.moved ||= Math.hypot(dx, dy) > 6;
      if (!drag.moved) return;
      aim.yaw = clamp(drag.yaw - dx * 0.007, -1.2, 1.2);
      aim.pitch = clamp(drag.pitch + dy * 0.004, -0.02, 0.32);
    } else if (e.pointerType === "mouse") {
      canvas.style.cursor = under(e) ? "pointer" : "grab";
      if (still) return;
      const r = canvas.getBoundingClientRect();
      aim.yaw = REST.yaw - ((e.clientX - r.left) / r.width - 0.5) * 0.18;
      aim.pitch = REST.pitch + ((e.clientY - r.top) / r.height - 0.5) * 0.08;
    }
    wake();
  };
  const onUp = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { moved } = drag;
    drag = null;
    if (!moved && e.type === "pointerup") {
      const part = under(e);
      if (part === "dial") onNext();
      if (part === "small") onToggle();
    }
    if (moved) Object.assign(aim, REST);
    wake();
  };
  const onLeave = () => {
    if (!drag) Object.assign(aim, REST);
    wake();
  };
  const listeners = { pointerdown: onDown, pointermove: onMove, pointerup: onUp, pointercancel: onUp, pointerleave: onLeave };
  for (const [name, fn] of Object.entries(listeners)) canvas.addEventListener(name, fn);
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const seen = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    last = performance.now();
    if (visible) wake();
  }, { threshold: 0.12 });
  seen.observe(canvas);
  drawOsd();
  resize();

  return {
    setChannel(next) {
      if (next === channel) return;
      const n = CHANNELS.length, ahead = (next - channel + n) % n;
      turn -= (ahead > n / 2 ? ahead - n : ahead) * STEP; // the shorter way round
      channel = next;
      tuned = performance.now();
      changing = true;
      drawOsd();
      wake();
    },
    setPlaying(on) {
      playing = on;
      smallTurn = on ? 0 : 0.9;
      wake();
    },
    destroy() {
      cancelAnimationFrame(raf);
      raf = -1;
      sizes.disconnect();
      seen.disconnect();
      for (const [name, fn] of Object.entries(listeners)) canvas.removeEventListener(name, fn);
      for (const x of trash.reverse()) x.dispose();
    },
  };
}
