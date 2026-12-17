import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

const POTEAUX = [
  { repere: "P01", section: "D = 0,35", L0: "3,10", G: 800, Q: 170 },
  { repere: "P02", section: "D = 0,35", L0: "3,10", G: 520, Q: 110 },
  { repere: "P03", section: "0,25 × 0,25", L0: "2,80", G: 480, Q: 110 },
  { repere: "P04", section: "0,25 × 0,25", L0: "2,80", G: 310, Q: 70 },
  { repere: "P05", section: "0,25 × 0,25", L0: "2,80", G: 280, Q: 60 },
];

const SECTIONS = [
  {
    nom: "D = 0,35 m",
    types: [
      { nom: "Type 1", poteaux: "P01", barres: "6 HA 20", As: "17,83" },
      { nom: "Type 2", poteaux: "P02", barres: "6 HA 8", As: "1,99" },
    ],
  },
  {
    nom: "0,25 × 0,25 m",
    types: [
      { nom: "Type 3", poteaux: "P03", barres: "4 HA 14", As: "6,12" },
      { nom: "Type 4", poteaux: "P04 P05", barres: "4 HA 8", As: "1,25" },
    ],
  },
];

const COLONNES = [
  { libelle: "Repère" },
  { libelle: "Section (m)" },
  { libelle: "L₀ (m)", droite: true },
  { libelle: "G (kN)", droite: true },
  { libelle: "Q (kN)", droite: true },
];

const CELLULE = "px-0.5 py-2.5 first:pl-0 last:pr-0 sm:px-3";

export function ApercuNiveau() {
  return (
    <figure
      aria-label="Exemple : un niveau de cinq poteaux et ses types de ferraillage"
      className="overflow-hidden rounded-xl border bg-background shadow-lg"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-6">
        <p className="text-sm font-semibold">
          Bâtiment A · <span className="text-chart-3">Niveau R+1</span>
        </p>
        <span
          className={cn(
            buttonVariants({ variant: "secondary", size: "sm" }),
            "pointer-events-none px-2 sm:px-3",
          )}
        >
          Calculer le niveau
        </span>
      </div>

      <div className="grid lg:grid-cols-[3fr_2fr]">
        <div className="min-w-0 space-y-3 border-b px-4 py-5 sm:p-6 lg:border-r lg:border-b-0">
          <p className="entete-tableau text-muted-foreground">
            Saisie du niveau
          </p>
          <Table className="text-xs sm:text-sm">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                {COLONNES.map(({ libelle, droite }) => (
                  <TableHead
                    key={libelle}
                    className={cn(
                      "entete-tableau text-muted-foreground tracking-normal",
                      CELLULE,
                      droite && "text-right",
                    )}
                  >
                    {libelle}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody className="font-mono">
              {POTEAUX.map(({ repere, section, L0, G, Q }) => (
                <TableRow key={repere} className="hover:bg-transparent">
                  <TableCell className={CELLULE}>{repere}</TableCell>
                  <TableCell className={CELLULE}>{section}</TableCell>
                  <TableCell className={cn(CELLULE, "text-right")}>
                    {L0}
                  </TableCell>
                  <TableCell className={cn(CELLULE, "text-right")}>
                    {G}
                  </TableCell>
                  <TableCell className={cn(CELLULE, "text-right")}>
                    {Q}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="min-w-0 space-y-4 bg-card px-4 py-5 sm:p-6">
          <p className="entete-tableau text-muted-foreground">
            Résultat par section
          </p>
          {SECTIONS.map((section) => (
            <div key={section.nom} className="space-y-2">
              <p className="font-mono text-sm font-bold">{section.nom}</p>
              {section.types.map((type, index) => (
                <div
                  key={type.nom}
                  className="flex items-center justify-between gap-3 rounded-lg border bg-background px-3.5 py-2.5"
                >
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <Badge
                      className={
                        index === 0
                          ? "bg-primary/15 text-chart-4"
                          : "bg-secondary/10 text-secondary"
                      }
                    >
                      {type.nom}
                    </Badge>
                    <span className="info font-mono">{type.poteaux}</span>
                  </div>
                  <div className="info text-right font-mono whitespace-nowrap">
                    <p className="font-bold">{type.barres}</p>
                    <p className="text-muted-foreground">As {type.As} cm²</p>
                  </div>
                </div>
              ))}
            </div>
          ))}
          <span
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "pointer-events-none px-2 sm:px-3",
            )}
          >
            Exporter la note du niveau
          </span>
        </div>
      </div>
    </figure>
  );
}
