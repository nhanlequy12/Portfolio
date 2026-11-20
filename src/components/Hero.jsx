import { Button, ArrowIcon, GithubIcon } from "./ui";
import { PROFILE } from "../data";
import avatar from "../assets/avatar.jpg";

const BADGE_TEXT = "OPEN TO WORK · AI ENGINEER · HCMC · ";

export default function Hero() {
  const delay = (ms) => ({ animationDelay: `${ms}ms` });

  return (
    <section id="hero" className="hero">
      <div className="container hero__grid">
        <div className="hero__text">
          <h1 className="hero__title rise" style={delay(120)}>
            Hi, I'm <em>{PROFILE.shortName}.</em>
            <br />
            I build AI that ships.
          </h1>

          <p className="hero__lead rise" style={delay(240)}>
            {PROFILE.tagline}
          </p>

          <div className="hero__cta rise" style={delay(360)}>
            <Button href="#projects" variant="primary">
              See my work <ArrowIcon />
            </Button>
            <Button href="#contact" variant="ghost">
              Get in touch
            </Button>
            <a href={PROFILE.github} target="_blank" rel="noreferrer" className="hero__social">
              <GithubIcon /> GitHub
            </a>
          </div>
        </div>

        <div className="hero__visual" aria-hidden="true">
          <div className="portrait__frame" />
          <div className="portrait">
            <img src={avatar} alt="" width="1280" height="853" fetchPriority="high" decoding="async" />
          </div>

          <div className="badge">
            <svg viewBox="0 0 100 100">
              <defs>
                <path id="badge-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
              </defs>
              <text>
                <textPath href="#badge-circle">{BADGE_TEXT}</textPath>
              </text>
            </svg>
            <span className="badge__center">N.</span>
          </div>

          <span className="sticker sticker--1">Diffusion models</span>
          <span className="sticker sticker--2">RAG · LLM agents</span>
          <span className="sticker sticker--3">MLOps</span>
        </div>
      </div>
    </section>
  );
}
