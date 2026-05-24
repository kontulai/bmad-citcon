import { computeTrend, type WeighInPoint } from "./trend";

// Below this many weigh-ins we show the empty state instead of a chart.
export const MIN_CHART_POINTS = 2;

const COLOR_TREND = "#2563eb"; // blue trend line
const COLOR_BELOW = "#16a34a"; // green — below trend (losing)
const COLOR_ABOVE = "#dc2626"; // red — above trend (gained)
const COLOR_TARGET = "#d4af37"; // gold — at/under target

// Point color: gold (at/under target) wins, else green below trend / red above.
export function pointColor(
  value: number,
  trend: number,
  target: number | null,
): string {
  if (target !== null && value <= target) return COLOR_TARGET;
  if (value < trend) return COLOR_BELOW;
  if (value > trend) return COLOR_ABOVE;
  return COLOR_TREND;
}

export type ChartOptions = {
  width?: number;
  height?: number;
  target?: number | null;
};

function emptyStateSvg(width: number, height: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="No trend yet"><text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif" font-size="14" fill="#71717a">We&#39;ll show your progress here after a few more weigh-ins.</text></svg>`;
}

// Renders the trend chart as an SVG string. Shape only — no absolute weight labels,
// so raw values never leave the server in readable form.
export function renderChartSvg(
  weighIns: WeighInPoint[],
  opts: ChartOptions = {},
): string {
  const width = opts.width ?? 600;
  const height = opts.height ?? 240;
  const target = opts.target ?? null;

  if (weighIns.length < MIN_CHART_POINTS) {
    return emptyStateSvg(width, height);
  }

  const points = computeTrend(weighIns);
  const all = points.flatMap((p) => [p.value, p.trend]);
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  const pad = (hi - lo) * 0.1 || 1;
  const yMin = lo - pad;
  const yMax = hi + pad;

  const padX = 20;
  const padY = 16;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;
  const n = points.length;
  const x = (i: number) => padX + (i / (n - 1)) * innerW;
  const y = (v: number) => padY + (1 - (v - yMin) / (yMax - yMin)) * innerH;

  const trendPath = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p.trend).toFixed(1)}`)
    .join(" ");

  const circles = points
    .map((p, i) => {
      const isLatest = i === n - 1;
      const color = pointColor(p.value, p.trend, target);
      const cx = x(i).toFixed(1);
      const cy = y(p.value).toFixed(1);
      const glow = isLatest
        ? `<circle cx="${cx}" cy="${cy}" r="9" fill="${color}" opacity="0.25"/>`
        : "";
      return `${glow}<circle cx="${cx}" cy="${cy}" r="${isLatest ? 5 : 3}" fill="${color}"/>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="Weight trend"><path d="${trendPath}" fill="none" stroke="${COLOR_TREND}" stroke-width="2"/>${circles}</svg>`;
}
