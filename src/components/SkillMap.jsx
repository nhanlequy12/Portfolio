import { useEffect, useRef, useState } from "react";
import { PlayIcon, PauseIcon } from "./ui";
import { startSkillMap } from "./skillMapEngine";

const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* The canvas is a picture of what the skill list below says in words, so assistive tech skips it. */
export default function SkillMap() {
  const canvasRef = useRef(null);
  const mapRef = useRef(null);
  const [found, setFound] = useState(null);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const map = startSkillMap(canvasRef.current, { onSelect: setFound, still });
    mapRef.current = map;
    return () => map.destroy();
  }, []);

  const toggle = () => {
    mapRef.current.setPlaying(!playing);
    setPlaying(!playing);
  };

  return (
    <div className="smap theme-dark">
      <canvas ref={canvasRef} className="smap__canvas" aria-hidden="true" />
      <p className="smap__hint">Pick a skill to see where I used it. Drag to turn the map.</p>
      {!still && (
        <button type="button" className="smap__toggle" onClick={toggle} aria-label={playing ? "Pause the skill tour" : "Play the skill tour"}>
          {playing ? <PauseIcon /> : <PlayIcon />}
        </button>
      )}
      {found && (
        <div className="smap__result" aria-hidden="true">
          <span className="smap__query" key={found.label}>{found.label}</span>
          <span className="smap__match">
            {found.links.length
              ? `${found.kind === "work" ? "built with" : "used in"} ${found.links.map((l) => l.label).join(" · ")}`
              : `part of my ${found.group} toolkit`}
          </span>
        </div>
      )}
    </div>
  );
}
