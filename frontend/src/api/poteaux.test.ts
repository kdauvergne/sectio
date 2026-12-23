import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api";
import type { SaisiePoteau } from "@/schemas/poteau";
import { enregistrerPoteaux } from "./poteaux";

function lignes(nombre: number): SaisiePoteau[] {
  return Array.from({ length: nombre }, (_, i) => ({
    repere: `P${i + 1}`,
    type_section: "rectangulaire",
    b: 0.3,
    h: 0.3,
    diametre: null,
    L0: 2.83,
    d_prime: 0.035,
    G: 1209,
    Q: 200,
  }));
}

describe("enregistrerPoteaux", () => {
  const envoi = vi.fn<(lot: SaisiePoteau[]) => void>();

  beforeEach(() => {
    envoi.mockReset();
    api.defaults.adapter = async (config) => {
      envoi(JSON.parse(config.data));
      return { data: [], status: 201, statusText: "", headers: {}, config };
    };
  });

  it("envoie 250 nouveaux poteaux en 3 lots, sans perte et dans l'ordre", async () => {
    const saisie = lignes(250);

    await enregistrerPoteaux(1, [], saisie);

    const lots = envoi.mock.calls.map(([lot]) => lot);
    expect(lots.map((lot) => lot.length)).toEqual([100, 100, 50]);
    expect(lots.flat().map(({ repere }) => repere)).toEqual(
      saisie.map(({ repere }) => repere),
    );
  });

  it("n'envoie qu'un lot pour 100 poteaux", async () => {
    await enregistrerPoteaux(1, [], lignes(100));
    expect(envoi).toHaveBeenCalledOnce();
  });
});
