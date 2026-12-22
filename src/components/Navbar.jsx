import { useEffect, useRef, useState } from "react";
import { SunIcon, MoonIcon } from "./ui";

const LINKS = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "products", label: "Products" },
  { id: "skills", label: "Skills" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("hero");
  const [open, setOpen] = useState(false);
  // index.html sets data-theme before first paint (saved choice, else the OS setting)
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === "dark");
  const progressRef = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#131211" : "#FAF8F3");
  }, [dark]);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // storage blocked (private mode): the choice just lasts for this visit
    }
  };

  // Scroll progress and the scrolled flag: one rAF per frame, progress written straight to the DOM.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      }
      setScrolled(y > 24);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Active section: observed, not measured on every scroll event.
  useEffect(() => {
    const ids = ["hero", ...LINKS.map((l) => l.id), "contact"];
    const sections = ids.map((id) => document.getElementById(id)).filter(Boolean);
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <nav className={`nav ${scrolled || open ? "nav--scrolled" : ""}`} aria-label="Primary">
      <div className="nav__progress" ref={progressRef} />
      <div className="container nav__inner">
        <a href="#hero" className="nav__logo" aria-label="Le Quy Nhan, back to top" onClick={close}>
          nhan<i>.</i>
        </a>

        <button
          type="button"
          className="nav__theme"
          aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
          onClick={toggleTheme}
        >
          <SunIcon className="nav__theme-sun" />
          <MoonIcon className="nav__theme-moon" />
        </button>

        <button
          type="button"
          className={`nav__burger ${open ? "nav__burger--open" : ""}`}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="primary-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span /><span /><span />
        </button>

        <div id="primary-menu" className={`nav__links ${open ? "nav__links--open" : ""}`}>
          {LINKS.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              className={`nav__link ${active === id ? "nav__link--active" : ""}`}
              aria-current={active === id ? "true" : undefined}
              onClick={close}
            >
              {label}
            </a>
          ))}
          <a href="#contact" className="btn btn--ink nav__cta" onClick={close}>
            Get in touch
          </a>
        </div>
      </div>
    </nav>
  );
}
