import { afterEach, describe, expect, it, vi } from "vitest";

import { keepBy } from "@/lib/keep-by";

const S = "2027-01-04T10:00:00Z";
const held = { serverTime: S, receivedAt: 1_000 };

afterEach(() => vi.useRealTimers());

describe("keepBy", () => {
  it.each(["2027-01-05T10:00:00Z", "2027-01-03T10:00:00Z"])(
    "TCS-014: is the held time plus the time passed plus 8 seconds with the wall clock at %s",
    (wallClock) => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date(wallClock));

      expect(keepBy(held, 31_000)).toBe("2027-01-04T10:00:38Z");
    },
  );

  it.each([
    [1_000.4, "2027-01-04T10:00:08Z"],
    [1_999.9999999, "2027-01-04T10:00:08Z"],
    [31_999.9, "2027-01-04T10:00:38Z"],
  ])("TCS-015: rounds downwards for an ask at %f", (askedAt, expected) => {
    expect(keepBy(held, askedAt)).toBe(expected);
  });

  it("TCS-015: rounds downwards a held time with a fraction", () => {
    const fraction = { serverTime: "2027-01-04T10:00:00.999Z", receivedAt: 0 };

    expect(keepBy(fraction, 0.9)).toBe("2027-01-04T10:00:08Z");
  });

  it("TCS-073: writes a time given with an offset as an RFC 3339 date-time in UTC", () => {
    const offset = { serverTime: "2027-01-04T15:30:00+05:30", receivedAt: 0 };

    expect(keepBy(offset, 0)).toBe("2027-01-04T10:00:08Z");
  });
});
