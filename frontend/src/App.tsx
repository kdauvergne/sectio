import { AppLayout } from "@/components/layout/AppLayout";
import { Connexion } from "@/pages/Connexion";
import { ReinitialiserMotDePasse } from "@/pages/ResetPassword";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { MotDePasseOublie } from "@/pages/MotDePasseOublie";

import { Accueil } from "@/pages/Accueil";
import { ListeProjets } from "@/pages/ListeProjets";
import { Route, Routes } from "react-router-dom";
import { RouteProtegee } from "@/components/RouteProtegee";
import { Inscription } from "@/pages/Inscription";
import { SaisieNiveau } from "./pages/SaisieNiveau";
import { DetailProjet } from "./pages/DetailProjet";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Accueil />} />

      <Route element={<AuthLayout />}>
        <Route path="/connexion" element={<Connexion />} />
        <Route path="/mot-de-passe-oublie" element={<MotDePasseOublie />} />
        <Route path="/inscription" element={<Inscription />} />
        <Route path="/reset-password" element={<ReinitialiserMotDePasse />} />
      </Route>

      <Route element={<RouteProtegee />}>
        <Route element={<AppLayout />}>
          <Route path="/projets" element={<ListeProjets />} />
          <Route path="/projets/:id" element={<DetailProjet />} />
          <Route path="/niveaux/:niveauId" element={<SaisieNiveau />} />
        </Route>
      </Route>

      <Route path="*" element={<h1 className="p-8">Page introuvable</h1>} />
    </Routes>
  );
}

export default App;
