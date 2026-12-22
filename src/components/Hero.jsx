import { Fragment } from "react";
import BeadShow from "./BeadShow";
import { Button, ArrowIcon, GithubIcon } from "./ui";
import { PROFILE } from "../data";
import avatar from "../assets/avatar.jpg";

const BADGE_TEXT = "OPEN TO WORK · AI ENGINEER · HCMC · ";
const LINE_2 = "I build AI that ships.".split(" ");

export default function Hero() {
  const delay = (ms) => ({ animationDelay: `${ms}ms` });

  return (
    <section id="hero" className="hero">
      <div className="container hero__grid">
        <div className="hero__text">
          <h1 className="hero__title">
            <span className="rise hero__line" style={delay(120)}>
              Hi, I'm <em>{PROFILE.shortName}.</em>
            </span>
            <br />
            {/* words appear one at a time behind a blinking caret, like they are being typed */}
            {LINE_2.map((w, i) => (
              <Fragment key={w}>
                <span className="hero__word" style={{ "--i": i }}>{w}</span>{" "}
              </Fragment>
            ))}
            <span className="hero__caret" aria-hidden="true" />
          </h1>

          <p className="hero__lead rise" style={delay(640)}>
            {PROFILE.tagline}
          </p>

          <div className="hero__cta">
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

        <BeadShow>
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
                  {/* spread to exactly one lap (2π·38) so the last "·" keeps its gap before "OPEN" at the seam */}
                  <textPath href="#badge-circle" textLength={2 * Math.PI * 38} lengthAdjust="spacing">{BADGE_TEXT}</textPath>
                </text>
              </svg>
              <span className="badge__center">N.</span>
            </div>

            <span className="sticker sticker--1">Diffusion models</span>
            <span className="sticker sticker--2">RAG · LLM agents</span>
            <span className="sticker sticker--3">MLOps</span>
          </div>
        </BeadShow>
      </div>
    </section>
  );
}
