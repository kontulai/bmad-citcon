// THE PRIVACY BOUNDARY. The ONLY path from a private Slimmer/weigh-in to a non-owner.
// Public surfaces (directory, profiles) must serialize through this — never return raw
// Drizzle rows. Field copy is explicit (no spread) so new private columns can't leak.

// Public JSON shape (snake_case for parity with the original /slimmers API).
export type PublicSlimmer = {
  name: string; // pseudonym
  avatar: string; // emoji
  last_weigh_in_at: string | null;
  excess: number | null; // relative gap to target (negative = below); never absolute
  new: boolean;
  lost: boolean;
};

// Internal fields the caller has already derived (lastWeighInAt + excess via lib/trend).
export type SlimmerProjectionInput = {
  pseudonym: string;
  emoji: string;
  isNew: boolean;
  isLost: boolean;
  lastWeighInAt: string | null;
  excess: number | null;
};

export function toPublicSlimmer(input: SlimmerProjectionInput): PublicSlimmer {
  return {
    name: input.pseudonym,
    avatar: input.emoji,
    last_weigh_in_at: input.lastWeighInAt,
    excess: input.excess,
    new: input.isNew,
    lost: input.isLost,
  };
}
