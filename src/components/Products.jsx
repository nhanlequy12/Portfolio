import { useEffect, useRef, useState } from "react";
import { Reveal, SectionHeader, ArrowIcon, GithubIcon, PlayIcon, PauseIcon } from "./ui";
import { PRODUCTS } from "../data";

const media = import.meta.glob("../assets/products/*", { eager: true, import: "default" });
const asset = (id, ext) => media[`../assets/products/${id}.${ext}`];

/* Muted loop that downloads and plays only while on screen. The button pauses it for good; reduced motion starts paused. */
function Clip({ id, label }) {
  const ref = useRef(null);
  const [wanted, setWanted] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const video = ref.current;
    if (!wanted) {
      video.pause();
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {}); // autoplay refused (battery saver): the poster stays
        else video.pause();
      },
      { threshold: 0.35 }
    );
    obs.observe(video);
    return () => obs.disconnect();
  }, [wanted]);

  return (
    <div className="product__media">
      <video ref={ref} src={asset(id, "mp4")} poster={asset(id, "webp")} width="960" height="600" muted loop playsInline preload="none" aria-label={label} />
      <button type="button" className="product__pause" aria-label={`${wanted ? "Pause" : "Play"} the clip: ${label}`} onClick={() => setWanted((w) => !w)}>
        {wanted ? <PauseIcon /> : <PlayIcon />}
      </button>
    </div>
  );
}

function Product({ p, index }) {
  return (
    <Reveal as="article" className="product" delay={(index < 2 ? index : index - 2) * 90}>
      <Clip id={p.id} label={p.clip} />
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
    </Reveal>
  );
}

export default function Products() {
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
        <div className="products">
          {PRODUCTS.map((p, i) => (
            <Product key={p.id} p={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
