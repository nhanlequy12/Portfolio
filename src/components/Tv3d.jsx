import { useEffect, useEffectEvent, useRef, useState } from "react";
import { CHANNELS, useClip } from "./tvParts";

const FONTS = ["600 78px 'DM Sans'", "italic 500 104px Fraunces", "700 58px 'JetBrains Mono'"];

/* The 3D television. Its engine (three.js, ~156 KB) is fetched when the set is about a screen away. */
export default function Tv3d({ channel, playing, onNext, onToggle }) {
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const tv = useRef(null);
  const [plain, setPlain] = useState(false); // no WebGL, or the engine did not load: just show the clip
  const now = CHANNELS[channel];
  useClip(videoRef, now.clipSrc, playing);

  const next = useEffectEvent(() => onNext());
  const toggle = useEffectEvent(() => onToggle());
  const start = useEffectEvent((startTv) => startTv(canvasRef.current, videoRef.current, {
    channel, playing,
    still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    onNext: () => next(),
    onToggle: () => toggle(),
  }));

  useEffect(() => {
    let gone = false;
    const load = async () => {
      try {
        // the dial and the name plate are painted once, so their fonts have to be here first
        const fonts = Promise.allSettled(FONTS.map((f) => document.fonts.load(f, "Nhân 1")));
        const [{ startTv }] = await Promise.all([import("./tv3dEngine"), fonts]);
        if (!gone) tv.current = start(startTv);
      } catch {
        if (!gone) setPlain(true);
      }
    };
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      load();
    }, { rootMargin: "900px 0px" });
    near.observe(canvasRef.current);
    return () => {
      gone = true;
      near.disconnect();
      tv.current?.destroy();
      tv.current = null;
    };
  }, []);
  useEffect(() => tv.current?.setChannel(channel), [channel]);
  useEffect(() => tv.current?.setPlaying(playing), [playing]);

  return (
    <div className={`tv3d ${plain ? "is-plain" : ""}`.trim()}>
      <video ref={videoRef} src={now.clipSrc} poster={now.poster} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
      <canvas ref={canvasRef} role="img" aria-label={`A vintage television showing: ${now.clip}`} />
    </div>
  );
}
