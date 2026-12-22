import { useEffect, useRef, useState } from "react";
import { Reveal, Tag } from "./ui";
import { JOURNEY } from "../data";

/* Milestones on one line (swiped sideways on phones). Pick one: its story opens underneath and the goat leaps onto it. */
export default function Journey() {
  const [at, setAt] = useState(JOURNEY.length - 1);
  const first = useRef(null);

  // the line is wider than a phone and "now" is at its far end: start there
  useEffect(() => {
    const line = first.current.parentElement;
    line.scrollLeft = line.scrollWidth;
  }, []);

  const pick = (i, title) => {
    setAt(i);
    window.dispatchEvent(new CustomEvent("goat:go", { detail: title }));
  };

  return (
    <div id="experience">
      <Reveal as="ol" className="journey">
        {JOURNEY.map((step, i) => (
          <li key={step.title} ref={i ? undefined : first} className={`journey__step${step.current ? " is-now" : ""}`} style={{ "--i": i }}>
            <button
              type="button"
              className="journey__pick"
              aria-pressed={i === at}
              onClick={(e) => pick(i, e.currentTarget.querySelector(".journey__title"))}
            >
              <span className="journey__date">{step.date}</span>
              <span className="journey__dot" aria-hidden="true" />
              <strong className="journey__title">{step.title}</strong>
            </button>
          </li>
        ))}
      </Reveal>
      <Reveal className="journey__story" delay={150}>
        <div className="stack" aria-live="polite">
          {JOURNEY.map((step, i) => (
            <article key={step.title} className={`layer ${i === at ? "is-on" : ""}`.trim()} inert={i !== at}>
              <div>
                <h3 className="journey__heading">{step.heading}</h3>
                <p className="journey__role">{step.role}</p>
              </div>
              <div className="journey__more">
                {step.bullets.length > 1 ? (
                  <ul className="bullets">
                    {step.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                ) : (
                  <p>{step.bullets[0]}</p>
                )}
                <div className="tags">
                  {step.tags.map((t) => (
                    <Tag key={t}>{t}</Tag>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </Reveal>
    </div>
  );
}
