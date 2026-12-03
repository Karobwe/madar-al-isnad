import { useEffect, useRef, useState } from "react";
import { linkHorizontal } from "d3-shape";
import gsap from "gsap";
import { Minus, Plus, Scan, Orbit } from "lucide-react";
import { person, reportCount, type Entry, type Lang } from "./model";
import { ParticleField } from "./ParticleField";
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
  const countLabel = (n: number) =>
    t(
      `عدد الأحاديث: ${n.toLocaleString("ar")}`,
      `${n} récit${n > 1 ? "s" : ""}`,
      `${n} report${n > 1 ? "s" : ""}`,
    );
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
        </defs>
        <ParticleField
          identity={entry.id + "/" + (other?.id || "")}
          mirror={l === "ar"}
        />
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
              sel = id === hot,
              count = reportCount(id),
              size = Math.min(28, 8 * Math.sqrt(count));
            return (
              <g
                className="star-node"
                key={id}
                role="button"
                aria-label={person(id).name[l] + " · " + countLabel(count)}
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
                <circle r={Math.max(28, size + 9)} fill="transparent" />
                <circle r={size * (sel ? 4 : 2.8)} fill="url(#halo)" />
                {Array.from({ length: 28 }, (_, i) => {
                  const angle = (i * Math.PI) / 14;
                  const radius = size + (sel ? 10 : 6) + Math.sin(i * 3) * 2;
                  return (
                    <circle
                      key={i}
                      cx={Math.cos(angle) * radius}
                      cy={Math.sin(angle) * radius}
                      r={i % 3 === 0 ? 1.2 : 0.7}
                      fill="#f3cb8b"
                      opacity={0.45 + (i % 4) * 0.12}
                    />
                  );
                })}
                <circle r={size} fill="#272b32" stroke="#bd9b67" />
                {sel && (
                  <circle
                    r={size + 9}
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
                {sel && (
                  <text
                    pointerEvents="none"
                    x={x < 140 ? 12 : x > 860 ? -12 : 0}
                    y={size + 32}
                    textAnchor={
                      x < 140
                        ? l === "ar"
                          ? "end"
                          : "start"
                        : x > 860
                          ? l === "ar"
                            ? "start"
                            : "end"
                          : "middle"
                    }
                    fill={sel ? "#ffda96" : "#e6e1d6"}
                  >
                    {person(id).name[l]} · {countLabel(count)}
                  </text>
                )}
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
          : t(
              "حجم النقطة يعكس عدد الأحاديث في الموسوعة",
              "Taille des points · récits distincts du corpus",
              "Node size · distinct reports in this corpus",
            )}
      </div>
    </div>
  );
}
