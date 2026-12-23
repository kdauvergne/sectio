import { api } from "@/lib/api";
import type { SaisiePoteau } from "@/schemas/poteau";
import type { NouveauPoteau, Poteau } from "@/types/api";

const CHAMPS_MODIFIABLES = [
  "repere",
  "type_section",
  "b",
  "h",
  "diametre",
  "L0",
  "d_prime",
  "G",
  "Q",
] as const;

/** Limite de l'API : PoteauListSerializer.MAX_ELEMENTS. */
const TAILLE_LOT = 100;

/** POST /api/poteaux/  création en lot*/
export async function creerPoteaux(
  poteaux: NouveauPoteau[],
): Promise<Poteau[]> {
  const reponse = await api.post<Poteau[]>("/poteaux/", poteaux);
  return reponse.data;
}

/** PATCH /api/poteaux/{id}/ */
export async function modifierPoteau(
  id: number,
  champs: Partial<NouveauPoteau>,
): Promise<Poteau> {
  const reponse = await api.patch<Poteau>(`/poteaux/${id}/`, champs);
  return reponse.data;
}

/** DELETE /api/poteaux/{id}/ */
export async function supprimerPoteau(id: number): Promise<void> {
  await api.delete(`/poteaux/${id}/`);
}

function estModifie(ligne: SaisiePoteau, poteau: Poteau): boolean {
  return CHAMPS_MODIFIABLES.some((champ) => ligne[champ] !== poteau[champ]);
}

/**
 * Applique les écarts entre le tableau et les poteaux enregistrés.
 * Les suppressions passent d'abord pour libérer leurs repères.
 * Non atomique : chaque lot de création l'est, pas l'ensemble.
 */
export async function enregistrerPoteaux(
  niveauId: number,
  enregistres: Poteau[],
  lignes: SaisiePoteau[],
): Promise<void> {
  const conserves = new Set(lignes.map((ligne) => ligne.id));
  const supprimes = enregistres.filter(({ id }) => !conserves.has(id));
  await Promise.all(supprimes.map(({ id }) => supprimerPoteau(id)));

  const parId = new Map(enregistres.map((poteau) => [poteau.id, poteau]));
  for (const { id, ...champs } of lignes) {
    const poteau = id === undefined ? undefined : parId.get(id);
    if (id !== undefined && poteau && estModifie({ id, ...champs }, poteau)) {
      await modifierPoteau(id, champs);
    }
  }

  const nouveaux = lignes
    .filter(({ id }) => id === undefined)
    .map(({ id: _id, ...champs }) => ({ ...champs, niveau: niveauId }));
  for (let debut = 0; debut < nouveaux.length; debut += TAILLE_LOT) {
    await creerPoteaux(nouveaux.slice(debut, debut + TAILLE_LOT));
  }
}
