import { describe, it, expect } from "vitest";
import { drCynthiaDialogue, ROOT_NODE_ID } from "./dialogue";

describe("drCynthiaDialogue", () => {
  it("has a root node with options", () => {
    expect(drCynthiaDialogue[ROOT_NODE_ID]).toBeDefined();
    expect(drCynthiaDialogue[ROOT_NODE_ID].options.length).toBeGreaterThan(0);
  });

  it("has no dangling option links (every next exists)", () => {
    for (const node of Object.values(drCynthiaDialogue)) {
      for (const opt of node.options) {
        expect(drCynthiaDialogue[opt.next], `${node.id} → ${opt.next}`).toBeDefined();
      }
    }
  });

  it("every node id matches its key", () => {
    for (const [key, node] of Object.entries(drCynthiaDialogue)) {
      expect(node.id).toBe(key);
    }
  });
});
