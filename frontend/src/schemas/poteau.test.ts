import { describe, expect, it } from "vitest";
import { schemaPoteau, schemaSaisieNiveau } from "./poteau";
import type { SaisiePoteau } from "./poteau";

const RECTANGULAIRE: SaisiePoteau = {
  repere: "P1",
  type_section: "rectangulaire",
  b: 0.3,
  h: 0.3,
  diametre: null,
  L0: 2.83,
  d_prime: 0.035,
  G: 1209,
  Q: 200,
};

const CIRCULAIRE: SaisiePoteau = {
  ...RECTANGULAIRE,
  type_section: "circulaire",
  b: null,
  h: null,
  diametre: 0.4,
};

function champsEnErreur(saisie: unknown) {
  const resultat = schemaPoteau.safeParse(saisie);
  return resultat.error?.issues.map((issue) => issue.path.join(".")) ?? [];
}

describe("schemaPoteau", () => {
  it("accepte une section rectangulaire et une section circulaire", () => {
    expect(champsEnErreur(RECTANGULAIRE)).toEqual([]);
    expect(champsEnErreur(CIRCULAIRE)).toEqual([]);
  });

  it("exige b et h en rectangulaire", () => {
    expect(champsEnErreur({ ...RECTANGULAIRE, b: null, h: null })).toEqual([
      "b",
      "h",
    ]);
  });

  it("exige le diamètre en circulaire", () => {
    expect(champsEnErreur({ ...CIRCULAIRE, diametre: null })).toEqual([
      "diametre",
    ]);
  });

  it("refuse les dimensions nulles et les charges négatives", () => {
    expect(
      champsEnErreur({ ...RECTANGULAIRE, b: 0, L0: 0, d_prime: 0, G: -1, Q: -1 }),
    ).toEqual(["b", "L0", "d_prime", "G", "Q"]);
  });

  it("accepte G ou Q à zéro, mais pas les deux", () => {
    expect(champsEnErreur({ ...RECTANGULAIRE, G: 0 })).toEqual([]);
    expect(champsEnErreur({ ...RECTANGULAIRE, Q: 0 })).toEqual([]);
    expect(champsEnErreur({ ...RECTANGULAIRE, G: 0, Q: 0 })).toEqual(["G"]);
  });

  it("limite le repère à 8 caractères, espaces autour exclus", () => {
    expect(champsEnErreur({ ...RECTANGULAIRE, repere: " P1234567 " })).toEqual(
      [],
    );
    expect(champsEnErreur({ ...RECTANGULAIRE, repere: "P12345678" })).toEqual([
      "repere",
    ]);
    expect(champsEnErreur({ ...RECTANGULAIRE, repere: "  " })).toEqual([
      "repere",
    ]);
  });
});

describe("schemaSaisieNiveau", () => {
  it("signale chaque repère en double, sauf la première occurrence", () => {
    const resultat = schemaSaisieNiveau.safeParse({
      poteaux: [
        RECTANGULAIRE,
        { ...RECTANGULAIRE, repere: "P2" },
        { ...RECTANGULAIRE, repere: "P1 " },
        CIRCULAIRE,
      ],
    });
    expect(resultat.error?.issues.map((issue) => issue.path)).toEqual([
      ["poteaux", 2, "repere"],
      ["poteaux", 3, "repere"],
    ]);
  });
});
