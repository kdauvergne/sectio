import { describe, expect, it } from "vitest";
import {
  schemaConnexion,
  schemaInscription,
  schemaMotDePasse,
  schemaNouveauMotDePasse,
} from "./auth";

const MOT_DE_PASSE = "a".repeat(12);

describe("schemaConnexion", () => {
  it("n'impose pas de longueur au mot de passe", () => {
    const saisie = { email: "a@exemple.fr", password: "court" };
    expect(schemaConnexion.safeParse(saisie).success).toBe(true);
  });

  it("refuse un e-mail invalide et un mot de passe vide", () => {
    const resultat = schemaConnexion.safeParse({ email: "a@", password: "" });
    expect(resultat.error?.issues.map((issue) => issue.path)).toEqual([
      ["email"],
      ["password"],
    ]);
  });
});

describe("schemaMotDePasse", () => {
  it("exige 12 caractères", () => {
    expect(schemaMotDePasse.safeParse("a".repeat(11)).success).toBe(false);
    expect(schemaMotDePasse.safeParse(MOT_DE_PASSE).success).toBe(true);
  });
});

describe("confirmation du mot de passe", () => {
  it.each([
    [
      "réinitialisation",
      schemaNouveauMotDePasse,
      { new_password: MOT_DE_PASSE },
    ],
    [
      "inscription",
      schemaInscription,
      {
        nom: "Martin",
        prenom: "Camille",
        email: "a@exemple.fr",
        password: MOT_DE_PASSE,
      },
    ],
  ])("%s : l'erreur porte sur la confirmation", (_nom, schema, saisie) => {
    const identique = { ...saisie, confirmPassword: MOT_DE_PASSE };
    expect(schema.safeParse(identique).success).toBe(true);

    const resultat = schema.safeParse({ ...saisie, confirmPassword: "autre" });
    expect(resultat.error?.issues.map((issue) => issue.path)).toEqual([
      ["confirmPassword"],
    ]);
  });
});
