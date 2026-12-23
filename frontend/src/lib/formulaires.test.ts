import { describe, expect, it } from "vitest";
import {
  compterErreurs,
  resumeHypotheses,
  suggestionsNiveaux,
} from "./formulaires";

describe("compterErreurs", () => {
  it("compte les champs en erreur, pas les messages", () => {
    expect(
      compterErreurs({
        nom: { errors: [{ message: "a" }, { message: "b" }] },
        fck: { errors: [{ message: "c" }] },
        fyk: { errors: [] },
        classe_exposition: undefined,
      }),
    ).toBe(2);
  });
});

describe("resumeHypotheses", () => {
  it("résume les trois hypothèses", () => {
    expect(
      resumeHypotheses({ fck: 30, fyk: 500, classe_exposition: "XC1" }),
    ).toBe("fck 30 · fyk 500 · XC1");
  });

  it("affiche un tiret sans classe d'exposition", () => {
    expect(resumeHypotheses({ fck: 30, fyk: 500, classe_exposition: "" })).toBe(
      "fck 30 · fyk 500 · —",
    );
  });
});

describe("suggestionsNiveaux", () => {
  it("propose les niveaux courants pour un bâtiment vide", () => {
    expect(suggestionsNiveaux([])).toEqual([
      "Sous-sol",
      "RDC",
      "N+1",
      "N+2",
      "N+3",
    ]);
  });

  it("écarte les noms pris, sans tenir compte de la casse ni des espaces", () => {
    expect(suggestionsNiveaux([" rdc ", "n+1", "N+3"])).toEqual([
      "Sous-sol",
      "N+2",
      "N+4",
      "N+5",
    ]);
  });
});
