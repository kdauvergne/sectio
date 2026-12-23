import { AxiosError } from "axios";
import type { AxiosResponse } from "axios";
import { describe, expect, it } from "vitest";
import { messageErreurApi } from "./erreurs";

function erreurApi(data: unknown): AxiosError {
  return new AxiosError("échec", undefined, undefined, undefined, {
    data,
  } as AxiosResponse);
}

describe("messageErreurApi", () => {
  it("lit le message d'une erreur DRF simple", () => {
    expect(messageErreurApi(erreurApi({ detail: "Introuvable." }))).toBe(
      "Introuvable.",
    );
  });

  it("rassemble les messages imbriqués d'un envoi par lot", () => {
    const data = [{}, { repere: ["Repère en double."], L0: ["Obligatoire."] }];
    expect(messageErreurApi(erreurApi(data))).toBe(
      "Repère en double. Obligatoire.",
    );
  });

  it("donne un message par défaut sans réponse du serveur", () => {
    expect(messageErreurApi(new AxiosError("Network Error"))).toBe(
      "Enregistrement impossible.",
    );
  });

  it("ne divulgue pas le détail d'une erreur qui ne vient pas de l'API", () => {
    expect(messageErreurApi(new Error("détail interne"))).toBe(
      "Erreur inattendue.",
    );
  });
});
