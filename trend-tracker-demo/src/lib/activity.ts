// Activity timeline event types and their qualitative messages.
// Messages NEVER contain weight numbers — activities are a public surface.
export type ActivityType = "joined" | "first_weigh_in" | "reached_target";

export const ACTIVITY_MESSAGES: Record<ActivityType, string> = {
  joined: "Joined Trend Tracker Demo",
  first_weigh_in: "Logged their first weigh-in",
  reached_target: "Reached their target! 🎉",
};

export function activityMessage(type: ActivityType): string {
  return ACTIVITY_MESSAGES[type];
}
