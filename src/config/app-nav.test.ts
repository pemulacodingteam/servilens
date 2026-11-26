import { describe, expect, it } from "vitest";
import { APP_NAV } from "./app-nav";

const ready = APP_NAV.flatMap((item) =>
  item.status === "ready" ? [item] : [],
);

describe("APP_NAV", () => {
  it("setiap item siap punya href unik yang berawalan garis miring", () => {
    const hrefs = ready.map((item) => item.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    for (const href of hrefs) expect(href.startsWith("/")).toBe(true);
  });

  it("label pendek muat di sepertiga lebar HP dan sebagai awalan nama lengkap", () => {
    for (const item of ready) {
      expect(item.shortLabel.length, item.label).toBeLessThanOrEqual(10);
      expect(item.label.startsWith(item.shortLabel), item.label).toBe(true);
    }
  });

  it("bilah bawah tidak melebihi lima tujuan", () => {
    expect(ready.length).toBeGreaterThanOrEqual(2);
    expect(ready.length).toBeLessThanOrEqual(5);
  });
});
