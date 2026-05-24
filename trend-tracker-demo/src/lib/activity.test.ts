import { describe, it, expect } from "vitest";
import { activityMessage, ACTIVITY_MESSAGES } from "./activity";

describe("activityMessage", () => {
  it("maps each type to a qualitative message with no weight numbers", () => {
    for (const type of Object.keys(ACTIVITY_MESSAGES) as Array<
      keyof typeof ACTIVITY_MESSAGES
    >) {
      const msg = activityMessage(type);
      expect(msg.length).toBeGreaterThan(0);
      expect(msg).not.toMatch(/\d+(\.\d+)?\s?(kg|lb)/i); // no weights
    }
  });

  it("returns the expected copy", () => {
    expect(activityMessage("first_weigh_in")).toBe("Logged their first weigh-in");
  });
});
