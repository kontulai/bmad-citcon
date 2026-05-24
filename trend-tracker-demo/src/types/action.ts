// Discriminated result returned by every Server Action. Expected failures are
// returned as { ok: false, error } rather than thrown across the action boundary.
export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string };
