import { useEffect, useState } from "react";

// Keep report content readable even when animations or the observer are unavailable.
export function useSectionMotion() {
  useEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          target.classList.add("entered");
          observer.unobserve(target);
        }
      },
      { threshold: 0.1 },
    );
    document
      .querySelectorAll(".section h2, .bars, .strip, .decision ol")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

// Align places from the right. Only the current number is real text in the DOM.
export function Digits({
  value,
  instant = false,
}: {
  value: number;
  instant?: boolean;
}) {
  const next = String(value);
  const [pair, setPair] = useState({ from: next, to: next });
  if (pair.to !== next) setPair({ from: instant ? next : pair.to, to: next });
  const size = Math.max(pair.from.length, next.length);
  if (pair.from === next || instant) return <b>{next}</b>;
  return (
    <b key={next}>
      <span className="rollingNumber">
        <span className="currentNumber">{next}</span>
        <span className="reels" aria-hidden="true">
          {Array.from({ length: size }, (_, i) => {
            const place = size - i;
            const digit = next.at(-place);
            const was = pair.from.at(-place);
            const changing = digit !== was;
            return (
              <span
                key={place}
                className={
                  "digit" +
                  (changing ? " rolling" : "") +
                  (!digit ? " lost" : !was ? " added" : "")
                }
              >
                {changing && was && (
                  <span
                    className="outgoing"
                    aria-hidden="true"
                    data-was={was}
                  />
                )}
                <span className="current" data-digit={digit} />
              </span>
            );
          })}
        </span>
      </span>
    </b>
  );
}
