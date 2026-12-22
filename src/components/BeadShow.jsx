import { useEffect, useRef, useState } from "react";
import { PlayIcon } from "./ui";
import { playBeadShow } from "./beadEngine";

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Wraps the hero picture. Plays once after the page settles, then again on a click on the picture or the button. */
export default function BeadShow({ children }) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const showRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [available, setAvailable] = useState(() => !reduceMotion());

  const play = (from) => {
    showRef.current = playBeadShow({
      canvas: canvasRef.current,
      visual: stageRef.current.querySelector(".hero__visual"),
      from,
      onEnd: () => {
        showRef.current = null;
        setPlaying(false);
      },
    });
    setPlaying(!!showRef.current);
    setAvailable(!!showRef.current);
  };

  useEffect(() => {
    if (reduceMotion()) return;
    const img = stageRef.current.querySelector("img");
    // let the headline land first, and leave visitors alone who already scrolled on
    const timer = setTimeout(() => {
      if (!showRef.current && img.complete && img.naturalWidth && img.getBoundingClientRect().top > 0) play(null);
    }, 2600);
    return () => {
      clearTimeout(timer);
      showRef.current?.kill();
      showRef.current = null;
    };
  }, []);

  // one handler for the picture and the button inside it; a keyboard press has no position
  const onClick = (e) => {
    const onButton = !!e.target.closest("button");
    if (!available) return;
    if (!showRef.current) play(onButton ? null : { x: e.clientX, y: e.clientY });
    else if (onButton) showRef.current.stop();
    else showRef.current.poke(e.clientX, e.clientY);
  };

  return (
    <div ref={stageRef} className="hero__stage" data-playable={available || undefined} onClick={onClick}>
      {children}
      <canvas ref={canvasRef} className="hero__beads" aria-hidden="true" />
      {available && (
        <button type="button" className="hero__play">
          {playing ? "Back to the photo" : <><PlayIcon /> Play with beads</>}
        </button>
      )}
    </div>
  );
}
