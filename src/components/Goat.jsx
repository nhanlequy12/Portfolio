import { useEffect, useRef, useState } from "react";
import { renderGrid } from "./beadSprite";
import { buildGoat, GOAT_FRAMES, GOAT_W } from "./goatSprite";

/*
 * A bead goat (Nhân's zodiac sign) that lives on the page's text: it stands on top of headings, paragraphs, tags
 * and buttons, trots along a line, leaps to another one, grazes, and leaps back into view when you scroll its line
 * away. At the end of the page it hops onto the footer next to the buddy. Click it for a "Baa!".
 * It is positioned in page coordinates, so while it stands still it scrolls with the text for free; JS only runs
 * (one rAF loop) while it walks or jumps, and timers otherwise.
 */
const RUN = ["run0", "run1", "run2", "run1"];
const PLATFORMS = "h1, h2, h3, p, .tag, .btn, .journey__title, .journey__date, .xp__role";
const BOXY = ".tag, .btn"; // stand on the pill, not on the text inside it
const NAV_H = 72;
const BUDDY_ROOM = 170; // the buddy owns the bottom-right corner
const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const rand = (a, b) => a + Math.random() * (b - a);

function buildFrames() {
  const dpr = window.devicePixelRatio || 1;
  const bead = window.innerWidth < 600 ? 2 : 3; // css px per bead: smaller on phones, where lines are short
  const f = Math.max(bead, Math.round(bead * dpr));
  const out = {};
  for (const name of GOAT_FRAMES) out[name] = renderGrid(buildGoat(name), GOAT_W, f);
  return { out, cssW: out.stand.width / dpr, cssH: out.stand.height / dpr, step: bead * 3.4 };
}

/* Visible lines of text (and pills) in page coordinates, each {left, right, top}, plus the footer top as ground. */
function findPlatforms(minW) {
  const vh = window.innerHeight, vw = window.innerWidth, sy = window.scrollY, out = [];
  // text that is still sliding or fading in would be measured in the wrong place: skip it until it settles
  const moving = document.getAnimations()
    .filter((a) => a.playState === "running" && a.effect?.getTiming().iterations !== Infinity)
    .map((a) => a.effect.target)
    .filter((t) => t && !t.closest(".goat"));
  const add = (left, right, top, extra) => {
    if (top < NAV_H + 30 || top > vh - 8) return;
    if (top > vh - 230) right = Math.min(right, vw - BUDDY_ROOM);
    left = Math.max(left, 4);
    right = Math.min(right, vw - 4);
    if (right - left >= minW) out.push({ left, right, top: top + sy, ...extra });
  };
  for (const el of document.querySelectorAll(PLATFORMS)) {
    if (el.closest(".nav, .buddy, .goat, .skip-link") || moving.some((t) => t.contains(el))) continue;
    const box = el.getBoundingClientRect();
    if (box.bottom < 0 || box.top > vh || !box.width) continue;
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const reveal = el.closest(".reveal");
    if (reveal && !reveal.classList.contains("in") && !reveal.classList.contains("past")) continue;
    if (el.matches(BOXY)) {
      add(box.left, box.right, box.top);
      continue;
    }
    // one platform per rendered line: merge the boxes whose middles line up (text and inline-element boxes differ in height)
    const range = document.createRange();
    range.selectNodeContents(el);
    const lines = [];
    for (const r of range.getClientRects()) {
      if (r.width < 2) continue;
      const mid = r.top + r.height / 2;
      const l = lines.find((l) => Math.abs(l.mid - mid) < r.height * 0.4);
      if (l) {
        l.left = Math.min(l.left, r.left);
        l.right = Math.max(l.right, r.right);
        l.top = Math.min(l.top, r.top);
        l.h = Math.max(l.h, r.height);
      } else lines.push({ mid, left: r.left, right: r.right, top: r.top, h: r.height });
    }
    // only the first line: standing on a lower one would hide the line above behind the goat.
    // The box top sits above the letters: ~22% of the text box down is the cap height, where the hooves go.
    const first = lines.reduce((a, b) => (b.top < a.top ? b : a), lines[0]);
    if (first) add(first.left, first.right, first.top + first.h * 0.22);
  }
  const footer = document.querySelector(".footer");
  if (footer) add(0, vw, footer.getBoundingClientRect().top, { footer: true });
  return out;
}

export default function Goat() {
  const [frames] = useState(buildFrames);
  const [baa, setBaa] = useState(false);
  const rootRef = useRef(null);
  const hopRef = useRef(null);
  const canvasRef = useRef(null);
  const api = useRef(null); // the effect's hop(), for the click handler

  useEffect(() => {
    const root = rootRef.current, cv = canvasRef.current, g = cv.getContext("2d");
    const gw = frames.cssW, gh = frames.cssH, still = reduceMotion();
    let x = -gw, y = window.scrollY + window.innerHeight * 0.7, dir = 1, plat = null;
    let shown = "", timer = 0, raf = 0, idle = 0, flying = false, arrived = false;

    const draw = (name) => {
      if (name === shown) return;
      shown = name;
      g.clearRect(0, 0, cv.width, cv.height);
      g.drawImage(frames.out[name], 0, 0);
    };
    // (x, y) is the goat's feet: the middle of its bottom edge
    const place = () => {
      root.style.transform = `translate3d(${(x - gw / 2).toFixed(1)}px, ${(y - gh).toFixed(1)}px, 0)`;
      root.dataset.dir = dir > 0 ? "right" : "left";
    };
    const stop = () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      raf = 0;
      flying = false;
    };
    const later = (fn, ms) => {
      clearTimeout(timer);
      timer = setTimeout(fn, ms);
    };
    const animate = (ms, step, done) => {
      const t0 = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - t0) / ms);
        step(t);
        place();
        if (t < 1) raf = requestAnimationFrame(tick);
        else {
          raf = 0;
          done();
        }
      };
      raf = requestAnimationFrame(tick);
    };
    const visible = (p) => p && p.top > window.scrollY + NAV_H + 20 && p.top < window.scrollY + window.innerHeight - 4;
    const spotOn = (p) => {
      const lo = p.left + gw * 0.4, hi = p.right - gw * 0.4;
      return lo < hi ? rand(lo, hi) : (p.left + p.right) / 2;
    };
    const samePlat = (a, b) => a && b && Math.abs(a.top - b.top) < 4 && a.left < b.right && b.left < a.right;

    const walkTo = (tx) => {
      const x0 = x, d = tx - x0;
      let n = -1;
      dir = Math.sign(d) || dir;
      animate(Math.abs(d) * 9, (t) => {
        x = x0 + d * t;
        const k = Math.floor(Math.abs(x - x0) / frames.step);
        if (k !== n) draw(RUN[(n = k) % RUN.length]);
      }, () => {
        draw("stand");
        later(next, rand(300, 900));
      });
    };
    const jumpTo = (p, tx) => {
      const x0 = x, y0 = y, y1 = p.top;
      const dist = Math.hypot(tx - x0, y1 - y0);
      const peak = Math.min(y0, y1) - (26 + Math.min(70, dist * 0.18));
      const cy = 2 * peak - (y0 + y1) / 2; // quadratic control point that puts the apex near `peak`
      if (Math.abs(tx - x0) > 2) dir = Math.sign(tx - x0);
      flying = true;
      draw("jump");
      animate(Math.min(950, 360 + dist * 0.85), (t) => {
        const u = 1 - t;
        x = u * u * x0 + 2 * u * t * ((x0 + tx) / 2) + t * t * tx;
        y = u * u * y0 + 2 * u * t * cy + t * t * y1;
      }, () => {
        flying = false;
        plat = p;
        draw("stand");
        hopRef.current?.animate([{ transform: "scale(1.14, 0.84)" }, { transform: "none" }], { duration: 260, easing: "ease-out" });
        if (p.footer && arrived) window.dispatchEvent(new CustomEvent("goat:arrive"));
        later(next, rand(350, 900));
      });
    };
    const graze = (ms) => {
      const end = performance.now() + ms;
      let n = 0;
      const tick = () => {
        if (performance.now() > end) {
          draw("stand");
          return later(next, 400);
        }
        n++;
        draw(n % 12 > 9 ? "stand" : n % 2 ? "eat0" : "eat1");
        later(tick, n % 12 > 9 ? 550 : 300);
      };
      tick();
    };
    // the goat's line left the screen: leap back in from the edge it went out of, onto a line near it
    const leapIn = () => {
      const cands = findPlatforms(gw * 0.8);
      if (!cands.length) return later(leapIn, 700);
      const vt = window.scrollY, vb = vt + window.innerHeight, maxY = document.documentElement.scrollHeight - 2;
      if (y < vt + NAV_H) y = vt + NAV_H;
      else if (y > vb) y = Math.min(vb + gh, maxY);
      const p = cands.reduce((a, b) => (Math.abs(b.top - y) < Math.abs(a.top - y) ? b : a));
      jumpTo(p, spotOn(p));
    };
    const pickJump = () => {
      const cands = findPlatforms(gw * 0.8).filter((p) => !samePlat(p, plat));
      const near = cands.filter((p) => {
        const d = Math.hypot(spotOn(p) - x, p.top - y);
        return d > 60 && d < 460;
      });
      const pool = near.length ? near : cands;
      return pool[Math.floor(Math.random() * pool.length)];
    };
    function next() {
      if (!visible(plat)) return leapIn();
      const r = Math.random();
      if (r < 0.38) {
        const tx = spotOn(plat);
        if (Math.abs(tx - x) > gw * 0.5) return walkTo(tx);
      }
      if (r < 0.72) {
        const p = pickJump();
        if (p) return jumpTo(p, spotOn(p));
      }
      if (r < 0.9) return graze(rand(1800, 4200));
      draw("stand");
      later(next, rand(700, 1400));
    }
    const hop = () => {
      if (still || flying) return;
      stop();
      jumpTo(plat || { left: x - 1, right: x + 1, top: y }, x);
    };
    api.current = { hop };

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const atEnd = max > 0 && window.scrollY / max > 0.985;
      if (!atEnd) arrived = false;
      clearTimeout(idle);
      // wait for the scroll to settle, then come back into view (or go meet the buddy at the end)
      idle = setTimeout(() => {
        if (flying) return;
        if (atEnd && !arrived) {
          const footer = findPlatforms(gw * 0.8).find((p) => p.footer);
          if (footer) {
            arrived = true;
            stop();
            return jumpTo(footer, footer.right - gw * 0.6);
          }
        }
        if (!visible(plat)) {
          stop();
          leapIn();
        }
      }, 180);
    };
    // reduced motion: sit still at the end of the hero title and never move
    const settle = () => {
      const p = findPlatforms(gw * 0.8)[0];
      if (p) {
        x = p.right - gw * 0.5;
        y = p.top;
      }
      draw("stand");
      place();
    };
    const onResize = () => {
      clearTimeout(idle);
      idle = setTimeout(() => {
        if (still) return settle();
        stop();
        plat = null; // line positions changed
        leapIn();
      }, 250);
    };

    draw("stand");
    place();
    if (still) settle();
    else {
      timer = setTimeout(leapIn, 1400); // after the hero has risen in
      window.addEventListener("scroll", onScroll, { passive: true });
    }
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      stop();
      clearTimeout(idle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [frames]);

  const baaTimer = useRef(0);
  const onClick = () => {
    api.current?.hop();
    setBaa(true);
    clearTimeout(baaTimer.current);
    baaTimer.current = setTimeout(() => setBaa(false), 1400);
  };
  useEffect(() => () => clearTimeout(baaTimer.current), []);

  return (
    <div ref={rootRef} className="goat" data-dir="right">
      <span ref={hopRef} className="goat__hop">
        <span className={`goat__baa ${baa ? "is-on" : ""}`.trim()} aria-live="polite">
          {baa ? "Baa!" : ""}
        </span>
        <button type="button" className="goat__body" onClick={onClick} aria-label="Goat (Year of the Goat): say baa">
          <canvas
            ref={canvasRef}
            width={frames.out.stand.width}
            height={frames.out.stand.height}
            style={{ width: frames.cssW, height: frames.cssH }}
          />
        </button>
      </span>
    </div>
  );
}
