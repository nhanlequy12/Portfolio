/*
 * The skill map: the skills sit on a slowly turning ring, the projects on a smaller ring inside it. Only what
 * is being looked up carries a name, so there is one thing to read at a time. It condenses out of noise the way a diffusion model works, then behaves like a RAG lookup: pick a skill and beams
 * travel to the projects that used it. The links are read from the project texts in data.js, so they cannot drift.
 */
import { SKILLS, PROJECTS, PRODUCTS } from "../data";

const PAPER = "250,248,243", ORANGE = "217,119,87", PEACH = "241,185,163";
const FORM = 2.4; // seconds from noise to map
const BEAM = 0.9; // seconds for a beam to reach its project
const TURN_EVERY = 6; // seconds per skill while it plays by itself
const DUST = 420;
const SIDES = [[0, 1], [-1, 0], [1, 0], [0, -1]]; // where a label may sit; below first, as the beams arch above

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x) => { const t = clamp(x); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const noise = () => [gauss() * 0.75, gauss() * 0.75, gauss() * 0.75];

const onRing = (a, r) => [Math.cos(a) * r, 0, Math.sin(a) * r];

// patterns for skills the project texts spell differently, or imply through a library
const SPELLED = { Python: "(?:Python|PyTorch|FastAPI|Scikit-learn)", "Model Context Protocol (MCP)": "MCP", "Microsoft 365 (Outlook, SharePoint)": "Microsoft 365", "Chrome Extensions (MV3)": "Manifest V3" };

export function buildGraph() {
  const works = [...PROJECTS, ...PRODUCTS].map((p) => ({
    kind: "work", label: p.short ?? p.title, main: PROJECTS.includes(p),
    text: [p.title, p.summary, p.stack, ...(p.bullets ?? []), ...(p.tags ?? []), ...(p.pipeline ?? [])].join(" · "),
    links: [],
  }));
  // skills go round the ring group by group, with a gap of two places between groups
  const places = SKILLS.reduce((n, g) => n + g.items.length + 2, 0);
  let place = 0;
  const skills = SKILLS.flatMap(({ group, items }) => {
    const nodes = items.map((name) => {
      const word = SPELLED[name] ?? name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const used = new RegExp(`(?<![\\w-])${word}(?![\\w-])`, "i"); // whole words: "Git" is not "GitHub"
      const node = {
        kind: "skill", label: name.replace(/ \(.*\)/, ""), group,
        home: onRing((place++ / places) * Math.PI * 2, 1),
        links: works.filter((w) => used.test(w.text)),
      };
      node.links.forEach((w) => w.links.push(node));
      return node;
    });
    place += 2;
    return nodes;
  });
  // projects are spaced evenly, in the order of the skills they lean on, which keeps the beams short
  const lean = (w) => Math.atan2(w.links.reduce((n, l) => n + l.home[2], 0), w.links.reduce((n, l) => n + l.home[0], 0));
  const start = lean(works.reduce((a, b) => (lean(b) < lean(a) ? b : a)));
  [...works].sort((a, b) => lean(a) - lean(b)).forEach((w, i) => { w.home = onRing(start + (i / works.length) * Math.PI * 2, 0.5); });
  return [...works, ...skills];
}

/* Starts the map on `canvas`. onSelect(node) reports what is being looked up. Returns { setPlaying, destroy }. */
export function startSkillMap(canvas, { onSelect, still }) {
  const g = canvas.getContext("2d");
  const nodes = buildGraph().map((n) => ({ ...n, from: noise(), delay: Math.random() * 0.5, glow: 0, dim: 1, shown: 0, side: SIDES[0], source: n }));
  const twin = new Map(nodes.map((n) => [n.source, n]));
  nodes.forEach((n) => { n.links = n.links.map((l) => twin.get(l)); });
  const skills = nodes.filter((n) => n.kind === "skill");
  // the tour skips skills no project text mentions; skills behind the main projects come first
  const weight = (s) => s.links.reduce((sum, w) => sum + (w.main ? 3 : 1), 0);
  const tour = skills.filter((s) => s.links.length).sort((a, b) => weight(b) - weight(a));
  // the dust settles into a faint band under the skills
  const dust = Array.from({ length: DUST }, (_, i) => ({
    from: noise(), home: onRing((i / DUST) * Math.PI * 2, 1 + gauss() * 0.05), delay: Math.random() * 0.6, size: 0.8 + Math.random(),
  }));

  let W = 0, H = 0, R = 0, tilt = 0, dpr = 1;
  let yaw = 0.4, pitch = -0.4, spin = 0, t = still ? FORM + 1 : 0, last = 0, raf = 0;
  let selected = null, hovered = null, since = 0, step = -1, nextAt = FORM + 0.4, aim = null, playing = true, visible = false, drag = null;

  const project = (p) => {
    const c = Math.cos(yaw), s = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x = p[0] * c + p[2] * s, z0 = p[2] * c - p[0] * s, y = p[1] * cp - z0 * sp, z = p[1] * sp + z0 * cp;
    const k = 5 / Math.max(3.2, 5 - z); // stray noise right in front of the viewer must not blow up
    return { x: W / 2 + x * k * R, y: H * 0.46 + y * k * R, z, k };
  };
  const where = (o) => {
    const e = smooth((t - o.delay) / (FORM - 0.6));
    return o.home.map((v, i) => mix(o.from[i], v, e));
  };

  const select = (n) => {
    if (n === selected) return;
    selected = n;
    since = t;
    if (n) {
      const face = -Math.atan2(n.home[0], n.home[2]) + 0.5; // bring it to the front, a little to the side
      aim = yaw + Math.atan2(Math.sin(face - yaw), Math.cos(face - yaw)); // the short way round
      onSelect(n);
    }
    if (still) draw(1);
  };

  const dot = (x, y, r, rgb, a) => {
    g.fillStyle = `rgba(${rgb},${a})`;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  };
  const halo = (x, y, r, a) => {
    const h = g.createRadialGradient(x, y, 0, x, y, r);
    h.addColorStop(0, `rgba(${ORANGE},${a})`);
    h.addColorStop(1, `rgba(${ORANGE},0)`);
    g.fillStyle = h;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  };

  /* One beam from `a` to `b`, arching over the rings, drawn up to `p`; pulses keep running along it afterwards. */
  const beam = (a, b, p, age) => {
    const A = where(a), B = where(b), M = A.map((v, i) => (v + B[i]) / 2 - (i === 1 ? 0.45 : 0));
    const at = (u) => project(A.map((v, i) => (1 - u) * (1 - u) * v + 2 * u * (1 - u) * M[i] + u * u * B[i]));
    g.beginPath();
    for (let i = 0; i <= 28 * p; i++) {
      const q = at(i / 28);
      if (i) g.lineTo(q.x, q.y);
      else g.moveTo(q.x, q.y);
    }
    const head = at(p);
    g.lineTo(head.x, head.y);
    g.strokeStyle = `rgba(${ORANGE},0.18)`;
    g.lineWidth = 6;
    g.stroke();
    g.strokeStyle = `rgba(${PEACH},0.85)`;
    g.lineWidth = 1.5;
    g.stroke();
    if (still) return;
    if (p < 1) halo(head.x, head.y, 18, 0.9);
    else {
      const q = at((age * 0.45) % 1);
      dot(q.x, q.y, 2.4, PAPER, 0.95);
    }
  };

  function draw(dt) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const age = t - since, ease = 1 - Math.exp(-dt * 7);

    for (const d of dust) {
      const q = project(where(d)), a = clamp(0.24 + q.z * 0.16, 0.06, 0.4);
      g.fillStyle = `rgba(${PEACH},${a.toFixed(3)})`;
      g.fillRect(q.x, q.y, d.size * q.k, d.size * q.k);
    }

    // which nodes belong to the lookup, and when each one lights up
    for (const n of nodes) {
      n.at = project(where(n));
      const hit = selected && (n === selected || selected.links.includes(n));
      const lit = n === selected || (hit && (still || age > BEAM * 0.9));
      n.glow = mix(n.glow, lit ? 1 : 0, ease);
      n.dim = mix(n.dim, !selected || hit ? 1 : 0.4, ease);
    }
    if (selected) {
      selected.links.forEach((n, i) => {
        const p = still ? 1 : smooth((age - i * 0.08) / BEAM);
        if (p > 0) beam(selected, n, p, age);
      });
    }

    const order = [...nodes].sort((a, b) => a.at.z - b.at.z);
    for (const n of order) {
      const { x, y, z, k } = n.at, work = n.kind === "work", near = clamp(0.65 + z * 0.35, 0.3, 1);
      if (n.glow > 0.02) halo(x, y, (work ? 1 : 0.75) * Math.min(38, W * 0.07) * k, 0.5 * n.glow);
      dot(x, y, (work ? 6 : 3.2) * k * (1 + n.glow * 0.35), work || n.glow > 0.5 ? ORANGE : PAPER, (near * n.dim).toFixed(3));
      if (work) dot(x, y, 2.2 * k, PAPER, (near * n.dim).toFixed(3));
    }

    // labels: most important first, and one that would cover another fades out
    const taken = [[0, 0, W, 48], [0, H - (W < 600 ? 118 : 92), W * 0.62, H]]; // the hint and the result text
    const rank = (n) => (n === hovered ? 12 : 0) + (n === selected ? 9 : 0) + n.glow * 5 + n.at.z + n.shown * 0.4;
    for (const n of order.sort((a, b) => rank(b) - rank(a))) {
      const work = n.kind === "work", size = work ? 13.5 : 12;
      g.font = `${work || n.glow > 0.5 ? 600 : 400} ${size}px "DM Sans", system-ui, sans-serif`;
      const w = g.measureText(n.label).width;
      // the first free spot around its point; it stays where it is while that spot is free
      const boxOn = ([sx, sy]) => {
        const x = n.at.x + sx * (11 + w / 2) - w / 2, y = n.at.y + sy * 18;
        return [x - 5, y - size * 0.8, x + w + 5, y + size * 0.8];
      };
      const fits = (b) => b[0] > 0 && b[2] < W && !taken.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
      const side = [n.side, ...SIDES].find((v) => fits(boxOn(v)));
      n.side = side ?? n.side;
      const box = boxOn(n.side), x = box[0] + 5, y = (box[1] + box[3]) / 2;
      n.box = box;
      const wanted = side && t > FORM - 0.7 && (n.glow > 0.3 || n === hovered);
      if (wanted) taken.push(box);
      n.shown = mix(n.shown, wanted ? 1 : 0, ease);
      if (n.shown < 0.03) continue;
      const a = n.shown * (n === hovered ? 1 : n.dim);
      g.lineWidth = 4;
      g.strokeStyle = `rgba(27,25,23,${(a * 0.85).toFixed(3)})`; // panel color, keeps text readable over beams
      g.strokeText(n.label, x, y);
      g.fillStyle = `rgba(${work ? PEACH : PAPER},${a.toFixed(3)})`;
      g.fillText(n.label, x, y);
    }
  }

  const frame = (now) => {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
    last = now;
    t += dt;
    if (!drag) {
      if (aim !== null) {
        const d = aim - yaw;
        yaw += d * (1 - Math.exp(-dt * 1.8));
        if (Math.abs(d) < 0.01) aim = null;
      } else yaw += (0.04 + spin) * dt;
      spin *= Math.exp(-dt * 2.2);
      pitch = mix(pitch, tilt, 1 - Math.exp(-dt * 0.8));
    }
    if (playing && t > nextAt && !drag) {
      step = (step + 1) % tour.length;
      select(tour[step]);
      nextAt = t + TURN_EVERY;
    }
    draw(dt);
    raf = requestAnimationFrame(frame);
  };
  const run = () => {
    cancelAnimationFrame(raf);
    last = 0;
    if (visible && !still) raf = requestAnimationFrame(frame);
  };

  const resize = () => {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g.textBaseline = "middle"; // resizing resets the canvas state
    g.lineJoin = "round";
    R = Math.min(W * (W < 600 ? 0.39 : 0.36), H * 0.75);
    tilt = W < 600 ? -0.8 : -0.42; // a tall panel looks further down on the rings
    if (still) pitch = tilt;
    draw(1);
  };

  const nearest = (e, reach) => {
    const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let best = null, bd = reach;
    for (const n of nodes) {
      const overLabel = n.shown > 0.5 && x > n.box[0] && x < n.box[2] && y > n.box[1] && y < n.box[3];
      const d = overLabel ? 4 - n.at.z : Math.hypot(x - n.at.x, y - n.at.y) - n.at.z * 2;
      if (d < bd) [best, bd] = [n, d];
    }
    return best;
  };
  const pick = (n) => {
    if (!n) return;
    select(n);
    nextAt = t + 8; // the visitor is exploring: hold the tour for a while
  };
  const onDown = (e) => {
    drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false };
    spin = 0;
  };
  const onMove = (e) => {
    if (!drag) {
      const n = e.pointerType === "mouse" ? nearest(e, 16) : null;
      canvas.style.cursor = n ? "pointer" : "grab";
      if (still && n !== hovered) requestAnimationFrame(() => draw(1));
      hovered = n;
      return;
    }
    if (!drag.moved) {
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 6) return;
      drag.moved = true;
      canvas.setPointerCapture(e.pointerId);
    }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    aim = null;
    yaw += dx * 0.006;
    pitch = clamp(pitch - dy * 0.004, -1, 1);
    spin = clamp(dx * 0.25, -3, 3);
    nextAt = Math.max(nextAt, t + 4);
    if (still) draw(1);
  };
  const onUp = (e) => {
    if (drag && !drag.moved && e.type === "pointerup") pick(nearest(e, 26));
    drag = null;
    if (e.type === "pointerleave") hovered = null;
  };

  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    run();
  }, { threshold: 0.25 });
  const sized = new ResizeObserver(resize);
  sized.observe(canvas);
  seen.observe(canvas);
  const events = { pointerdown: onDown, pointermove: onMove, pointerup: onUp, pointercancel: onUp, pointerleave: onUp };
  for (const [name, fn] of Object.entries(events)) canvas.addEventListener(name, fn);

  resize();
  if (still) select(tour[0]);

  return {
    setPlaying: (on) => {
      playing = on;
      if (on) nextAt = t;
    },
    destroy: () => {
      cancelAnimationFrame(raf);
      seen.disconnect();
      sized.disconnect();
      for (const [name, fn] of Object.entries(events)) canvas.removeEventListener(name, fn);
    },
  };
}
