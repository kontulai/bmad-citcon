import { getPublicSlimmer } from "@/lib/directoryQueries";

// Public profile JSON (no auth). Public projection only; 404 for an unknown slimmer.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const slimmer = getPublicSlimmer(id);
  if (!slimmer) return new Response("Not found", { status: 404 });
  return Response.json(slimmer);
}
