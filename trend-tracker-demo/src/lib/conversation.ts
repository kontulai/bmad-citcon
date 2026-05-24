// Canonical ordering for a conversation's two participants so A↔B and B↔A map to the
// same (participant_a_id, participant_b_id) pair.
export function orderPair(a: string, b: string): [string, string] {
  return a < b ? [a, b] : [b, a];
}
