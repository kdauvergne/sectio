import { EnteteAuth } from "@/components/layout/EnteteAuth";
import { Button } from "@/components/ui/button";

import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { schemaConnexion } from "@/schemas/auth";
import { useForm } from "@tanstack/react-form";
import { isAxiosError } from "axios";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export function Connexion() {
  const { seConnecter } = useAuth();
  const navigate = useNavigate();
  const emplacement = useLocation();
  const [erreurServeur, setErreurServeur] = useState<string | null>(null);

  const destination =
    (emplacement.state as { de?: string } | null)?.de ?? "/projets";

  const formConnexion = useForm({
    defaultValues: { email: "", password: "" },
    validators: { onSubmit: schemaConnexion },
    onSubmit: async ({ value }) => {
      setErreurServeur(null);
      try {
        await seConnecter(value.email, value.password);
        navigate(destination, { replace: true });
      } catch (erreur) {
        setErreurServeur(
          isAxiosError(erreur) && erreur.response?.status === 429
            ? "Trop de tentatives. Réessayez dans une minute."
            : "E-mail ou mot de passe incorrect.",
        );
      }
    },
  });

  return (
    <>
      <EnteteAuth titre="Connectez-vous à Sectio">
        Pas encore de compte ? <Link to="/inscription">Inscrivez-vous</Link>
      </EnteteAuth>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          formConnexion.handleSubmit();
        }}
      >
        <FieldGroup>
          <formConnexion.Field
            name="email"
            children={(field) => {
              const estInvalide =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={estInvalide}>
                  <FieldLabel htmlFor={field.name}>Adresse e-mail</FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    type="email"
                    autoComplete="email"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={estInvalide}
                  />
                  {estInvalide && (
                    <FieldError errors={field.state.meta.errors} />
                  )}
                </Field>
              );
            }}
          />
          <formConnexion.Field
            name="password"
            children={(field) => {
              const estInvalide =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={estInvalide}>
                  <div className="flex items-center justify-between gap-2">
                    <FieldLabel htmlFor={field.name}>Mot de passe</FieldLabel>
                    <Link
                      to="/mot-de-passe-oublie"
                      className="text-sm hover:underline"
                    >
                      Mot de passe oublié ?
                    </Link>
                  </div>
                  <Input
                    id={field.name}
                    name={field.name}
                    type="password"
                    autoComplete="current-password"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={estInvalide}
                  />
                  {estInvalide && (
                    <FieldError errors={field.state.meta.errors} />
                  )}
                </Field>
              );
            }}
          />
          {erreurServeur && (
            <p role="alert" className="text-destructive text-sm">
              {erreurServeur}
            </p>
          )}
          <formConnexion.Subscribe
            selector={(etat) => etat.isSubmitting}
            children={(envoiEnCours) => (
              <Button
                type="submit"
                className="w-full cursor-pointer"
                disabled={envoiEnCours}
              >
                {envoiEnCours ? "Connexion..." : "Se connecter"}
              </Button>
            )}
          />
        </FieldGroup>
      </form>
    </>
  );
}
