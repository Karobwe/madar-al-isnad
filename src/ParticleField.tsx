import { useEffect, useRef } from "react";

type Point = { x: number; y: number };
const width = 1000,
  height = 337;
const columns = 106,
  rows = 38;
const tau = Math.PI * 2;

function shape(index: number, phase: number, mirror: boolean): Point {
  const u = (index % columns) / (columns - 1);
  const v = Math.floor(index / columns) / (rows - 1);
  const wave = Math.sin(u * tau * 1.15 + phase + v * 3.2);
  const crest = Math.cos(u * tau * 1.7 - v * 4 + phase);
  const x = -56 + u * 1112 + Math.sin(v * 5 + u * 4 + phase) * 22;
  return {
    x: mirror ? width - x : x,
    y: 58 + v * 240 + wave * 52 + crest * 22,
  };
}

export function ParticleField({
  identity,
  mirror,
}: {
  identity: string;
  mirror: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const update = useRef<(phase: number, mirror: boolean) => void>(() => {});
  useEffect(() => {
    const element = canvas.current!;
    const svg = element.closest("svg")!;
    const context = element.getContext("2d");
    if (!context) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const points = Array.from({ length: columns * rows }, (_, i) => {
      const initial = shape(i, 0, false);
      return {
        ...initial,
        target: initial,
        r: 0.7 + (Math.floor(i / columns) / rows) * 0.7,
      };
    });
    let pointer: Point | null = null,
      frame = 0,
      last = 0;
    function draw(time: number) {
      frame = 0;
      const ease = motion.matches
        ? 1
        : 1 - Math.exp(-Math.min(64, time - last || 16) / 93);
      last = time;
      context!.clearRect(0, 0, width, height);
      let moving = false;
      for (let i = 0; i < points.length; i++) {
        const p = points[i],
          v = Math.floor(i / columns) / rows,
          u = (i % columns) / columns;
        let { x, y } = p.target;
        let near = 0;
        if (pointer && !motion.matches) {
          const dx = x - pointer.x,
            dy = y - pointer.y,
            d = Math.hypot(dx, dy);
          near = Math.max(0, 1 - d / 94);
          const push = (near * near * 52) / Math.max(1, d);
          x += dx * push;
          y += dy * push;
        }
        p.x += (x - p.x) * ease;
        p.y += (y - p.y) * ease;
        moving ||= Math.abs(x - p.x) + Math.abs(y - p.y) > 0.12;
        const ridge = (1 + Math.sin(v * 9 + u * 5)) / 2;
        context!.fillStyle =
          near > 0.3
            ? "#ffdb98"
            : u + v * 0.28 > 0.79
              ? "#aa9ad6"
              : ridge > 0.65
                ? "#76ddca"
                : "#598db4";
        context!.globalAlpha = 0.18 + ridge * 0.34 + near * 0.43;
        context!.beginPath();
        context!.arc(p.x, p.y, p.r + near, 0, tau);
        context!.fill();
      }
      if (moving && !document.hidden) schedule();
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function move(e: PointerEvent) {
      const matrix = svg.getScreenCTM();
      if (!matrix || motion.matches) return;
      pointer = new DOMPoint(e.clientX, e.clientY).matrixTransform(
        matrix.inverse(),
      );
      schedule();
    }
    function reset() {
      pointer = null;
      schedule();
    }
    function resize() {
      const scale = Math.min(
        2,
        Math.max(
          1,
          (svg.getBoundingClientRect().width / width) * devicePixelRatio,
        ),
      );
      element.width = Math.round(width * scale);
      element.height = Math.round(height * scale);
      context!.setTransform(scale, 0, 0, scale, 0, 0);
      schedule();
    }
    update.current = (phase, rtl) => {
      points.forEach((p, i) => {
        p.target = shape(i, phase, rtl);
      });
      reset();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(svg);
    resize();
    svg.addEventListener("pointermove", move);
    svg.addEventListener("pointerdown", move);
    svg.addEventListener("pointerleave", reset);
    svg.addEventListener("pointercancel", reset);
    svg.addEventListener("pointerup", reset);
    motion.addEventListener("change", reset);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      svg.removeEventListener("pointermove", move);
      svg.removeEventListener("pointerdown", move);
      svg.removeEventListener("pointerleave", reset);
      svg.removeEventListener("pointercancel", reset);
      svg.removeEventListener("pointerup", reset);
      motion.removeEventListener("change", reset);
    };
  }, []);
  useEffect(() => {
    let hash = 0;
    for (const c of identity)
      hash = (Math.imul(hash, 31) + c.charCodeAt(0)) >>> 0;
    update.current(((hash % 4093) / 4093) * tau, mirror);
  }, [identity, mirror]);
  return (
    <foreignObject
      x="0"
      y="0"
      width={width}
      height={height}
      pointerEvents="none"
      aria-hidden="true"
    >
      <canvas
        ref={canvas}
        style={{ width: "100%", height: "100%", display: "block" }}
      />
    </foreignObject>
  );
}
