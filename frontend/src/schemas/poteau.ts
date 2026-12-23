import { z } from "zod";

export const schemaPoteau = z
  .object({
    id: z.number().optional(),
    repere: z
      .string()
      .trim()
      .min(1, "Le repère est obligatoire")
      .max(8, "8 caractères maximum"),
    type_section: z.enum(["rectangulaire", "circulaire"]),
    b: z
      .number({ error: "Obligatoire" })
      .positive("Doit être positif")
      .nullable(),
    h: z
      .number({ error: "Obligatoire" })
      .positive("Doit être positif")
      .nullable(),
    diametre: z
      .number({ error: "Obligatoire" })
      .positive("Doit être positif")
      .nullable(),
    L0: z.number({ error: "Obligatoire" }).positive("Doit être positif"),
    d_prime: z.number({ error: "Obligatoire" }).positive("Doit être positif"),
    G: z
      .number({ error: "Obligatoire" })
      .nonnegative("Ne peut pas être négatif"),
    Q: z
      .number({ error: "Obligatoire" })
      .nonnegative("Ne peut pas être négatif"),
  })
  .superRefine((valeurs, ctx) => {
    if (valeurs.type_section === "rectangulaire") {
      if (valeurs.b === null) {
        ctx.addIssue({
          code: "custom",
          path: ["b"],
          message: "b est obligatoire",
        });
      }
      if (valeurs.h === null) {
        ctx.addIssue({
          code: "custom",
          path: ["h"],
          message: "h est obligatoire",
        });
      }
    } else if (valeurs.diametre === null) {
      ctx.addIssue({
        code: "custom",
        path: ["diametre"],
        message: "Le diamètre est obligatoire",
      });
    }

    if (valeurs.G === 0 && valeurs.Q === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["G"],
        message: "G et Q ne peuvent pas être nuls tous les deux",
      });
    }
  });

export type SaisiePoteau = z.infer<typeof schemaPoteau>;

export const schemaSaisieNiveau = z
  .object({
    poteaux: z.array(schemaPoteau),
  })
  .superRefine((valeurs, ctx) => {
    const reperesVus = new Set<string>();

    valeurs.poteaux.forEach((poteau, index) => {
      if (reperesVus.has(poteau.repere)) {
        ctx.addIssue({
          code: "custom",
          path: ["poteaux", index, "repere"],
          message: "Ce repère est déjà utilisé",
        });
      } else {
        reperesVus.add(poteau.repere);
      }
    });
  });

export type SaisieNiveau = z.infer<typeof schemaSaisieNiveau>;
