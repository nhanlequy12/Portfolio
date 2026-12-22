/* Parts of the television: its channels, the clip player and the walnut. */
import { useEffect } from "react";
import { PROJECTS, PRODUCTS } from "../data";

const media = import.meta.glob("../assets/products/*", { eager: true, import: "default" });
const asset = (id, ext) => media[`../assets/products/${id}.${ext}`];
export const CHANNELS = [...PROJECTS, ...PRODUCTS].map((p) => ({ ...p, clipSrc: asset(p.id, "mp4"), poster: asset(p.id, "webp") }));

/* Plays the <video> only while it is on screen and wanted; a new `src` starts it again. */
export function useClip(ref, src, playing) {
  useEffect(() => {
    const video = ref.current;
    if (!playing) {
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
  }, [ref, src, playing]);
}

/* A canvas of walnut veneer, grain running left to right. */
export function walnut(w, h) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const g = cv.getContext("2d"), img = g.createImageData(w, h), d = img.data;
  const hash = (x, y) => {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };
  const noise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const top = hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u, low = hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u;
    return top * (1 - v) + low * v;
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const X = x / 512, Y = y / 512;
      const warp = noise(X * 2.2, Y * 3) * 1.1 + noise(X * 6, Y * 9) * 0.18;
      const ring = 0.5 + 0.5 * Math.sin((Y * 7 + warp * 2.4) * 6.283); // growth rings
      const streak = noise(X * 5, Y * 130), pore = noise(X * 14, Y * 420);
      const t = Math.min(1, Math.max(0, 0.18 + ring * 0.38 + streak * 0.42 - (pore > 0.74 ? 0.26 : 0)));
      const i = (y * w + x) * 4;
      d[i] = 62 + t * 108;
      d[i + 1] = 32 + t * 66;
      d[i + 2] = 17 + t * 36;
      d[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return cv;
}
