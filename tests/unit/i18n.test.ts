import { describe, expect, it } from "vitest";

import common from "@/data/locales/en/common.json";
import { t, useTranslation } from "@/lib/i18n";

describe("t", () => {
  it("returns the English string for a namespace.section.element key", () => {
    expect(t("common.app.title")).toBe(common.app.title);
    expect(t("common.errors.upstreamUnavailable")).toBe(common.errors.upstreamUnavailable);
  });

  it("returns the key itself when there is no such string", () => {
    expect(t("common.app.missing")).toBe("common.app.missing");
    expect(t("nowhere.app.title")).toBe("nowhere.app.title");
  });

  it("returns the key itself when the key names a section, not a string", () => {
    expect(t("common.app")).toBe("common.app");
  });

  it("does not read inherited object properties", () => {
    expect(t("common.app.constructor")).toBe("common.app.constructor");
    expect(t("common.constructor.name")).toBe("common.constructor.name");
  });
});

describe("useTranslation", () => {
  it("reads keys inside its namespace", () => {
    const { t: translate } = useTranslation("common");

    expect(translate("app.title")).toBe(common.app.title);
    expect(translate("app.missing")).toBe("common.app.missing");
  });
});
