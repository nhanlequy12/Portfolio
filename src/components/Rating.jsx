import { useState } from "react";
import { StarIcon } from "./ui";

/*
 * "Rate" button that floats over the page and rests above the footer; it opens a 5-star panel.
 * Running joke: only 5 stars are accepted, so the panel shows how many people gave 5 stars, never an average.
 * The site has no backend, so the votes are a public counter on abacus.jasoncameron.dev.
 * shortcut: one vote per device and network, checked in the page, so a script that calls the counter directly (or a
 * VPN) still gets through, and counters nobody touches for 24 weeks reset; move to a backend with sign-in if that matters.
 */
const API = "https://abacus.jasoncameron.dev";
const SPACE = import.meta.env.DEV ? "site-rating-7d41c9e2-dev" : "site-rating-7d41c9e2";
const VOTES = "star-5";
const JOKES = [
  "One star? My goat read that. Now he's sad.",
  "Two stars? I think your finger slipped.",
  "Three stars? So close. Keep going right!",
  "Four stars? The fifth one is right there!",
];

async function counter(action, name) {
  const res = await fetch(`${API}/${action}/${SPACE}/${name}`, { signal: AbortSignal.timeout(8000) });
  if (res.status === 404 && action === "get") return 0; // never counted yet
  if (!res.ok) throw new Error(`rating counter: ${res.status}`);
  return (await res.json()).value;
}

/* Same id in a private window or another browser on this device; only the hash is sent to the counter service. */
async function voterId() {
  const res = await fetch("https://1.1.1.1/cdn-cgi/trace", { signal: AbortSignal.timeout(8000) });
  const ip = (await res.text()).match(/^ip=(.+)$/m)?.[1];
  if (!ip) throw new Error("no network address");
  const size = [screen.width, screen.height].sort((a, b) => a - b); // same id after rotating a phone
  const device = [ip, ...size, navigator.hardwareConcurrency, navigator.platform].join("|");
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(device));
  return `voter-${Array.from(new Uint8Array(hash, 0, 16), (b) => b.toString(16).padStart(2, "0")).join("")}`;
}

let claimed = false; // this visit already holds its one vote, so a failed save can be retried

/* Adds the vote and returns the new count, or null when this device has voted before. */
async function castVote() {
  if (!claimed && (await counter("hit", await voterId())) > 1) return null;
  claimed = true;
  return counter("hit", VOTES);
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
  const [votes, setVotes] = useState(null); // people who gave 5 stars, null until loaded
  const [status, setStatus] = useState("idle"); // idle | sending | error | repeat, or the joke to show
  const done = Boolean(mine) || status === "repeat";

  const load = async (e) => {
    if (e.newState !== "open") return;
    try {
      setVotes(await counter("get", VOTES));
    } catch {
      setVotes(null); // offline or blocked: voting is still offered, just without the count
    }
  };

  const vote = async (n) => {
    if (done || status === "sending") return;
    if (n < 5) {
      setStatus(JOKES[n - 1]);
      return;
    }
    setStatus("sending");
    try {
      const value = await castVote();
      if (value === null) {
        setStatus("repeat");
        return;
      }
      setMine(n);
      setVotes(value);
      setStatus("idle");
    } catch {
      setStatus("error");
      return;
    }
    try {
      localStorage.setItem("rating", n);
    } catch {
      // storage blocked: the counter service still remembers this device
    }
  };

  const notes = {
    idle: votes ? `${votes} ${votes === 1 ? "person" : "people"} gave this site 5 stars.` : "Only 5 stars are accepted here.",
    sending: "Saving…",
    error: "That didn't save. Please try again.",
    repeat: "This device has already voted. Thank you!",
  };

  return (
    <div className="rating">
      <button type="button" className="rating__open" popoverTarget="rating-panel">
        <StarIcon /> <span className="rating__label">{mine ? `You rated ${mine}/5` : "Rate this site"}</span>
      </button>

      <div id="rating-panel" popover="auto" className="rating__panel" role="dialog" aria-labelledby="rating-title" onToggle={load}>
        <p id="rating-title" className="rating__title">{mine ? "Thanks for rating!" : "How do you like it?"}</p>
        <div className={`rating__stars ${done ? "is-done" : ""}`.trim()} role="group" aria-label="Your rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              className={`rating__star ${n <= mine ? "is-on" : ""}`.trim()}
              aria-label={`${n} star${n === 1 ? "" : "s"}`}
              aria-pressed={n === mine}
              aria-disabled={done || status === "sending"}
              onClick={() => vote(n)}
            >
              <StarIcon />
            </button>
          ))}
        </div>
        <p className="rating__note" role="status">{notes[status] ?? status}</p>
      </div>
    </div>
  );
}
