import { useEffect, useRef, useState } from "react";
import { renderGrid } from "./beadSprite";
import { buildGoat, GOAT_FRAMES, GOAT_W } from "./goatSprite";

/*
 * A bead goat (Nhân's zodiac sign) that lives on the page's text: it stands on top of headings, paragraphs, tags
 * and buttons, trots along a line, leaps to another one, grazes, and leaps back into view when you scroll its line
 * away: as you scroll, once its line drifts out of the middle band (20%–80% of the screen height) it jumps back
 * towards the middle. At the end of the page it hops onto the footer next to the buddy. Click it for a "Baa!", or
 * drag it anywhere: let go and it drops onto the line of text underneath.
 * It is positioned in page coordinates, so while it stands still it scrolls with the text for free; JS only runs
 * (one rAF loop) while it walks or jumps, and timers otherwise.
 */
const RUN = ["run0", "run1", "run2", "run1"];
const PLATFORMS = "h1, h2, h3, p, .tag, .btn, .journey__title, .skill__items li";
const BOXY = ".tag, .btn"; // stand on the pill, not on the text inside it
const NAV_H = 72;
const buddyRoom = () => (window.innerWidth <= 600 ? [90, 130] : [170, 230]); // the bottom-right corner is the buddy's: width, height
const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const rand = (a, b) => a + Math.random() * (b - a);

function buildFrames() {
  const dpr = window.devicePixelRatio || 1;
  const bead = window.innerWidth < 600 ? 2 : 3; // css px per bead: smaller on phones, where lines are short
  const f = Math.max(bead, Math.round(bead * dpr));
  const out = {};
  for (const name of GOAT_FRAMES) {
    out[name] = renderGrid(buildGoat(name), GOAT_W, f);
    out[`${name}-left`] = renderGrid(buildGoat(name, true), GOAT_W, f);
  }
  return { out, cssW: out.stand.width / dpr, cssH: out.stand.height / dpr, step: bead * 3.4 };
}

/* Visible lines of text (and pills) in page coordinates, each {left, right, top}, plus the footer top as ground. */
function findPlatforms(minW) {
  const vh = window.innerHeight, vw = window.innerWidth, sy = window.scrollY, [roomW, roomH] = buddyRoom(), out = [];
  // text that is still sliding or fading in would be measured in the wrong place: skip it until it settles
  const moving = document.getAnimations()
    .filter((a) => a.playState === "running" && a.effect?.getTiming().iterations !== Infinity && !/color/.test(a.transitionProperty)) // a colour change moves nothing
    .map((a) => a.effect.target)
    .filter((t) => t && !t.closest(".goat"));
  const add = (left, right, top, extra) => {
    if (top < NAV_H + 30 || top > vh - 8) return;
    if (top > vh - roomH) right = Math.min(right, vw - roomW);
    left = Math.max(left, 4);
    right = Math.min(right, vw - 4);
    if (right - left >= minW) out.push({ left, right, top: top + sy, ...extra });
  };
  for (const el of document.querySelectorAll(PLATFORMS)) {
    if (el.closest(".nav, .buddy, .goat, .skip-link, .smap") || moving.some((t) => t.contains(el))) continue;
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
  if (footer) add(0, vw - roomW, footer.getBoundingClientRect().top, { footer: true }); // the buddy stands here too
  return out;
}

export default function Goat() {
  const [frames] = useState(buildFrames);
  const [baa, setBaa] = useState(false);
  const rootRef = useRef(null);
  const hopRef = useRef(null);
  const canvasRef = useRef(null);
  const bodyRef = useRef(null);
  const api = useRef(null); // the effect's hop() and the "just dragged" flag, for the click handler

  useEffect(() => {
    const root = rootRef.current, body = bodyRef.current, cv = canvasRef.current, g = cv.getContext("2d");
    const gw = frames.cssW, gh = frames.cssH, still = reduceMotion();
    let x = -gw, y = window.scrollY + window.innerHeight * 0.7, dir = 1, plat = null;
    let pose = "stand", shown = "", timer = 0, raf = 0, idle = 0, zoneRaf = 0, flying = false, arrived = false, drag = null;

    const draw = (name) => {
      pose = name;
      const key = dir > 0 ? name : `${name}-left`;
      if (key === shown) return;
      shown = key;
      g.clearRect(0, 0, cv.width, cv.height);
      g.drawImage(frames.out[key], 0, 0);
    };
    // (x, y) is the goat's feet: the middle of its bottom edge
    const place = () => {
      root.style.transform = `translate3d(${(x - gw / 2).toFixed(1)}px, ${(y - gh).toFixed(1)}px, 0)`;
      draw(pose); // the direction may have changed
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
    // the comfortable band while scrolling: 20%–80% of the screen height (the footer counts whenever it is on screen)
    const inZone = (p) => {
      if (!p || p.footer) return visible(p);
      const sy = window.scrollY, vh = window.innerHeight;
      return p.top > sy + Math.max(NAV_H + 20, vh * 0.2) && p.top < sy + vh * 0.8;
    };
    // out of the band, and there is a line inside it to go to (a page area with no text keeps it where it is)
    const misplaced = () => !inZone(plat) && (!visible(plat) || findPlatforms(gw * 0.8).some(inZone));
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
    const jumpTo = (p, tx, after) => {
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
      }, () => land(p, after));
    };
    const rest = () => later(() => graze(rand(3000, 5000)), 300); // it was put there on purpose: stay a while
    const land = (p, after = () => later(next, rand(350, 900))) => {
      flying = false;
      plat = p;
      draw("stand");
      hopRef.current?.animate([{ transform: "scale(1.14, 0.84)" }, { transform: "none" }], { duration: 260, easing: "ease-out" });
      if (p.footer && arrived) window.dispatchEvent(new CustomEvent("goat:arrive"));
      after();
    };
    // let go after a drag: fall straight onto the line under the goat, or leap to the nearest line if there is none
    const drop = () => {
      const cands = findPlatforms(gw * 0.6);
      const below = cands.filter((p) => x > p.left && x < p.right && p.top >= y - 8).sort((a, b) => a.top - b.top)[0];
      if (!below) {
        if (!cands.length) return later(leapIn, 500);
        const p = cands.reduce((a, b) => (Math.hypot((b.left + b.right) / 2 - x, b.top - y) < Math.hypot((a.left + a.right) / 2 - x, a.top - y) ? b : a));
        return jumpTo(p, Math.min(Math.max(x, p.left + gw * 0.4), p.right - gw * 0.4));
      }
      const x0 = x, y0 = y, tx = Math.min(Math.max(x, below.left + gw * 0.3), below.right - gw * 0.3);
      flying = true;
      draw("jump");
      animate(Math.min(650, 160 + Math.sqrt(below.top - y0 + 1) * 28), (t) => {
        x = x0 + (tx - x0) * t;
        y = y0 + (below.top - y0) * t * t; // gravity: starts slow, lands fast
      }, () => land(below, rest));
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
    // the goat's line drifted out of the band or off the screen: jump to a line near the middle of the screen,
    // starting from the screen edge if it was already out of sight
    const leapIn = () => {
      const all = findPlatforms(gw * 0.8), zone = all.filter(inZone), cands = zone.length ? zone : all;
      if (!cands.length) return later(leapIn, 700);
      const vt = window.scrollY, vb = vt + window.innerHeight, maxY = document.documentElement.scrollHeight - 2;
      if (y < vt + NAV_H) y = vt + NAV_H;
      else if (y > vb) y = Math.min(vb + gh, maxY);
      const mid = vt + window.innerHeight * 0.5;
      const p = cands.reduce((a, b) => (Math.abs(b.top - mid) < Math.abs(a.top - mid) ? b : a));
      jumpTo(p, spotOn(p));
    };
    const pickJump = () => {
      const all = findPlatforms(gw * 0.8).filter((p) => !samePlat(p, plat)), zone = all.filter(inZone);
      const cands = zone.length ? zone : all;
      const near = cands.filter((p) => {
        const d = Math.hypot(spotOn(p) - x, p.top - y);
        return d > 60 && d < 460;
      });
      const pool = near.length ? near : cands;
      return pool[Math.floor(Math.random() * pool.length)];
    };
    function next() {
      // off screen, or the line is gone (the TV changed channel and its text with it)
      if (!visible(plat) || !findPlatforms(gw * 0.6).some((p) => samePlat(p, plat))) return leapIn();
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
    api.current = { hop, dragged: false };
    // a stop on the journey was picked: leap onto its name
    const onGo = ({ detail: el }) => {
      if (drag) return;
      const box = el.getBoundingClientRect(), cx = box.left + box.width / 2, top = box.top + window.scrollY;
      const p = findPlatforms(20).find((p) => p.left < cx && p.right > cx && Math.abs(p.top - top) < 14);
      if (!p) return;
      stop();
      jumpTo(p, cx, rest);
    };

    const onDown = (e) => {
      api.current.dragged = false;
      if (still || (e.pointerType === "mouse" && e.button !== 0)) return;
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false };
      body.setPointerCapture(e.pointerId); // from the first press, or a fast flick outruns the goat before it is held
    };
    const onMove = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved) {
        if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 6) return; // a small wobble is still a click
        drag.moved = true;
        stop();
        flying = true; // nothing else moves the goat while it is held
        plat = null;
        draw("jump");
        root.classList.add("is-held");
      }
      if (Math.abs(e.pageX - x) > 1) dir = Math.sign(e.pageX - x);
      x = Math.min(Math.max(e.pageX, gw / 2), window.innerWidth - gw / 2);
      y = e.pageY + gh * 0.45; // held by the back: the pointer sits on its body
      place();
    };
    const onUp = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const moved = drag.moved;
      drag = null;
      if (!moved) return;
      api.current.dragged = true; // swallow the click that follows the release
      root.classList.remove("is-held");
      flying = false;
      drop();
    };
    body.addEventListener("pointerdown", onDown);
    body.addEventListener("pointermove", onMove);
    body.addEventListener("pointerup", onUp);
    body.addEventListener("pointercancel", onUp);

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const atEnd = max > 0 && window.scrollY / max > 0.985;
      if (!atEnd) arrived = false;
      // left the 20%–80% band mid-scroll: jump back towards the middle right away, scrolling down or up
      if (!zoneRaf) {
        zoneRaf = requestAnimationFrame(() => {
          zoneRaf = 0;
          if (flying || drag || atEnd || !misplaced()) return;
          stop();
          leapIn();
        });
      }
      clearTimeout(idle);
      // wait for the scroll to settle, then come back into view (or go meet the buddy at the end)
      const settleScroll = () => {
        if (drag) return;
        if (flying) return void (idle = setTimeout(settleScroll, 120)); // mid-jump: look again once it has landed
        if (atEnd && !arrived) {
          const footer = findPlatforms(gw * 0.8).find((p) => p.footer);
          if (footer) {
            arrived = true;
            stop();
            return jumpTo(footer, footer.right - gw * 0.6);
          }
        }
        if (misplaced()) {
          stop();
          leapIn();
        }
      };
      idle = setTimeout(settleScroll, 180);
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
      window.addEventListener("goat:go", onGo);
    }
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      stop();
      clearTimeout(idle);
      cancelAnimationFrame(zoneRaf);
      body.removeEventListener("pointerdown", onDown);
      body.removeEventListener("pointermove", onMove);
      body.removeEventListener("pointerup", onUp);
      body.removeEventListener("pointercancel", onUp);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("goat:go", onGo);
      window.removeEventListener("resize", onResize);
    };
  }, [frames]);

  const baaTimer = useRef(0);
  const onClick = () => {
    if (api.current?.dragged) {
      api.current.dragged = false;
      return;
    }
    api.current?.hop();
    setBaa(true);
    clearTimeout(baaTimer.current);
    baaTimer.current = setTimeout(() => setBaa(false), 1400);
  };
  useEffect(() => () => clearTimeout(baaTimer.current), []);

  return (
    <div ref={rootRef} className="goat">
      <span ref={hopRef} className="goat__hop">
        <span className={`goat__baa ${baa ? "is-on" : ""}`.trim()} aria-live="polite">
          {baa ? "Baa!" : ""}
        </span>
        <button
          ref={bodyRef}
          type="button"
          className="goat__body"
          onClick={onClick}
          aria-label="Goat (Year of the Goat): click to say baa, drag to move it"
        >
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
