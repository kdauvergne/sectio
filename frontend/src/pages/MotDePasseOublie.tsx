import { demandeResetPwd } from "@/api/auth";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { EnteteAuth } from "@/components/layout/EnteteAuth";
import { schemaResetPwd } from "@/schemas/auth";
import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";

import { Input } from "@/components/ui/input";

export function MotDePasseOublie() {
  const [erreurServeur, setErreurServeur] = useState<string | null>(null);

  const formResetPwd = useForm({
    defaultValues: { email: "" },
    validators: { onSubmit: schemaResetPwd },
    onSubmit: async ({ value }) => {
      setErreurServeur(null);
      try {
        await demandeResetPwd(value.email);
        setIsSubmitted(true);
      } catch {
        setErreurServeur("Une erreur est survenue. Réessayez.");
      }
    },
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  return (
    <>
      <EnteteAuth titre="Mot de passe oublié">
        Indiquez l'e-mail de votre compte, nous vous enverrons un lien de
        réinitialisation.
      </EnteteAuth>
      {isSubmitted ? (
        <Alert className="bg-green-50 text-green-800 dark:bg-green-900 dark:text-green-300">
          <AlertDescription>
            Votre demande de réinitialisation a bien été envoyé. Si votre email
            correspond à un compte utilisateur, vous avez reçu un lien
            cliquable. Vérifiez vos spams.
          </AlertDescription>
        </Alert>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            formResetPwd.handleSubmit();
          }}
        >
          <FieldGroup>
            <formResetPwd.Field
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

            {erreurServeur && (
              <p role="alert" className="text-destructive text-sm">
                {erreurServeur}
              </p>
            )}

            <formResetPwd.Subscribe
              selector={(etat) => etat.isSubmitting}
              children={(envoiEnCours) => (
                <Button
                  type="submit"
                  className="w-full cursor-pointer"
                  disabled={envoiEnCours}
                >
                  {envoiEnCours
                    ? "Chargement..."
                    : "Envoyer la demande de réinitialisation"}
                </Button>
              )}
            />
          </FieldGroup>
        </form>
      )}
      <FieldDescription className="text-center">
        <Link to="/connexion">Retour à la connexion</Link>
      </FieldDescription>
    </>
  );
}
