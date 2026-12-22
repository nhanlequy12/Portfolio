import { useState } from "react";
import { Reveal, SectionHeader, ArrowIcon, ChevronIcon, GithubIcon, PlayIcon, PauseIcon } from "./ui";
import { CHANNELS } from "./tvParts";
import Tv3d from "./Tv3d";

const GROUPS = [
  { name: "Work and school", from: 0, list: CHANNELS.filter((c) => c.kind) },
  { name: "On my own", from: CHANNELS.filter((c) => c.kind).length, list: CHANNELS.filter((c) => !c.kind) },
];

/* What is on: one project. Its details stay shut (and unfocusable) until asked for. */
function Programme({ p, active, open, onDetails }) {
  const panelId = `${p.id}-details`;
  return (
    <article className={`layer programme ${active ? "is-on" : ""}`.trim()} inert={!active}>
      {p.kind && (
        <p className="programme__top">
          <span>{p.kind}</span> {p.period}
        </p>
      )}
      <h3 className="programme__title">{p.title}</h3>
      <p className="programme__summary">{p.summary}</p>
      {p.facts && (
        <ul className="programme__facts">
          {p.facts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      )}
      <p className="programme__stack">{p.stack ?? p.tags.join(" · ")}</p>
      <div className="programme__links">
        {p.bullets && (
          <button type="button" className="programme__toggle" aria-expanded={open} aria-controls={panelId} onClick={onDetails}>
            {open ? "Hide details" : "View details"}
            <ChevronIcon className="programme__chev" />
          </button>
        )}
        {p.action && (
          <a href={p.action.href} target="_blank" rel="noreferrer" className="programme__link programme__open" aria-label={`${p.action.label}: ${p.title}`}>
            {p.action.label} <ArrowIcon />
          </a>
        )}
        {p.repo && (
          <a href={p.repo} target="_blank" rel="noreferrer" className="programme__link" aria-label={`Source of ${p.title} on GitHub`}>
            <GithubIcon /> Source
          </a>
        )}
        {p.note && <span className="programme__note">{p.note}</span>}
      </div>
      {p.bullets && (
        <div id={panelId} className={`programme__more ${open ? "is-open" : ""}`.trim()} inert={!open}>
          <ul className="bullets">
            {p.bullets.map((b, i) => (
              <li key={b} style={{ "--i": i }}>{b}</li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}

/* Every project on one television: work and school on the first channels, my own apps on the rest. */
export default function Work() {
  const [channel, setChannel] = useState(0);
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const n = CHANNELS.length;
  const tune = (c) => {
    setChannel((c + n) % n);
    setOpen(false);
  };
  const toggle = () => setPlaying((p) => !p);

  return (
    <section id="projects" className="section work theme-dark">
      <div className="container">
        <SectionHeader
          title={
            <>
              Things I've <em>built.</em>
            </>
          }
          sub={`${n} channels: an LLM agent, a diffusion pipeline, a cat game and more. Turn the dial.`}
        />
        <div className="tvset">
          <Reveal className="tvset__stage">
            <Tv3d channel={channel} playing={playing} onNext={() => tune(channel + 1)} onToggle={toggle} />
          </Reveal>
          <Reveal className="tvset__keys" delay={120}>
            <button type="button" onClick={() => tune(channel - 1)} aria-label="Previous channel"><ChevronIcon className="is-back" /></button>
            <span aria-hidden="true">CH {channel + 1}</span>
            <button type="button" onClick={() => tune(channel + 1)} aria-label="Next channel"><ChevronIcon /></button>
            <button type="button" onClick={toggle} aria-label={playing ? "Pause the clip" : "Play the clip"}>{playing ? <PauseIcon /> : <PlayIcon />}</button>
          </Reveal>
          <Reveal className="tvset__guide" from="right" delay={150}>
            <div className="tvset__lists">
              {GROUPS.map(({ name, from, list }) => (
                <div key={name}>
                  <p className="tvset__group">{name}</p>
                  <ol className="tvset__list" start={from + 1} aria-label={name}>
                    {list.map((p, i) => (
                      <li key={p.id}>
                        <button type="button" aria-pressed={from + i === channel} onClick={() => tune(from + i)}>
                          <span>{from + i + 1}</span> {p.short ?? p.title}
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
            <div className="stack" aria-live="polite">
              {CHANNELS.map((p, i) => (
                <Programme key={p.id} p={p} active={i === channel} open={open && i === channel} onDetails={() => setOpen((o) => !o)} />
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
