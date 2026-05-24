// Embeds the server-rendered SVG chart. Using a plain <img> (not next/image) because
// the source is a dynamic SVG endpoint, not an optimizable static asset.
export function TrendChart({
  slimmerId,
  range,
}: {
  slimmerId: string;
  range?: "all" | "year" | "3m";
}) {
  const src = `/api/slimmers/${slimmerId}/chart.svg${range ? `?range=${range}` : ""}`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="Weight trend chart" className="w-full" />
  );
}
