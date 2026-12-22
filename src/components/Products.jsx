import { useState } from "react";
import { Reveal, SectionHeader, ArrowIcon, ChevronIcon, GithubIcon, PlayIcon, PauseIcon } from "./ui";
import { CHANNELS } from "./tvParts";
import Tv3d from "./Tv3d";

function Programme({ p, active }) {
  return (
    <article className={`programme ${active ? "is-on" : ""}`.trim()} inert={!active}>
      <h3 className="product__title">{p.title}</h3>
      <p className="product__summary">{p.summary}</p>
      <ul className="product__facts">
        {p.facts.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      <p className="product__stack">{p.stack}</p>
      <div className="product__links">
        {p.action && (
          <a href={p.action.href} target="_blank" rel="noreferrer" className="pcard__link product__open" aria-label={`${p.action.label}: ${p.title}`}>
            {p.action.label} <ArrowIcon />
          </a>
        )}
        {p.repo ? (
          <a href={p.repo} target="_blank" rel="noreferrer" className="pcard__link" aria-label={`Source of ${p.title} on GitHub`}>
            <GithubIcon /> Source
          </a>
        ) : (
          <span className="pcard__note">Source is private for now.</span>
        )}
      </div>
    </article>
  );
}

export default function Products() {
  const [channel, setChannel] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const n = CHANNELS.length;
  const next = () => setChannel((c) => (c + 1) % n);
  const prev = () => setChannel((c) => (c + n - 1) % n);
  const toggle = () => setPlaying((p) => !p);

  return (
    <section id="products" className="section">
      <div className="container">
        <SectionHeader
          title={
            <>
              And a few <em>of my own.</em>
            </>
          }
          sub="Two study apps, a cat game, an office for AI agents and a comic translator. Personal projects I design, build and ship; their interfaces are in Vietnamese."
        />
        <div className="tvset">
          <Reveal className="tvset__stage">
            <Tv3d channel={channel} playing={playing} onNext={next} onToggle={toggle} />
          </Reveal>
          <Reveal className="tvset__keys" delay={120}>
            <button type="button" onClick={prev} aria-label="Previous channel"><ChevronIcon className="is-back" /></button>
            <span aria-hidden="true">CH {channel + 1}</span>
            <button type="button" onClick={next} aria-label="Next channel"><ChevronIcon /></button>
            <button type="button" onClick={toggle} aria-label={playing ? "Pause the clip" : "Play the clip"}>{playing ? <PauseIcon /> : <PlayIcon />}</button>
          </Reveal>
          <Reveal className="tvset__guide" from="right" delay={150}>
            <div className="programmes" aria-live="polite">
              {CHANNELS.map((p, i) => (
                <Programme key={p.id} p={p} active={i === channel} />
              ))}
            </div>
            <ol className="tvset__list" aria-label="Channels">
              {CHANNELS.map((p, i) => (
                <li key={p.id}>
                  <button type="button" aria-pressed={i === channel} onClick={() => setChannel(i)}>
                    <span>{i + 1}</span> {p.title}
                  </button>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
