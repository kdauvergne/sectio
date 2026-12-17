import { FileDown, Layers, Table2 } from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import { ApercuNiveau } from "@/components/accueil/ApercuNiveau";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

const FONCTIONNALITES = [
  {
    icone: Table2,
    titre: "Un niveau, une grille",
    texte:
      "Repère, section, longueur et charges de tous les poteaux du niveau, saisis comme dans un tableur.",
  },
  {
    icone: Layers,
    titre: "Types par section",
    texte:
      "Les poteaux sont regroupés par section ; Sectio propose les types de ferraillage, l'ingénieur décide.",
  },
  {
    icone: FileDown,
    titre: "Note de calcul PDF",
    texte:
      "Hypothèses, calculs et ferraillage de chaque type, réunis dans un document.",
  },
];

export function Accueil() {
  const { utilisateur, chargementInitial } = useAuth();

  // Évite d'afficher la page un instant à un utilisateur déjà connecté.
  if (chargementInitial) return null;
  if (utilisateur) return <Navigate to="/projets" replace />;

  return (
    <div className="min-h-svh">
      <div className="border-b bg-card">
        <header className="mx-auto flex max-w-292 items-center justify-between gap-4 px-6 py-3.5 sm:py-5">
          <Link
            to="/"
            className="flex items-center gap-2 text-xl font-extrabold hover:text-secondary"
          >
            <span className="size-3.5 rounded-[3px] bg-primary" />
            Sectio
          </Link>
          <nav className="flex items-center gap-2">
            <a
              href="#fonctionnalites"
              className="mr-4 hidden text-sm font-medium hover:underline sm:block"
            >
              Fonctionnalités
            </a>
            <Button
              asChild
              variant="outline"
              className="hidden px-3 min-[360px]:inline-flex sm:px-4"
            >
              <Link to="/connexion">Connexion</Link>
            </Button>
            <Button asChild className="px-3 sm:px-4">
              <Link to="/inscription">Créer un compte</Link>
            </Button>
          </nav>
        </header>

        <section className="mx-auto flex max-w-292 flex-col gap-6 px-6 pt-14 pb-26 sm:gap-8 sm:pt-24 sm:pb-28">
          <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
            Eurocode 2 · Méthode simplifiée · Poteaux béton armé
          </p>
          <h1 className="titre-vitrine">
            Un niveau entier.
            <br />
            <span className="text-muted-foreground">
              Une saisie. <br className="sm:hidden" />
              Une note de calcul.
            </span>
          </h1>
          <p className="max-w-155 text-lg text-muted-foreground">
            Saisissez tous les poteaux d'un niveau dans une grille. Sectio les
            regroupe par section, propose les types de ferraillage et produit la
            note de calcul.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Button asChild size="lg">
              <Link to="/inscription">Créer un compte</Link>
            </Button>
            <Link to="/connexion" className="font-medium underline">
              J'ai déjà un compte
            </Link>
          </div>
        </section>
      </div>

      <main className="mx-auto max-w-292 space-y-24 px-6 pb-24">
        <div className="-mt-16">
          <ApercuNiveau />
        </div>

        <section id="fonctionnalites" className="scroll-mt-8 space-y-10">
          <h2 className="text-3xl font-bold tracking-tight">
            Pensé pour le niveau, pas pour le poteau isolé.
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {FONCTIONNALITES.map(({ icone: Icone, titre, texte }) => (
              <div key={titre} className="space-y-3 rounded-xl border p-6">
                <Icone
                  aria-hidden
                  strokeWidth={1.75}
                  className="text-primary"
                />
                <h3 className="text-lg font-bold">{titre}</h3>
                <p className="text-sm text-muted-foreground">{texte}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-secondary px-6 py-8 text-secondary-foreground sm:p-12">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold">Calculez votre premier niveau.</h2>
            <p className="opacity-75">
              Poteaux rectangulaires et circulaires, méthode simplifiée de
              l'Eurocode 2.
            </p>
          </div>
          <Button asChild size="lg">
            <Link to="/inscription">Créer un compte</Link>
          </Button>
        </section>
      </main>

      <footer className="border-t">
        <div className="info mx-auto flex max-w-292 flex-wrap justify-between gap-x-8 gap-y-3 px-6 py-5 text-muted-foreground">
          <span className="font-mono">Eurocode 2 · Méthode simplifiée</span>
          <span>© 2026 Sectio</span>
        </div>
      </footer>
    </div>
  );
}
