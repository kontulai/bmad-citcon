import { describe, it, expect } from "vitest";
import { orderPair } from "./conversation";

describe("orderPair", () => {
  it("orders two ids canonically regardless of argument order", () => {
    expect(orderPair("b", "a")).toEqual(["a", "b"]);
    expect(orderPair("a", "b")).toEqual(["a", "b"]);
  });
});
