import auth from "@/data/locales/en/auth.json";
import common from "@/data/locales/en/common.json";
import offers from "@/data/locales/en/offers.json";

/** One entry per file in data/locales/en; the name is the first part of a key. */
const namespaces = { auth, common, offers };

export type Namespace = keyof typeof namespaces;

/**
 * The English string for a `namespace.section.element` key, or the key itself
 * when there is none, so a missing string is visible. Works on server and client.
 */
export function t(key: string): string {
  let value: unknown = namespaces;
  for (const part of key.split(".")) {
    if (typeof value !== "object" || value === null || !Object.hasOwn(value, part)) {
      return key;
    }
    value = (value as Record<string, unknown>)[part];
  }
  return typeof value === "string" ? value : key;
}

/** `t` bound to one namespace, for components. */
export function useTranslation(namespace: Namespace) {
  return { t: (key: string) => t(`${namespace}.${key}`) };
}
