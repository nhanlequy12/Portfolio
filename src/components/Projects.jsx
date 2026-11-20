import { Fragment } from "react";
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

function Bullets({ items }) {
  return (
    <ul className="bullets">
      {items.map((b) => (
        <li key={b}>{b}</li>
      ))}
    </ul>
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
        <Bullets items={p.bullets} />
        <div className="tags">
          {p.tags.map((t) => (
            <Tag key={t} orange>{t}</Tag>
          ))}
        </div>
        <ProjectLink link={p.link} />
      </div>

      <div className="pcard__aside">
        <div className="pipeline">
          <span className="pipeline__label">Message pipeline</span>
          <div className="pipeline__flow">
            {p.pipeline.map((node, i) => (
              <Fragment key={node}>
                <span className="pipeline__node">{node}</span>
                {i < p.pipeline.length - 1 && <ChevronIcon className="pipeline__arrow" />}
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

function Card({ p, index }) {
  return (
    <Reveal as="article" className="pcard" delay={index * 100}>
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
      <Bullets items={p.bullets} />
      <div className="tags">
        {p.tags.map((t) => (
          <Tag key={t}>{t}</Tag>
        ))}
      </div>
      <ProjectLink link={p.link} />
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
