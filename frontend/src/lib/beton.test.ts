import { describe, expect, it } from "vitest";
import { classeResistance } from "./beton";

describe("classeResistance", () => {
  it.each([
    [20, "C20/25"],
    [25, "C25/30"],
    [30, "C30/37"],
    [35, "C35/45"],
    [40, "C40/50"],
    [45, "C45/55"],
    [50, "C50/60"],
  ])("fck %d MPa donne %s", (fck, attendu) => {
    expect(classeResistance(fck)).toBe(attendu);
  });

  it("n'invente pas de résistance sur cube pour un fck non normalisé", () => {
    expect(classeResistance(32)).toBe("C32");
  });
});
