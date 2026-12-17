import { useId, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { minimum } from "./model.ts";

const tones = {
  pine: ["#277b60", "#146149", "#0a4336"],
  sage: ["#abcebd", "#95c1ae", "#5d967f"],
  mist: ["#e0efe8", "#c7e1d6", "#9abfae"],
  mint: ["#79b99a", "#56a07e", "#34745c"],
  ice: ["#edf9f2", "#d3ede2", "#b1d6c7"],
  ghost: ["#dff4e9", "#d1ecdf", "#b6ddce"],
  missing: ["#ef8c55", "#dc6b3f", "#fc8a52"],
  spare: ["#b2f6d4", "#84dcb8", "#65bd9b"],
};
type Tone = keyof typeof tones;
const heroTones: Tone[] = [
  "pine",
  "mist",
  "sage",
  "pine",
  "sage",
  "pine",
  "mist",
  "sage",
  "pine",
  "sage",
  "ghost",
  "ghost",
];
const offset = (col: number, row: number) => [
  120 * col - 82 * row,
  20 * col + 111 * row,
];
const top = "M0 0 80 14 42 50 -38 36Z";
const front = "M-38 36 42 50 42 122 -38 108Z";
const side = "M42 50 80 14 80 86 42 122Z";

function Cube({ tone }: { tone: Tone }) {
  const transparent = tone === "ghost" || tone === "missing";
  return (
    <g
      className="block"
      stroke={tone === "missing" ? "#ffa26b" : "#0a3029"}
      strokeWidth="1.55"
      strokeLinejoin="round"
    >
      {!transparent && (
        <path
          d="M-38 108 60 125 101 89 19 75Z"
          fill="#062c25"
          opacity=".19"
          stroke="none"
        />
      )}
      <g fillOpacity={transparent ? (tone === "missing" ? 0.09 : 0.49) : 1}>
        {[top, front, side].map((d, i) => (
          <path key={d} d={d} fill={tones[tone][i]} />
        ))}
      </g>
      {transparent && (
        <path
          d="M0 0V72L-38 108M0 72 80 86"
          strokeDasharray="5 5"
          opacity=".65"
          fill="none"
        />
      )}
    </g>
  );
}

// Fill two rows of four first, then extend them on the right. Keep all slots
// mounted so a departing person can fade out, even when the input reverses.
const shiftOrder = [0, 1, 2, 3, 8, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14];
function framing(count: number) {
  if (count <= 8) return "82 0 670 378";
  if (count <= 10) return "82 0 790 398";
  return "0 0 872 509";
}

export function Team({ count }: { count?: number }) {
  const hero = count === undefined;
  const columns = hero ? 4 : 5;
  const rows = 3;
  const layer = useRef<SVGGElement>(null);
  const previous = useRef<number | undefined>(undefined);
  const clip = useId();
  const [hint, setHint] = useState("");
  const width = (columns - 1) * 120 + (rows - 1) * 82 + 228;
  const height = (rows - 1) * 111 + (columns - 1) * 20 + 207;
  const cells = Array.from({ length: columns * rows }, (_, i) => {
    const col = i % columns,
      row = Math.floor(i / columns);
    const [x, y] = offset(col, row);
    const slot = hero ? i : shiftOrder[i];
    const tone: Tone = hero
      ? heroTones[i]
      : slot >= minimum
        ? "spare"
        : (row + col) % 2
          ? "ice"
          : "mint";
    return { slot, x: x + 95 + 82 * (rows - 1), y: y + 42, tone };
  });
  useLayoutEffect(() => {
    const group = layer.current!;
    const svg = group.ownerSVGElement!;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (count === undefined) {
      if (reduced) return;
      const tween = gsap.from(group.querySelectorAll(".person"), {
        opacity: 0,
        y: -25,
        duration: 0.4,
        stagger: 0.035,
        ease: "power2.out",
      });
      return () => {
        tween.revert();
      };
    }

    const last = previous.current;
    previous.current = count;
    const motion = {
      duration: reduced || last === undefined ? 0 : 0.25,
      overwrite: true,
      ease: "power2.out",
    };
    if (last === undefined || framing(last) !== framing(count)) {
      gsap.to(svg, { ...motion, attr: { viewBox: framing(count) } });
    }
    shiftOrder.forEach((slot, i) => {
      const filled = slot < count;
      const wasFilled = last !== undefined && slot < last;
      if (last !== undefined && filled === wasFilled) return;
      const cell = group.children[i];
      gsap.to(cell.firstElementChild, {
        ...motion,
        opacity: filled ? 1 : 0,
        y: filled ? 0 : -14,
      });
      if (slot < minimum)
        gsap.to(cell.lastElementChild, { ...motion, opacity: filled ? 0 : 1 });
    });
  }, [count]);
  useLayoutEffect(() => {
    const svg = layer.current!.ownerSVGElement!;
    return () => {
      gsap.killTweensOf([svg, ...svg.querySelectorAll(".person, .vacancy")]);
      previous.current = undefined;
    };
  }, []);
  return (
    <div className={hero ? "scene target" : "scene shift"}>
      <svg
        viewBox={hero ? `0 0 ${width} ${height}` : framing(minimum)}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clip}>
            <rect width={width} height={height} />
          </clipPath>
        </defs>
        <g
          clipPath={`url(#${clip})`}
          stroke="currentColor"
          fill="none"
          strokeWidth="1"
          strokeDasharray="5 5"
          opacity=".64"
        >
          {cells.map(({ x, y }, i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <path d="M0 -40V0M-38 -3V36M80 -28V14" />
              {i % columns === 0 && (
                <path
                  d={`M-110 54L${width} ${72 + width / 6}M-110 96L${width} ${114 + width / 6}`}
                />
              )}
              {i < columns && (
                <path
                  d={`M80 -36L${-rows * 82} ${72 + rows * 111}M160 -22L${80 - rows * 82} ${86 + rows * 111}`}
                />
              )}
            </g>
          ))}
        </g>
        <circle cx={hero ? width - 53 : 699} cy={80} r="5" fill="#ed6a36" />
        <g ref={layer}>
          {cells.map(({ x, y, tone, slot }, i) => (
            <g
              transform={`translate(${x} ${y})`}
              key={i}
              className={
                hero || slot < Math.max(count, minimum) ? "unit" : undefined
              }
              onPointerEnter={
                hero
                  ? () =>
                      setHint(
                        i < 10
                          ? "Основной состав · 10 менеджеров"
                          : "Резерв · 2 менеджера (+20%)",
                      )
                  : undefined
              }
              onPointerLeave={hero ? () => setHint("") : undefined}
            >
              <g className="person">
                <Cube tone={tone} />
              </g>
              {!hero && slot < minimum && (
                <g className="vacancy">
                  <Cube tone="missing" />
                </g>
              )}
            </g>
          ))}
        </g>
      </svg>
      {hero && hint && (
        <span className="tip" aria-hidden="true">
          {hint}
        </span>
      )}
    </div>
  );
}
