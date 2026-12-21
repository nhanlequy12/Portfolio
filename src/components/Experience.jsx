import { Reveal, SectionHeader, Tag } from "./ui";
import { EXPERIENCE, JOURNEY } from "../data";

// milestones on one line (a vertical list on phones); dots pop and the line draws in step order
function Journey() {
  return (
    <Reveal as="ol" className="journey">
      {JOURNEY.map((step, i) => (
        <li
          key={step.title}
          className={`journey__step${step.current ? " is-now" : ""}`}
          style={{ "--i": i }}
          aria-current={step.current ? "step" : undefined}
        >
          <span className="journey__date">{step.date}</span>
          <span className="journey__dot" aria-hidden="true" />
          <strong className="journey__title">{step.title}</strong>
          <span className="journey__text">{step.text}</span>
        </li>
      ))}
    </Reveal>
  );
}

export default function Experience() {
  return (
    <section id="experience" className="section">
      <div className="container">
        <SectionHeader
          title={
            <>
              Where I've <em>worked.</em>
            </>
          }
        />
        <Journey />
        {EXPERIENCE.map((job) => (
          <Reveal as="article" className="xp" key={job.company}>
            <div className="xp__period">
              {job.period}
              {job.location && <small>{job.location}</small>}
            </div>
            <div>
              <h3 className="xp__company">{job.company}</h3>
              <p className="xp__role">{job.role}</p>
              <ul className="xp__bullets">
                {job.bullets.map((b, i) => (
                  <li key={b} style={{ "--i": i }}>{b}</li>
                ))}
              </ul>
              <div className="tags">
                {job.tags.map((t) => (
                  <Tag key={t}>{t}</Tag>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
