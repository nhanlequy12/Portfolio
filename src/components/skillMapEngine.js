/*
 * The skill map: every skill and every project as a point in a slowly turning 3D cloud, drawn on a 2D canvas.
 * It condenses out of noise the way a diffusion model works, then behaves like a RAG lookup: pick a skill and beams
 * travel to the projects that used it. The links are read from the project texts in data.js, so they cannot drift.
 */
import { SKILLS, PROJECTS, PRODUCTS } from "../data";

const PAPER = "250,248,243", ORANGE = "217,119,87", PEACH = "241,185,163";
const FORM = 2.4; // seconds from noise to map
const BEAM = 0.9; // seconds for a beam to reach its project
const TURN_EVERY = 4.6; // seconds per skill while it plays by itself
const DUST = 2200;
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]]; // where a label may sit around its point

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x) => { const t = clamp(x); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const noise = () => [gauss() * 0.75, gauss() * 0.75, gauss() * 0.75];

/* i-th of n evenly spread directions on a sphere */
const onSphere = (i, n) => {
  const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5));
  return [r * Math.cos(a), y, r * Math.sin(a)];
};

// patterns for skills the project texts spell differently, or imply through a library
const SPELLED = { Python: "(?:Python|PyTorch|FastAPI|Scikit-learn)", "Model Context Protocol (MCP)": "MCP", "Microsoft 365 (Outlook, SharePoint)": "Microsoft 365", "Chrome Extensions (MV3)": "Manifest V3" };

export function buildGraph() {
  const works = [...PROJECTS, ...PRODUCTS].map((p) => ({
    kind: "work", label: p.short ?? p.title, main: PROJECTS.includes(p),
    text: [p.title, p.summary, p.stack, ...(p.bullets ?? []), ...(p.tags ?? []), ...(p.pipeline ?? [])].join(" · "),
    links: [],
  }));
  const skills = SKILLS.flatMap(({ group, items }, gi) => {
    const c = onSphere(gi, SKILLS.length);
    return items.map((name, i) => {
      const a = i * 2.4, r = 0.2 + 0.13 * Math.sqrt(i), o = onSphere(i, items.length);
      const word = SPELLED[name] ?? name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const used = new RegExp(`(?<![\\w-])${word}(?![\\w-])`, "i"); // whole words: "Git" is not "GitHub"
      const node = {
        kind: "skill", label: name.replace(/ \(.*\)/, ""), group,
        home: [c[0] + Math.cos(a) * r + o[0] * 0.1, c[1] * 0.92 + Math.sin(a) * r, c[2] + o[2] * r],
        links: works.filter((w) => used.test(w.text)),
      };
      node.links.forEach((w) => w.links.push(node));
      return node;
    });
  });
  // a project sits inside the cloud, near the skills it uses, pushed apart from the other projects
  works.forEach((w, i) => {
    const o = onSphere(i, works.length), n = w.links.length || 1;
    w.home = [0, 1, 2].map((k) => (w.links.reduce((s, l) => s + l.home[k], 0) / n) * 0.55 + o[k] * 0.22);
  });
  for (let pass = 0; pass < 40; pass++) for (const a of works) for (const b of works) {
    const d = a.home.map((v, k) => v - b.home[k]), l = Math.hypot(...d);
    if (a !== b && l < 0.5) d.forEach((v, k) => (a.home[k] += (v / (l || 1)) * (0.5 - l) * 0.25));
  }
  return [...works, ...skills];
}

/* Starts the map on `canvas`. onSelect(node) reports what is being looked up. Returns { setPlaying, destroy }. */
export function startSkillMap(canvas, { onSelect, still }) {
  const g = canvas.getContext("2d");
  const nodes = buildGraph().map((n) => ({ ...n, from: noise(), delay: Math.random() * 0.5, glow: 0, dim: 1, shown: 0, side: SIDES[0], source: n }));
  const twin = new Map(nodes.map((n) => [n.source, n]));
  nodes.forEach((n) => { n.links = n.links.map((l) => twin.get(l)); });
  const works = nodes.filter((n) => n.kind === "work"), skills = nodes.filter((n) => n.kind === "skill");
  // the tour skips skills no project text mentions; skills behind the main projects come first
  const weight = (s) => s.links.reduce((sum, w) => sum + (w.main ? 3 : 1), 0);
  const tour = skills.filter((s) => s.links.length).sort((a, b) => weight(b) - weight(a));
  const dust = Array.from({ length: DUST }, (_, i) => {
    const c = i % 4 ? skills[i % skills.length].home : [0, 0, 0], s = i % 4 ? 0.13 : 0.7;
    return { from: noise(), home: c.map((v) => v + gauss() * s), delay: Math.random() * 0.6, size: 0.7 + Math.random() ** 3 * 2, warm: i % 3 > 0 };
  });

  let W = 0, H = 0, Rx = 0, Ry = 0, dpr = 1;
  let yaw = 0.4, pitch = -0.22, spin = 0, t = still ? FORM + 1 : 0, last = 0, raf = 0;
  let selected = null, since = 0, step = -1, nextAt = FORM + 0.4, aim = null, playing = true, visible = false, drag = null;

  const project = (p) => {
    const c = Math.cos(yaw), s = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x = p[0] * c + p[2] * s, z0 = p[2] * c - p[0] * s, y = p[1] * cp - z0 * sp, z = p[1] * sp + z0 * cp;
    const k = 3.4 / Math.max(2, 3.4 - z); // stray noise right in front of the viewer must not blow up
    return { x: W / 2 + x * k * Rx, y: H * 0.47 + y * k * Ry, z, k };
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
      const face = -Math.atan2(n.home[0], n.home[2]) + 0.55; // bring it to the front, a little to the side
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

  /* One beam from `a` to `b`, bowed away from the centre, drawn up to `p`; pulses keep running along it afterwards. */
  const beam = (a, b, p, age) => {
    const A = where(a), B = where(b), M = A.map((v, i) => (v + B[i]) * 0.72);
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
    else for (const o of [0, 0.5]) {
      const q = at((age * 0.55 + o) % 1);
      dot(q.x, q.y, 2.4, PAPER, 0.95);
    }
  };

  function draw(dt) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const age = t - since, ease = 1 - Math.exp(-dt * 7);

    for (const d of dust) {
      const q = project(where(d)), a = clamp(0.42 + q.z * 0.35, 0.08, 0.9);
      g.fillStyle = `rgba(${d.warm ? ORANGE : PEACH},${a.toFixed(3)})`;
      g.fillRect(q.x, q.y, d.size * q.k, d.size * q.k);
    }

    // which nodes belong to the lookup, and when each one lights up
    for (const n of nodes) {
      n.at = project(where(n));
      const hit = selected && (n === selected || selected.links.includes(n));
      const lit = n === selected || (hit && (still || age > BEAM * 0.9));
      n.glow = mix(n.glow, lit ? 1 : 0, ease);
      n.dim = mix(n.dim, !selected || hit ? 1 : 0.42, ease);
    }
    // faint web of all the links, once the map has formed
    const web = smooth(t - FORM + 0.6) * (selected ? 0.07 : 0.15);
    g.strokeStyle = `rgba(${PAPER},${web.toFixed(3)})`;
    g.lineWidth = 1;
    g.beginPath();
    for (const w of works) for (const s of w.links) {
      g.moveTo(w.at.x, w.at.y);
      g.lineTo(s.at.x, s.at.y);
    }
    g.stroke();

    if (selected) {
      selected.links.forEach((n, i) => {
        const p = still ? 1 : smooth((age - i * 0.08) / BEAM);
        if (p > 0) beam(selected, n, p, age);
      });
      // the query ripples out from the picked node
      if (!still && age < 1.1) {
        g.strokeStyle = `rgba(${ORANGE},${(0.7 * (1 - age / 1.1)).toFixed(3)})`;
        g.lineWidth = 2;
        g.beginPath();
        g.arc(selected.at.x, selected.at.y, 10 + age * 110, 0, 7);
        g.stroke();
      }
    }

    const order = [...nodes].sort((a, b) => a.at.z - b.at.z);
    for (const n of order) {
      const { x, y, z, k } = n.at, work = n.kind === "work", near = clamp(0.55 + z * 0.5, 0.2, 1);
      if (n.glow > 0.02) halo(x, y, (work ? 1 : 0.75) * Math.min(46, W * 0.07) * k, 0.55 * n.glow);
      dot(x, y, (work ? 6 : 3.2) * k * (1 + n.glow * 0.35), work || n.glow > 0.5 ? ORANGE : PAPER, (near * n.dim).toFixed(3));
      if (work) dot(x, y, 2.2 * k, PAPER, (near * n.dim).toFixed(3));
    }

    // labels: most important first, and one that would cover another fades out
    const taken = [[0, 0, W, 48], [0, H - (W < 600 ? 118 : 92), W * 0.62, H]]; // the hint and the result text
    const rank = (n) => (n === selected ? 9 : 0) + n.glow * 5 + (n.kind === "work" ? 1.2 : 0) + n.at.z + n.shown * 0.4;
    for (const n of order.sort((a, b) => rank(b) - rank(a))) {
      const work = n.kind === "work", size = work ? 13.5 : 12;
      g.font = `${work || n.glow > 0.5 ? 600 : 400} ${size}px "DM Sans", system-ui, sans-serif`;
      const w = g.measureText(n.label).width;
      // right of its point, else left, below or above; it stays where it is while that spot is free
      const boxOn = ([sx, sy]) => {
        const x = n.at.x + sx * (11 + w / 2) - w / 2, y = n.at.y + sy * 18;
        return [x - 5, y - size * 0.8, x + w + 5, y + size * 0.8];
      };
      const fits = (b) => b[0] > 0 && b[2] < W && !taken.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
      const side = [n.side, ...SIDES].find((v) => fits(boxOn(v)));
      n.side = side ?? n.side;
      const box = boxOn(n.side), x = box[0] + 5, y = (box[1] + box[3]) / 2;
      n.box = box;
      const wanted = side && t > FORM - 0.7 && (n.glow > 0.3 || n.at.z > (W < 600 ? 0.25 : -0.25));
      if (wanted) taken.push(box);
      n.shown = mix(n.shown, wanted ? 1 : 0, ease);
      if (n.shown < 0.03) continue;
      const a = n.shown * n.dim * mix(clamp(0.6 + n.at.z * 0.45, 0.25, 1), 1, n.glow);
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
        yaw += d * (1 - Math.exp(-dt * 2.6));
        if (Math.abs(d) < 0.01) aim = null;
      } else yaw += (0.07 + spin) * dt;
      spin *= Math.exp(-dt * 2.2);
      pitch = mix(pitch, -0.22, 1 - Math.exp(-dt * 0.8));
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
    Rx = W * (W < 600 ? 0.33 : 0.31);
    Ry = H * 0.29;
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
      const n = e.pointerType === "mouse" ? nearest(e, 14) : null;
      canvas.style.cursor = n ? "pointer" : "grab";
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
