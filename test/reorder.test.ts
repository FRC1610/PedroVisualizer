import { describe, expect, it } from "vitest";
import { moveNextTo } from "../src/utils/reorder";

describe("moveNextTo", () => {
  const list = ["a", "b", "c", "d"];

  it("moves an item up", () => {
    expect(moveNextTo(list, "d", "b", "before")).toEqual(["a", "d", "b", "c"]);
  });

  it("moves an item down", () => {
    expect(moveNextTo(list, "a", "c", "after")).toEqual(["b", "c", "a", "d"]);
  });

  it("moves to the ends", () => {
    expect(moveNextTo(list, "c", "a", "before")).toEqual(["c", "a", "b", "d"]);
    expect(moveNextTo(list, "b", "d", "after")).toEqual(["a", "c", "d", "b"]);
  });

  it("leaves the list alone for a missing or same item", () => {
    expect(moveNextTo(list, "x", "a", "before")).toEqual(list);
    expect(moveNextTo(list, "a", "x", "before")).toEqual(list);
    expect(moveNextTo(list, "b", "b", "after")).toEqual(list);
  });

  it("doesn't change the original", () => {
    const original = [...list];
    moveNextTo(original, "a", "d", "after");
    expect(original).toEqual(list);
  });
});
