import { describe, expect, it } from "vitest";

import common from "@/data/locales/en/common.json";
import {
  bffError,
  isServerTime,
  mapSignInStatus,
  mapUpstreamStatus,
  withServerTime,
} from "@/lib/bff";
import { SERVER_TIME_HEADER } from "@/lib/constants";

const SERVER_TIME = "2027-01-04T10:00:00Z";

describe("mapUpstreamStatus", () => {
  it("TCS-058: answers 422 for a 422 that carries INVALID_REQUEST", () => {
    expect(mapUpstreamStatus(422, ["INVALID_REQUEST"])).toBe(422);
    expect(mapUpstreamStatus(422, ["MISSING_PART", "INVALID_REQUEST"])).toBe(422);
  });

  it("TCS-058: answers 422 in no other case", () => {
    const codes = [
      [],
      ["MISSING_PART"],
      ["UNKNOWN_SHOP"],
      ["END_BEFORE_START"],
      ["END_DATE_PAST"],
      ["AGREEMENT_NOT_CONFIRMED"],
      ["UNAUTHORIZED"],
      ["SOMETHING_ELSE"],
    ];
    for (let status = 100; status < 600; status += 1) {
      for (const problems of codes) {
        expect(mapUpstreamStatus(status, problems)).not.toBe(422);
      }
      expect(mapUpstreamStatus(status)).not.toBe(422);
      if (status !== 422) expect(mapUpstreamStatus(status, ["INVALID_REQUEST"])).not.toBe(422);
    }
  });

  it("TCS-058: keeps 401 and 503, and answers 502 for every other failing status", () => {
    expect(mapUpstreamStatus(401)).toBe(401);
    expect(mapUpstreamStatus(503)).toBe(503);
    for (const status of [200, 204, 302, 400, 403, 404, 409, 422, 429, 500, 501, 502, 504]) {
      expect(mapUpstreamStatus(status)).toBe(502);
    }
  });
});

describe("mapSignInStatus", () => {
  it.each([200, 403, 422, 500, 503])("TCS-003: a sign-in reply of %i is answered 502", (status) => {
    expect(mapSignInStatus(status)).toBe(502);
  });

  it("answers 401 for a 401", () => {
    expect(mapSignInStatus(401)).toBe(401);
  });
});

describe("bffError", () => {
  it("TCS-003: answers the status with a body of the form { error }", async () => {
    const response = bffError(502, "common.errors.upstreamUnavailable");

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: common.errors.upstreamUnavailable });
    expect(response.headers.get("set-cookie")).toBeNull();
    expect(response.headers.get(SERVER_TIME_HEADER)).toBeNull();
  });
});

describe("x-server-time", () => {
  it.each([200, 401, 500])(
    "TCS-065: a valid server_time is set unchanged on a %i reply",
    (status) => {
      const time = "2027-01-04T15:30:00.123456+05:30";
      const reply =
        status === 200 ? Response.json({}) : bffError(status, "common.errors.upstreamUnavailable");

      expect(withServerTime(reply, time).headers.get(SERVER_TIME_HEADER)).toBe(time);
    },
  );

  it.each([undefined, null, "", "soon", 1_799_000_000, "2027-01-04", "2027-13-04T10:00:00Z"])(
    "TCS-065: no header for a server_time of %j",
    (value) => {
      const response = withServerTime(bffError(401, "common.errors.invalidRequest"), value);

      expect(response.headers.get(SERVER_TIME_HEADER)).toBeNull();
    },
  );

  it("TCS-065: reads RFC 3339 date-times only", () => {
    expect(isServerTime(SERVER_TIME)).toBe(true);
    expect(isServerTime("2028-02-29T23:59:59.5-02:00")).toBe(true);
    for (const value of [
      "2027-02-29T10:00:00Z",
      "2027-01-04T24:00:00Z",
      "2027-01-04T10:60:00Z",
      "2027-01-04T10:00:00",
      " 2027-01-04T10:00:00Z",
      "2027-01-04T10:00:00Z\nx",
      "Mon, 04 Jan 2027 10:00:00 GMT",
    ]) {
      expect(isServerTime(value)).toBe(false);
    }
  });
});
