import { useState } from "react";
import { StarIcon } from "./ui";

/*
 * "Rate" button that floats over the page and rests above the footer; it opens a 1–5 star panel.
 * The site has no backend, so each star value is one public counter on abacus.jasoncameron.dev.
 * shortcut: anonymous counters, one vote per browser, so anyone can inflate them, and a value nobody picks for
 * 24 weeks resets to 0; move to a real database if that matters.
 */
const API = "https://abacus.jasoncameron.dev";
const SPACE = import.meta.env.DEV ? "site-rating-7d41c9e2-dev" : "site-rating-7d41c9e2";
const STARS = [1, 2, 3, 4, 5];
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

async function counter(action, n) {
  const res = await fetch(`${API}/${action}/${SPACE}/star-${n}`, { signal: AbortSignal.timeout(8000) });
  if (res.status === 404 && action === "get") return 0; // nobody has picked this value yet
  if (!res.ok) throw new Error(`rating counter: ${res.status}`);
  return (await res.json()).value;
}

function savedVote() {
  try {
    return Number(localStorage.getItem("rating")) || 0;
  } catch {
    return 0;
  }
}

export default function Rating() {
  const [mine, setMine] = useState(savedVote);
  const [counts, setCounts] = useState(null); // votes per star value, null until loaded
  const [status, setStatus] = useState("idle"); // idle | sending | error

  const load = async (e) => {
    if (e.newState !== "open") return;
    try {
      setCounts(await Promise.all(STARS.map((n) => counter("get", n))));
    } catch {
      setCounts(null); // offline or blocked: voting is still offered, just without the average
    }
  };

  const vote = async (n) => {
    if (mine || status === "sending") return;
    setStatus("sending");
    try {
      const value = await counter("hit", n);
      setMine(n);
      setStatus("idle");
      setCounts((c) => c?.map((old, i) => (i === n - 1 ? value : old)) ?? null);
    } catch {
      setStatus("error");
      return;
    }
    try {
      localStorage.setItem("rating", n);
    } catch {
      // storage blocked (private mode): the vote is remembered for this visit only
    }
  };

  const total = counts?.reduce((a, b) => a + b, 0);
  const average = total ? counts.reduce((sum, c, i) => sum + c * (i + 1), 0) / total : 0;

  return (
    <div className="rating">
      <button type="button" className="rating__open" popoverTarget="rating-panel">
        <StarIcon /> {mine ? `You rated ${mine}/5` : "Rate this site"}
      </button>

      <div id="rating-panel" popover="auto" className="rating__panel" role="dialog" aria-labelledby="rating-title" onToggle={load}>
        <p id="rating-title" className="rating__title">{mine ? "Thanks for rating!" : "How do you like it?"}</p>
        <div className={`rating__stars ${mine ? "is-done" : ""}`.trim()} role="group" aria-label="Your rating">
          {STARS.map((n) => (
            <button
              key={n}
              type="button"
              className={`rating__star ${n <= mine ? "is-on" : ""}`.trim()}
              aria-label={plural(n, "star")}
              aria-pressed={n === mine}
              aria-disabled={Boolean(mine) || status === "sending"}
              onClick={() => vote(n)}
            >
              <StarIcon />
            </button>
          ))}
        </div>
        <p className="rating__note" role="status">
          {status === "error"
            ? "That didn't save. Please try again."
            : status === "sending"
              ? "Saving…"
              : total
                ? `${average.toFixed(1)} out of 5 from ${plural(total, "rating")}`
                : total === 0
                  ? "Be the first to rate it."
                  : "One tap is all it takes."}
        </p>
      </div>
    </div>
  );
}
