import { useEffect, useRef, useState } from "react";
import { buildGrid, renderGrid, FRAMES, W, HEART, HEART_W } from "./beadSprite";

/*
 * Bead-style portrait of Nhân (Codex redrew the profile photo, then it was cut into beads) in the bottom-right corner. It rises in when the page loads,
 * looks up or down while the page scrolls and comments on the section in view once scrolling stops.
 * Hover / focus / tap opens a speech bubble with shortcuts; click cycles poses; × tucks it away (remembered).
 */
const SECTION_LINES = {
  hero: "Hi, I'm Nhân! Scroll down to see what I've built.",
  about: "I studied CS at UIT and now build AI at LetranLaw.",
  experience: "From UIT to Bosch to LetranLaw: that's my journey so far.",
  projects: "Tap “View details” on a card to see how it was built.",
  products: "I made these on my own. Open one and try it!",
  skills: "These are the tools I reach for every day.",
  contact: "Click my email to copy it. I'd love to hear from you!",
};
const SECTIONS = Object.keys(SECTION_LINES);
const CLICK_POSES = [
  ["wink", "Thanks for stopping by!"],
  ["happy", "I like turning research papers into products."],
  ["heart", "Hope you enjoy the portfolio ♥"],
];
const LOOPS = {
  idle: ["idle", "idle", "idle", "blink", "idle", "idle", "idle", "idle", "blink", "idle"],
  wink: ["wink", "wink", "idle"],
  happy: ["happy"],
  heart: ["heart0", "heart1"],
  down: ["down"],
  up: ["up"],
};
const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const readTucked = () => {
  try {
    return localStorage.getItem("buddy-tucked") === "1";
  } catch {
    return false;
  }
};
const saveTucked = (v) => {
  try {
    localStorage.setItem("buddy-tucked", v ? "1" : "0");
  } catch {
    // storage blocked: the choice lasts for this visit only
  }
};

// sprite frames are drawn once, on first render; a bead is 2 css px (the 64-bead sprite is 128 px wide),
// or 1 on phones, where the full size covers the headline
function buildFrames() {
  const dpr = window.devicePixelRatio || 1;
  const bead = window.innerWidth <= 600 ? 1 : 2;
  const f = Math.max(bead, Math.round(bead * dpr));
  const out = {};
  for (const name of FRAMES) out[name] = renderGrid(buildGrid(name), W, f);
  return { out, cssW: out.idle.width / dpr, cssH: out.idle.height / dpr, heart: renderGrid(HEART, HEART_W, f).toDataURL() };
}

export default function Buddy() {
  const [frames] = useState(buildFrames);
  const canvasRef = useRef(null);
  const rootRef = useRef(null);
  const [shown, setShown] = useState(false);
  const [moving, setMoving] = useState(false);
  const [dir, setDir] = useState("down");
  const [open, setOpen] = useState(false);
  const [tucked, setTucked] = useState(readTucked);
  const [clickIdx, setClickIdx] = useState(-1);
  const [line, setLine] = useState("");
  const [announce, setAnnounce] = useState(false);
  const [burst, setBurst] = useState(0);
  const lineTimer = useRef(0);

  const say = (text, ms = 3400) => {
    setLine(text);
    setAnnounce(true);
    clearTimeout(lineTimer.current);
    lineTimer.current = setTimeout(() => setAnnounce(false), ms);
  };

  // rise in on load; while scrolling the eyes follow the direction, once it settles comment on a new section
  useEffect(() => {
    let lastY = window.scrollY, frame = 0, settle = 0, lastSection = "";
    const enter = setTimeout(() => setShown(true), 250);
    const sectionInView = () => {
      let id = "";
      for (const s of SECTIONS) {
        const el = document.getElementById(s);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.55) id = s;
      }
      return id;
    };
    const update = (moving) => {
      frame = 0;
      const y = window.scrollY;
      if (y !== lastY) setDir(y > lastY ? "down" : "up");
      lastY = y;
      // stand on the footer instead of covering its links
      const footer = document.querySelector(".footer");
      if (rootRef.current && footer) {
        rootRef.current.style.bottom = `${Math.max(0, window.innerHeight - footer.getBoundingClientRect().top)}px`;
      }
      if (moving) setOpen(false); // an open bubble would sit over the text being scrolled to
      setMoving(moving && !reduceMotion());
      if (!moving) {
        const s = sectionInView();
        if (s && s !== lastSection) {
          lastSection = s;
          say(SECTION_LINES[s]);
        }
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(() => update(true));
      clearTimeout(settle);
      settle = setTimeout(() => update(false), 380);
    };
    // the goat (Goat.jsx) reached the corner: introduce it, after the section line that the scroll settle may say
    let goatTimer = 0;
    const onGoat = () => {
      clearTimeout(goatTimer);
      goatTimer = setTimeout(() => say("Meet my goat! I was born in the Year of the Goat."), 700);
    };
    window.addEventListener("goat:arrive", onGoat);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    update(false);
    return () => {
      window.removeEventListener("goat:arrive", onGoat);
      clearTimeout(goatTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      clearTimeout(enter);
      clearTimeout(lineTimer.current);
    };
  }, []);

  // close the bubble on outside tap or Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => !rootRef.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pose =
    moving ? dir
    : clickIdx >= 0 && (open || announce) ? CLICK_POSES[clickIdx][0]
    : open || announce ? "wink"
    : "idle";

  // frame loop: stepped like a sprite sheet, paused while hidden; reduced motion shows the first frame only
  useEffect(() => {
    const cv = canvasRef.current;
    if (!frames || !cv) return;
    const g = cv.getContext("2d");
    const seq = LOOPS[pose];
    let i = 0, t = 0;
    const draw = () => {
      const img = frames.out[seq[i % seq.length]];
      g.clearRect(0, 0, cv.width, cv.height);
      g.drawImage(img, 0, 0);
    };
    const step = () => {
      if (!document.hidden) {
        draw();
        i++;
      }
      const name = seq[i % seq.length];
      t = setTimeout(step, name === "blink" ? 160 : pose === "idle" ? 420 : 280);
    };
    draw();
    if (seq.length > 1 && !reduceMotion() && shown) t = setTimeout(step, 280);
    return () => clearTimeout(t);
  }, [frames, pose, shown]);

  const onActorClick = () => {
    const next = (clickIdx + 1) % CLICK_POSES.length;
    setClickIdx(next);
    setOpen(true);
    say(CLICK_POSES[next][1]);
    setBurst((b) => b + 1);
  };
  const tuck = () => {
    setTucked(true);
    setOpen(false);
    saveTucked(true);
  };
  const restore = () => {
    setTucked(false);
    saveTucked(false);
    setClickIdx(0);
    setOpen(true);
    say(CLICK_POSES[0][1]);
  };

  if (!frames) return null;
  const state = !shown ? "hidden" : tucked ? "tucked" : open ? "open" : "peek";
  const showBubble = state === "open" || (state === "peek" && announce);
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  return (
    <div
      ref={rootRef}
      className="buddy"
      data-state={state}
      data-pose={pose}
      onMouseEnter={() => finePointer && state === "peek" && setOpen(true)}
      onMouseLeave={() => finePointer && setOpen(false)}
    >
      <div className={`buddy__bubble ${showBubble ? "is-on" : ""}`.trim()} aria-hidden={!showBubble} inert={!showBubble}>
        <p>{line || SECTION_LINES.about}</p>
        {state === "open" && (
          <div className="buddy__actions">
            <a href="#hero" onClick={() => setOpen(false)}>Back to top</a>
            <a href="#contact" onClick={() => setOpen(false)}>Say hi</a>
          </div>
        )}
        <button type="button" className="buddy__tuck" aria-label="Hide the buddy" onClick={tuck}>×</button>
      </div>

      <button
        type="button"
        className="buddy__actor"
        aria-label="Bead buddy: click to say hi"
        tabIndex={state === "hidden" || state === "tucked" ? -1 : 0}
        onClick={onActorClick}
        onFocus={() => state === "peek" && setOpen(true)}
      >
        <span className="buddy__bob">
          <canvas
            ref={canvasRef}
            width={frames.out.idle.width}
            height={frames.out.idle.height}
            style={{ width: frames.cssW, height: frames.cssH }}
          />
        </span>
        {burst > 0 &&
          [0, 1, 2].map((k) => (
            <img key={`${burst}-${k}`} className="buddy__spark" src={frames.heart} alt="" style={{ "--k": k }} />
          ))}
      </button>

      <button
        type="button"
        className="buddy__restore"
        aria-label="Show the buddy again"
        tabIndex={state === "tucked" ? 0 : -1}
        onClick={restore}
      >
        <img src={frames.heart} alt="" />
      </button>
    </div>
  );
}
