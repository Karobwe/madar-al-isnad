import { useEffect, useRef, useState } from "react";
import { linkHorizontal } from "d3-shape";
import gsap from "gsap";
import { Minus, Plus, Scan, Orbit } from "lucide-react";
import { person, type Entry, type Lang } from "./model";
const stars = Array.from({ length: 260 }, (_, i) => ({
  x: (i * 547 + 29) % 997,
  y: (i * i * 31 + i * 131) % 337,
  r: i % 9 === 0 ? 1.35 : 0.65,
}));
const traces = [
  [
    [10, 190],
    [66, 133],
    [118, 155],
    [176, 81],
    [228, 110],
  ],
  [
    [650, 9],
    [702, 62],
    [786, 39],
    [850, 76],
    [931, 36],
  ],
  [
    [16, 310],
    [83, 288],
    [147, 316],
    [196, 283],
  ],
  [
    [710, 265],
    [769, 297],
    [805, 249],
    [870, 271],
    [911, 235],
    [993, 260],
  ],
  [
    [307, 29],
    [355, 55],
    [410, 27],
    [482, 60],
    [528, 23],
  ],
];
export function SkyMap({
  entry,
  other,
  l,
  onPick,
}: {
  entry: Entry;
  other?: Entry;
  l: Lang;
  onPick: (id: string) => void;
}) {
  const ref = useRef<SVGSVGElement>(null),
    [zoom, Z] = useState(1),
    [hot, H] = useState("");
  const t = (a: string, f: string, e: string) => ({ ar: a, fr: f, en: e })[l];
  useEffect(() => {
    Z(1);
    H("");
    if (
      ref.current &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const ctx = gsap.context(
        () =>
          gsap.from(".star-node", {
            opacity: 0,
            duration: 0.45,
            stagger: 0.05,
          }),
        ref,
      );
      return () => ctx.revert();
    }
  }, [entry.id, other?.id]);
  const ids = [
    ...entry.chain,
    ...(other?.chain.filter((id) => !entry.chain.includes(id)) || []),
  ];
  const coords = new Map<string, [number, number]>();
  const lanes = (a: string[], extra: boolean) =>
    a.forEach((id, i) => {
      if (coords.has(id)) return;
      const x = 90 + (820 * i) / Math.max(1, a.length - 1);
      coords.set(id, [
        l === "ar" ? 1000 - x : x,
        extra
          ? 48 + (i % 2) * 18
          : [199, 139, 166, 108, 149, 91, 139, 90][i % 8] + (other ? 28 : 0),
      ]);
    });
  lanes(entry.chain, false);
  if (other) lanes(other.chain, true);
  const edge = linkHorizontal<
    { source: [number, number]; target: [number, number] },
    [number, number]
  >();
  const active = hot || entry.chain[Math.floor(entry.chain.length / 2)];
  return (
    <div className="sky">
      <svg
        viewBox="0 0 1000 337"
        className="chart"
        ref={ref}
        aria-label={t(
          "خريطة سلسلة الإسناد",
          "Carte de la chaîne",
          "Transmission map",
        )}
      >
        <defs>
          <radialGradient id="halo">
            <stop stopColor="#f4c776" stopOpacity=".4" />
            <stop offset="1" stopColor="#f4c776" stopOpacity="0" />
          </radialGradient>
          <pattern
            id="grid"
            width="56"
            height="56"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M56 0H0V56"
              fill="none"
              stroke="#799abb"
              strokeOpacity=".06"
            />
          </pattern>
        </defs>
        <rect width="1000" height="337" fill="url(#grid)" />
        {stars.map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill={i % 4 ? "#a1bbd3" : "#efd29c"}
            opacity={0.3 + (i % 6) * 0.1}
          />
        ))}
        {traces.map((a, i) => (
          <g key={i} stroke="#526982" opacity=".4">
            <polyline points={a.join(" ")} fill="none" strokeWidth=".7" />
            {a.map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="2" fill="#8095ab" />
            ))}
          </g>
        ))}
        <g transform={`translate(500 168) scale(${zoom}) translate(-500 -168)`}>
          {[entry, ...(other ? [other] : [])].map((a) =>
            a.chain.slice(1).map((id, i) => {
              const previous = a.chain[i],
                shared =
                  a !== entry &&
                  entry.chain.some(
                    (v, j) => v === previous && entry.chain[j + 1] === id,
                  );
              const source = coords.get(previous)!,
                target = coords.get(id)!,
                touched = hot === id || hot === previous,
                color = a === entry ? "#d7ad72" : "#83c8c0";
              const midX = (source[0] + target[0]) / 2,
                midY = (source[1] + target[1]) / 2,
                angle =
                  (Math.atan2(
                    1.5 * (target[1] - source[1]),
                    0.75 * (target[0] - source[0]),
                  ) *
                    180) /
                  Math.PI;
              return (
                <g
                  key={a.id + id}
                  opacity={hot && !touched ? 0.48 : 1}
                  transform={shared ? "translate(0 -4)" : undefined}
                >
                  <path
                    d={edge({ source, target }) || ""}
                    fill="none"
                    stroke={color}
                    strokeWidth={touched ? 2.8 : 1.55}
                    strokeDasharray={a === entry ? undefined : "6 5"}
                  />
                  <path
                    d="M-3 -2.6L2 0L-3 2.6"
                    transform={`translate(${midX} ${midY}) rotate(${angle})`}
                    stroke={color}
                    strokeWidth="1.2"
                    fill="none"
                  />
                </g>
              );
            }),
          )}
          {ids.map((id) => {
            const [x, y] = coords.get(id)!,
              sel = id === active;
            return (
              <g
                className="star-node"
                key={id}
                role="button"
                aria-label={person(id).name[l]}
                tabIndex={0}
                transform={`translate(${x} ${y})`}
                onFocus={() => H(id)}
                onBlur={() => H("")}
                onMouseEnter={() => H(id)}
                onMouseLeave={() => H("")}
                onClick={() => onPick(id)}
                onKeyDown={(e) => {
                  if (["Enter", " "].includes(e.key)) {
                    e.preventDefault();
                    onPick(id);
                  }
                }}
              >
                <circle r="30" fill="transparent" />
                <circle r={sel ? 44 : 23} fill="url(#halo)" />
                <circle r={sel ? 15 : 8} fill="#272b32" stroke="#bd9b67" />
                {sel && (
                  <circle
                    r="22"
                    fill="none"
                    stroke="#be995d"
                    strokeDasharray="2 4"
                  />
                )}
                <path
                  d={
                    sel
                      ? "M0 -12Q2 -2 12 0Q2 2 0 12Q-2 2 -12 0Q-2 -2 0 -12"
                      : "M0 -5 5 0 0 5 -5 0Z"
                  }
                  fill="#ffdd9b"
                />
                <text
                  y={sel ? 42 : 30}
                  textAnchor="middle"
                  fill={sel ? "#ffda96" : "#e6e1d6"}
                >
                  {person(id).name[l]}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
      <div className="sky-tools">
        {[
          [
            Plus,
            () => Z(Math.min(1.45, zoom + 0.15)),
            t("تكبير", "Agrandir", "Zoom in"),
          ],
          [
            Minus,
            () => Z(Math.max(0.7, zoom - 0.15)),
            t("تصغير", "Réduire", "Zoom out"),
          ],
          [Scan, () => Z(1), t("إعادة ضبط", "Recentrer", "Reset view")],
        ].map(([Icon, fn, label]: any) => (
          <button key={label} aria-label={label} title={label} onClick={fn}>
            <Icon size={16} />
          </button>
        ))}
      </div>
      <div className="legend">
        <Orbit size={15} />
        {hot &&
        entry.chain.indexOf(hot) >= 0 &&
        entry.chain.indexOf(hot) < entry.chain.length - 1
          ? person(hot).name[l] +
            " " +
            t("يروي عن", "rapporte de", "narrates from") +
            " " +
            person(entry.chain[entry.chain.indexOf(hot) + 1]).name[l]
          : t("خطّ الرواية", "Lien de transmission", "Transmission link")}
      </div>
    </div>
  );
}
