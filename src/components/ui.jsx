import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/*
 * Slides content in from `from` (up | left | right | wipe) while it is on screen.
 * Once it scrolls out it hides again (off screen, so unseen) and replays on the way back:
 * "past" = left above the viewport, so it re-enters from the top.
 */
export function Reveal({ children, className = "", delay = 0, from = "up", as: Tag = "div", style }) {
  const ref = useRef(null);
  const [state, setState] = useState("below");

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([entry]) => {
        setState(entry.isIntersecting ? "in" : entry.boundingClientRect.top < 0 ? "past" : "below");
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      data-from={from}
      className={`reveal ${state === "below" ? "" : state} ${className}`.trim()}
      style={{ ...(delay ? { "--d": `${delay}ms` } : {}), ...style }}
    >
      {children}
    </Tag>
  );
}

export function SectionHeader({ title, sub }) {
  return (
    <div className="sh">
      <Reveal as="h2" from="wipe" className="sh__title">{title}</Reveal>
      {sub && <Reveal as="p" className="sh__sub" delay={150}>{sub}</Reveal>}
    </div>
  );
}

/* Click copies the address and shows a toast; without clipboard access the mailto link opens as before. */
export function CopyEmail({ email, className }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const onClick = async (e) => {
    if (!navigator.clipboard) return;
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      window.location.href = `mailto:${email}`;
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  };

  return (
    <>
      <a href={`mailto:${email}`} className={className} onClick={onClick} title="Click to copy" aria-label={`Copy email ${email}`}>
        {email}
      </a>
      {createPortal(
        <span className={`toast ${copied ? "toast--on" : ""}`.trim()} role="status">
          {copied ? "Email copied to clipboard" : ""}
        </span>,
        document.body
      )}
    </>
  );
}

export const SunIcon = ({ className }) => (
  <svg {...stroke} className={className}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);

export const MoonIcon = ({ className }) => (
  <svg {...stroke} className={className}>
    <path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11z" />
  </svg>
);

export function Tag({ children, orange = false, style }) {
  return <span className={`tag ${orange ? "tag--orange" : ""}`.trim()} style={style}>{children}</span>;
}

export function Button({ href, variant = "primary", children, className = "", ...rest }) {
  const external = href && /^https?:/.test(href);
  return (
    <a
      href={href}
      className={`btn btn--${variant} ${className}`.trim()}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      {...rest}
    >
      {children}
    </a>
  );
}

const stroke = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

export const ArrowIcon = () => (
  <svg {...stroke}>
    <path d="M7 17 17 7" />
    <path d="M8 7h9v9" />
  </svg>
);

export const StarIcon = () => (
  <svg {...stroke}><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z" /></svg>
);

export const PlayIcon = () => (
  <svg {...stroke}><path d="M8 5v14l11-7z" /></svg>
);

export const PauseIcon = () => (
  <svg {...stroke}><path d="M9 5v14M15 5v14" /></svg>
);

export const ArrowUpIcon = () => (
  <svg {...stroke}>
    <path d="M12 19V5" />
    <path d="m5 12 7-7 7 7" />
  </svg>
);

export const ChevronIcon = ({ className }) => (
  <svg {...stroke} className={className}>
    <path d="m9 6 6 6-6 6" />
  </svg>
);

export const GithubIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2.17c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
  </svg>
);
