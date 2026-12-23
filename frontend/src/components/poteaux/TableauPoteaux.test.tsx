// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { enregistrerPoteaux } from "@/api/poteaux";
import { TableauPoteaux } from "./TableauPoteaux";

vi.mock("@/api/poteaux", () => ({ enregistrerPoteaux: vi.fn() }));

function afficherTableau() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <TableauPoteaux niveauId={1} poteaux={[]} />
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

function nombreDeLignes() {
  return screen.getAllByRole("button", { name: /^Actions de la ligne/ }).length;
}

describe("TableauPoteaux", () => {
  beforeEach(() => vi.mocked(enregistrerPoteaux).mockReset());
  afterEach(cleanup);

  it("ajoute une ligne vide", async () => {
    const utilisateur = afficherTableau();
    expect(nombreDeLignes()).toBe(1);

    await utilisateur.click(
      screen.getByRole("button", { name: "Ajouter un poteau" }),
    );

    expect(nombreDeLignes()).toBe(2);
  });

  it("affiche les erreurs et n'envoie rien si le niveau est incomplet", async () => {
    const utilisateur = afficherTableau();

    await utilisateur.click(
      screen.getByRole("button", { name: "Enregistrer le niveau" }),
    );

    expect(await screen.findByText("Le repère est obligatoire")).toBeTruthy();
    expect(screen.getByText(/Certaines cellules sont incorrectes/)).toBeTruthy();
    expect(enregistrerPoteaux).not.toHaveBeenCalled();
  });
});
