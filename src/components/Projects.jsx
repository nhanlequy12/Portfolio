import { Fragment, useState } from "react";
import { Reveal, SectionHeader, Tag, Button, ArrowIcon, GithubIcon, ChevronIcon } from "./ui";
import { PROJECTS, PROFILE } from "../data";

function ProjectLink({ link }) {
  if (!link) {
    return <p className="pcard__note">Internal project, source is private.</p>;
  }
  return (
    <a href={link} target="_blank" rel="noreferrer" className="pcard__link">
      View on GitHub <ArrowIcon />
    </a>
  );
}

/* "View details" toggle plus the collapsible bullet list. Collapsed content is inert so it is never focusable. */
function ProjectDetails({ p }) {
  const [open, setOpen] = useState(false);
  const panelId = `${p.id}-details`;

  return (
    <>
      <div className="pcard__actions">
        <button
          type="button"
          className="pcard__toggle"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Hide details" : "View details"}
          <ChevronIcon className="pcard__chev" />
        </button>
        <ProjectLink link={p.link} />
      </div>
      <div id={panelId} className={`pcard__more ${open ? "is-open" : ""}`.trim()} inert={!open}>
        <div className="pcard__more-inner">
          <ul className="bullets">
            {p.bullets.map((b, i) => (
              <li key={b} style={{ "--i": i }}>{b}</li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}

function CardTop({ kind, period }) {
  return (
    <div className="pcard__top">
      <span className="pcard__kind">{kind}</span>
      <span>{period}</span>
    </div>
  );
}

function FeaturedCard({ p }) {
  return (
    <Reveal as="article" className="pcard pcard--featured">
      <div className="pcard__main">
        <CardTop kind={`Featured · ${p.kind}`} period={p.period} />
        <h3 className="pcard__title">{p.title}</h3>
        <p className="pcard__summary">{p.summary}</p>
        <div className="tags">
          {p.tags.map((t) => (
            <Tag key={t} orange>{t}</Tag>
          ))}
        </div>
        <ProjectDetails p={p} />
      </div>

      <div className="pcard__aside">
        <div className="pipeline">
          <span className="pipeline__label">Message pipeline</span>
          <div className="pipeline__flow">
            {p.pipeline.map((node, i) => (
              <Fragment key={node}>
                <span className="pipeline__node" style={{ "--i": i * 2 }}>{node}</span>
                {i < p.pipeline.length - 1 && (
                  <span className="pipeline__arrow" style={{ "--i": i * 2 + 1 }}>
                    <ChevronIcon />
                  </span>
                )}
              </Fragment>
            ))}
          </div>
        </div>
        <div className="bigmetric">
          <span className="bigmetric__value">{p.metric.value}</span>
          <span className="bigmetric__label">{p.metric.label}</span>
        </div>
      </div>
    </Reveal>
  );
}

const DIRECTIONS = ["left", "up", "right"];

function Card({ p, index }) {
  return (
    <Reveal as="article" className="pcard" from={DIRECTIONS[index % 3]} delay={index * 100}>
      <CardTop kind={p.kind} period={p.period} />
      <h3 className="pcard__title">{p.title}</h3>
      <p className="pcard__summary">{p.summary}</p>
      {p.metrics && (
        <div className="metrics">
          <dl className="metrics__grid">
            {p.metrics.map((m) => (
              <div className="metric" key={m.label}>
                <dt className="metric__label">{m.label}</dt>
                <dd className="metric__value">{m.value}</dd>
              </div>
            ))}
          </dl>
          {p.metricNote && <p className="metrics__note">{p.metricNote}</p>}
        </div>
      )}
      <div className="tags">
        {p.tags.map((t) => (
          <Tag key={t}>{t}</Tag>
        ))}
      </div>
      <ProjectDetails p={p} />
    </Reveal>
  );
}

export default function Projects() {
  const featured = PROJECTS.find((p) => p.featured);
  const rest = PROJECTS.filter((p) => !p.featured);

  return (
    <section id="projects" className="section projects theme-dark">
      <div className="container">
        <SectionHeader
          title={
            <>
              Things I've <em>built.</em>
            </>
          }
          sub="From an LLM agent running inside Microsoft Teams to a diffusion pipeline that beats its research baseline."
        />
        <div className="pgrid">
          {featured && <FeaturedCard p={featured} />}
          {rest.map((p, i) => (
            <Card key={p.id} p={p} index={i} />
          ))}
        </div>
        <div className="more">
          <Button href={PROFILE.github} variant="ghost">
            <GithubIcon /> More on GitHub
          </Button>
        </div>
      </div>
    </section>
  );
}
