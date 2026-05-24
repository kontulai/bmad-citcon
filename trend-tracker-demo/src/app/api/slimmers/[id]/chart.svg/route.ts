import { eq } from "drizzle-orm";
import { db } from "@/db";
import { slimmers, weighIns } from "@/db/schema";
import { renderChartSvg } from "@/lib/chartSvg";
import { rangeCutoffISO, type ChartRange } from "@/lib/date";

function parseRange(value: string | null): ChartRange {
  return value === "year" || value === "3m" ? value : "all";
}

// Public, server-rendered trend chart. Raw weights stay on the server — only the
// rendered shape (SVG) is sent. Returns 404 for an unknown slimmer.
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const range = parseRange(new URL(req.url).searchParams.get("range"));

  const slimmer = db
    .select({ id: slimmers.id, target: slimmers.targetWeight })
    .from(slimmers)
    .where(eq(slimmers.id, id))
    .get();
  if (!slimmer) {
    return new Response("Not found", { status: 404 });
  }

  const allRows = db
    .select({ day: weighIns.day, value: weighIns.value })
    .from(weighIns)
    .where(eq(weighIns.slimmerId, id))
    .all();

  const cutoff = rangeCutoffISO(range);
  const rows = cutoff ? allRows.filter((r) => r.day >= cutoff) : allRows;

  const svg = renderChartSvg(rows, { target: slimmer.target });
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
