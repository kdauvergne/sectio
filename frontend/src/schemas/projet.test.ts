import { describe, expect, it } from "vitest";
import {
  schemaHypotheses,
  schemaNouveauBatiment,
  schemaNouveauNiveau,
  schemaNouveauProjet,
} from "./projet";

const HYPOTHESES = { fck: 30, fyk: 500, classe_exposition: "XC1" };

describe("schemaHypotheses", () => {
  it.each([
    [19.9, false],
    [20, true],
    [50, true],
    [50.1, false],
  ])("fck = %d MPa, accepté : %s", (fck, attendu) => {
    expect(schemaHypotheses.safeParse({ ...HYPOTHESES, fck }).success).toBe(
      attendu,
    );
  });

  it("refuse un fyk nul et une classe d'exposition inconnue", () => {
    const resultat = schemaHypotheses.safeParse({
      ...HYPOTHESES,
      fyk: 0,
      classe_exposition: "XC2",
    });
    expect(resultat.error?.issues.map((issue) => issue.path)).toEqual([
      ["fyk"],
      ["classe_exposition"],
    ]);
  });
});

describe("schemaNouveauProjet", () => {
  it("retire les espaces autour du nom", () => {
    const projet = schemaNouveauProjet.parse({ ...HYPOTHESES, nom: " École " });
    expect(projet.nom).toBe("École");
  });

  it("refuse un nom fait d'espaces", () => {
    const resultat = schemaNouveauProjet.safeParse({ ...HYPOTHESES, nom: "  " });
    expect(resultat.error?.issues[0].message).toBe(
      "Indiquez un nom de projet.",
    );
  });
});

describe("noms déjà pris", () => {
  it.each([
    [
      "bâtiment",
      schemaNouveauBatiment("École", ["Bât A"]),
      " bât a ",
      "École contient déjà un bâtiment bât a.",
    ],
    [
      "niveau",
      schemaNouveauNiveau("Bât A", ["RDC"]),
      "rdc",
      "Bât A contient déjà un niveau rdc.",
    ],
  ])("%s : refuse un doublon malgré la casse", (_nom, schema, nom, message) => {
    const resultat = schema.safeParse({ ...HYPOTHESES, nom });
    expect(resultat.error?.issues).toHaveLength(1);
    expect(resultat.error?.issues[0].message).toContain(message);

    expect(schema.safeParse({ ...HYPOTHESES, nom: "Autre" }).success).toBe(
      true,
    );
  });
});
