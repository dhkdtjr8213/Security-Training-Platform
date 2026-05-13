import { describe, expect, it } from "vitest";
import { createTrackingToken } from "@/lib/tokens";

describe("createTrackingToken", () => {
  it("creates url-safe high-entropy tokens", () => {
    const token = createTrackingToken();

    expect(token.length).toBeGreaterThanOrEqual(43);
    expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("does not repeat tokens across many generations", () => {
    const tokens = new Set(Array.from({ length: 500 }, () => createTrackingToken()));

    expect(tokens.size).toBe(500);
  });
});
