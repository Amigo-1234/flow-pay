"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { area, curveMonotoneX, line } from "d3-shape";
import { motion } from "framer-motion";
import { haptic } from "@/hooks/use-haptics";
import type { Point } from "@/lib/market/engine";
import { cn } from "@/lib/utils";

const TOP = 34;
const BOTTOM = 14;
const morph = { type: "tween", duration: 0.55, ease: [0.22, 1, 0.36, 1] } as const;

/**
 * Full-width line chart. Hover, drag or use the arrow keys to read any point.
 * Every timeframe has the same number of points, so switching morphs the line.
 */
export function PerformanceChart({
  points, positive, height = 240, active, onActive, describe, timeLabel, label,
}: {
  points: Point[];
  positive: boolean;
  height?: number;
  active: number | null;
  onActive: (index: number | null) => void;
  describe: (index: number) => string;
  timeLabel: (t: number) => string;
  label: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const gradient = useId();
  const [width, setWidth] = useState(0);
  const last = points.length - 1;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { path, fill, x, y } = useMemo(() => {
    const values = points.map((p) => p.v);
    const low = Math.min(...values);
    const high = Math.max(...values);
    // A flat line sits in the middle instead of on the floor.
    const spread = high - low || Math.max(high * 0.02, 1);
    const base = high === low ? low - spread / 2 : low;
    const scaleX = (i: number) => (i / last) * width;
    const scaleY = (v: number) => TOP + (1 - (v - base) / spread) * (height - TOP - BOTTOM);
    const lx = (_: Point, i: number) => scaleX(i);
    const ly = (p: Point) => scaleY(p.v);
    return {
      x: scaleX,
      y: scaleY,
      path: line<Point>().x(lx).y(ly).curve(curveMonotoneX)(points) ?? "",
      fill: area<Point>().x(lx).y0(height).y1(ly).curve(curveMonotoneX)(points) ?? "",
    };
  }, [points, width, height, last]);

  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const index = Math.round(((e.clientX - rect.left) / rect.width) * last);
    const next = Math.min(last, Math.max(0, index));
    if (next !== active) onActive(next);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 1;
    const from = active ?? last;
    if (e.key === "ArrowLeft") onActive(Math.max(0, from - step));
    else if (e.key === "ArrowRight") onActive(Math.min(last, from + step));
    else if (e.key === "Home") onActive(0);
    else if (e.key === "End") onActive(last);
    else if (e.key === "Escape") onActive(null);
    else return;
    e.preventDefault();
  };

  const focus = active === null ? null : Math.min(active, last);
  const focusX = focus === null ? 0 : x(focus);

  return (
    <div
      ref={box}
      role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={last}
      aria-valuenow={focus ?? last} aria-valuetext={describe(focus ?? last)}
      data-testid="performance-chart"
      className={cn(
        "relative w-full touch-pan-y outline-none select-none focus-visible:ring-2 focus-visible:ring-ring",
        positive ? "text-gain-line" : "text-loss-line",
      )}
      style={{ height }}
      onKeyDown={onKeyDown}
      onBlur={() => onActive(null)}
      onPointerDown={(e) => { if (e.pointerType !== "mouse") { haptic(6); pick(e); } }}
      onPointerMove={pick}
      onPointerUp={(e) => e.pointerType !== "mouse" && onActive(null)}
      onPointerCancel={() => onActive(null)}
      onPointerLeave={() => onActive(null)}
    >
      {width > 0 ? (
        <svg width={width} height={height} className="block overflow-visible transition-colors duration-500" aria-hidden>
          <defs>
            <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.17" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <motion.path
            fill={`url(#${gradient})`} initial={{ d: fill, opacity: 0 }} animate={{ d: fill, opacity: 1 }}
            transition={{ ...morph, opacity: { duration: 0.7, delay: 0.25 } }}
          />
          <motion.line
            x1={0} x2={width} stroke="var(--input)" strokeWidth={1} strokeDasharray="2 5"
            initial={false} animate={{ y1: y(points[0].v), y2: y(points[0].v) }} transition={morph}
          />
          <motion.path
            fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinejoin="round" strokeLinecap="round"
            initial={{ d: path, pathLength: 0 }} animate={{ d: path, pathLength: 1 }}
            transition={{ ...morph, pathLength: { duration: 1, ease: [0.4, 0, 0.2, 1] } }}
          />
          {focus === null ? (
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>
              <motion.circle
                r={5} fill="currentColor" cx={width}
                initial={false} animate={{ cy: y(points[last].v), scale: [1, 3.2], opacity: [0.35, 0] }}
                transition={{ cy: morph, scale: { duration: 2, repeat: Infinity }, opacity: { duration: 2, repeat: Infinity } }}
              />
              <motion.circle r={4} fill="currentColor" cx={width} initial={false} animate={{ cy: y(points[last].v) }} transition={morph} />
            </motion.g>
          ) : (
            <g>
              <line x1={focusX} x2={focusX} y1={TOP - 8} y2={height} stroke="var(--muted-foreground)" strokeWidth={1} opacity={0.6} />
              <circle cx={focusX} cy={y(points[focus].v)} r={6.5} fill="currentColor" stroke="var(--background)" strokeWidth={3} />
            </g>
          )}
        </svg>
      ) : null}
      {focus !== null ? (
        <span
          className="pointer-events-none absolute top-0 rounded-md text-[13px] font-medium whitespace-nowrap text-muted-foreground"
          style={{ left: `clamp(52px, ${focusX}px, calc(100% - 52px))`, transform: "translateX(-50%)" }}
        >
          {timeLabel(points[focus].t)}
        </span>
      ) : null}
    </div>
  );
}
