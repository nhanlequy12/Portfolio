import { Reveal, SectionHeader } from "./ui";
import SkillMap from "./SkillMap";
import { SKILLS } from "../data";

export default function Skills() {
  return (
    <section id="skills" className="section">
      <div className="container">
        <SectionHeader
          title={
            <>
              Tools I <em>reach for.</em>
            </>
          }
        />
        <div className="skills">
          <SkillMap />
          <div className="skills__list">
            {SKILLS.map((g, i) => (
              <Reveal key={g.group} className="skill" delay={i * 60}>
                <h3 className="skill__group">{g.group}</h3>
                <ul className="skill__items">
                  {g.items.map((it, j) => (
                    <li key={it} style={{ "--i": j }}>{it}</li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
