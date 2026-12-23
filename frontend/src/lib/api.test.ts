import { AxiosError } from "axios";
import type { AxiosResponse, InternalAxiosRequestConfig } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api, publicApi, setOnSessionExpired } from "./api";

function repondre(
  config: InternalAxiosRequestConfig,
  status: number,
): AxiosResponse {
  const reponse = { data: null, status, statusText: "", headers: {}, config };
  if (status >= 400) {
    throw new AxiosError(`HTTP ${status}`, undefined, config, null, reponse);
  }
  return reponse;
}

describe("rafraîchissement de la session", () => {
  const serveur = vi.fn<(config: InternalAxiosRequestConfig) => number>();
  const rafraichir = vi.fn<(config: InternalAxiosRequestConfig) => number>();
  const sessionExpiree = vi.fn<() => void>();

  beforeEach(() => {
    serveur.mockReset();
    rafraichir.mockReset().mockReturnValue(200);
    sessionExpiree.mockReset();
    setOnSessionExpired(sessionExpiree);
    api.defaults.adapter = async (config) => repondre(config, serveur(config));
    publicApi.defaults.adapter = async (config) =>
      repondre(config, rafraichir(config));
  });

  it("rafraîchit le jeton puis rejoue la requête après un 401", async () => {
    serveur.mockReturnValueOnce(401).mockReturnValue(200);

    const reponse = await api.get("/projets/");

    expect(reponse.status).toBe(200);
    expect(rafraichir).toHaveBeenCalledOnce();
    expect(rafraichir.mock.calls[0][0].url).toBe("/token/refresh/");
    expect(serveur.mock.calls.map(([config]) => config.url)).toEqual([
      "/projets/",
      "/projets/",
    ]);
    expect(sessionExpiree).not.toHaveBeenCalled();
  });

  it("ne rafraîchit qu'une fois pour des 401 simultanés", async () => {
    serveur
      .mockReturnValueOnce(401)
      .mockReturnValueOnce(401)
      .mockReturnValue(200);

    await Promise.all([api.get("/projets/"), api.get("/batiments/")]);

    expect(rafraichir).toHaveBeenCalledOnce();
    expect(serveur).toHaveBeenCalledTimes(4);
  });

  it("signale la session expirée quand le rafraîchissement échoue", async () => {
    serveur.mockReturnValue(401);
    rafraichir.mockReturnValue(401);

    await expect(api.get("/projets/")).rejects.toThrow("HTTP 401");

    expect(sessionExpiree).toHaveBeenCalledOnce();
    expect(serveur).toHaveBeenCalledOnce();
  });

  it("transmet les autres erreurs sans rafraîchir", async () => {
    serveur.mockReturnValue(500);

    await expect(api.get("/projets/")).rejects.toThrow("HTTP 500");

    expect(rafraichir).not.toHaveBeenCalled();
    expect(sessionExpiree).not.toHaveBeenCalled();
  });

  it("ne boucle pas si la requête rejouée échoue encore en 401", async () => {
    serveur.mockReturnValue(401);

    await expect(api.get("/projets/")).rejects.toThrow("HTTP 401");

    expect(rafraichir).toHaveBeenCalledOnce();
    expect(serveur).toHaveBeenCalledTimes(2);
  });
});
