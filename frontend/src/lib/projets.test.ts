import { afterEach, describe, expect, it, vi } from "vitest";
import {
  compteurProjets,
  dateRelative,
  enregistrerAffichage,
  enregistrerSidebarProjetsOuverts,
  initiale,
  lireAffichage,
  lireSidebarProjetsOuverts,
} from "./projets";

const MINUTE = 60_000;
const HEURE = 60 * MINUTE;
const JOUR = 24 * HEURE;

describe("dateRelative", () => {
  const maintenant = Date.parse("2026-06-15T12:00:00Z");

  it.each([
    [0, "à l'instant"],
    [45 * MINUTE - 1, "à l'instant"],
    [45 * MINUTE, "il y a 1 h"],
    [2 * HEURE, "il y a 2 h"],
    [JOUR, "hier"],
    [2 * JOUR, "il y a 2 jours"],
    [7 * JOUR, "il y a 1 semaine"],
    [14 * JOUR, "il y a 2 semaines"],
    [30 * JOUR, "il y a 1 mois"],
    [90 * JOUR, "il y a 3 mois"],
  ])("un écart de %d ms donne « %s »", (ecart, attendu) => {
    const iso = new Date(maintenant - ecart).toISOString();
    expect(dateRelative(iso, maintenant)).toBe(attendu);
  });
});

describe("compteurProjets", () => {
  it.each([
    [0, false, "0 projet"],
    [1, false, "1 projet"],
    [3, false, "3 projets"],
    [1, true, "1 projet trouvé"],
    [3, true, "3 projets trouvés"],
  ])("%d (recherche : %s) donne « %s »", (nombre, recherche, attendu) => {
    expect(compteurProjets(nombre, recherche)).toBe(attendu);
  });
});

describe("initiale", () => {
  it("ignore les espaces et met en majuscule", () => {
    expect(initiale("  école Jean Moulin")).toBe("É");
  });

  it("accepte un nom vide", () => {
    expect(initiale("")).toBe("");
  });
});

describe("préférences mémorisées", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function simulerStockage() {
    const valeurs = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (cle: string) => valeurs.get(cle) ?? null,
      setItem: (cle: string, valeur: string) => valeurs.set(cle, valeur),
    });
  }

  it("a pour défauts la vue liste et la sidebar repliée", () => {
    simulerStockage();
    expect(lireAffichage()).toBe("liste");
    expect(lireSidebarProjetsOuverts()).toBe(false);
  });

  it("relit les valeurs enregistrées", () => {
    simulerStockage();
    enregistrerAffichage("cartes");
    enregistrerSidebarProjetsOuverts(true);
    expect(lireAffichage()).toBe("cartes");
    expect(lireSidebarProjetsOuverts()).toBe(true);
  });

  it("garde les défauts quand le stockage est bloqué", () => {
    const bloquer = () => {
      throw new Error("stockage bloqué");
    };
    vi.stubGlobal("localStorage", { getItem: bloquer, setItem: bloquer });

    expect(() => enregistrerAffichage("cartes")).not.toThrow();
    expect(() => enregistrerSidebarProjetsOuverts(true)).not.toThrow();
    expect(lireAffichage()).toBe("liste");
    expect(lireSidebarProjetsOuverts()).toBe(false);
  });
});
