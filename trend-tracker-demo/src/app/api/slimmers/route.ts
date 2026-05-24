import { getPublicDirectory } from "@/lib/directoryQueries";

// Public directory JSON (no auth). Returns only the public projection, ordered by recency.
export function GET() {
  return Response.json(getPublicDirectory());
}
