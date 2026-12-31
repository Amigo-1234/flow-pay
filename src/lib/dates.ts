import { brand } from "@/config/brand";

export const DAY = 86_400_000;

function startOfDay(ts: number) {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function dayKey(ts: number) {
  return startOfDay(ts);
}

export function daysAgo(ts: number, now = Date.now()) {
  return Math.round((startOfDay(now) - startOfDay(ts)) / DAY);
}

export function dayLabel(ts: number) {
  const diff = daysAgo(ts);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  const d = new Date(ts);
  if (diff < 7) return d.toLocaleDateString(brand.locale, { weekday: "long" });
  return d.toLocaleDateString(brand.locale, { month: "long", day: "numeric" });
}

export function timeLabel(ts: number) {
  return new Date(ts).toLocaleTimeString(brand.locale, { hour: "numeric", minute: "2-digit" });
}

export function shortDate(ts: number) {
  return new Date(ts).toLocaleDateString(brand.locale, { month: "short", day: "numeric" });
}

export function fullDate(ts: number) {
  const date = new Date(ts).toLocaleDateString(brand.locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return `${date} at ${timeLabel(ts)}`;
}

export function relative(ts: number) {
  const mins = Math.floor((Date.now() - ts) / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  if (mins < 60 * 24) return `${Math.floor(mins / 60)}h ago`;
  const days = Math.max(1, daysAgo(ts));
  return days < 7 ? `${days}d ago` : shortDate(ts);
}

/** Label for a point on a chart, as precise as its timeframe allows. */
export function chartTime(ts: number, range: string) {
  const d = new Date(ts);
  if (range === "1D") return `${daysAgo(ts) === 0 ? "Today" : "Yesterday"}, ${timeLabel(ts)}`;
  if (range === "1W" || range === "1M") return `${shortDate(ts)}, ${timeLabel(ts)}`;
  return d.toLocaleDateString(brand.locale, { month: "short", day: "numeric", year: "numeric" });
}
