import { useEffect, useRef, useState } from "react";
import { PlayIcon } from "./ui";
import { playBeadShow } from "./beadEngine";

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Wraps the hero picture. Plays only when the visitor clicks the picture or the button. */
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

  // the show only ever starts from a visitor's click; just tidy up if the hero unmounts mid-show
  useEffect(() => () => {
    showRef.current?.kill();
    showRef.current = null;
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
