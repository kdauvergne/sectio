import { useSearchParams } from "react-router-dom";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { EnteteAuth } from "@/components/layout/EnteteAuth";

import { EyeIcon, EyeOffIcon } from "lucide-react";

import { resetPassword } from "@/api/auth";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { schemaNouveauMotDePasse } from "@/schemas/auth";
import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { Link } from "react-router-dom";

export function ReinitialiserMotDePasse() {
  const [searchParams] = useSearchParams();
  const uid = searchParams.get("uid");
  const token = searchParams.get("token");

  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
    useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [erreurServeur, setErreurServeur] = useState<string | null>(null);

  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };

  const toggleConfirmPasswordVisibility = () => {
    setIsConfirmPasswordVisible(!isConfirmPasswordVisible);
  };

  const formResetPwd = useForm({
    defaultValues: { new_password: "", confirmPassword: "" },
    validators: { onSubmit: schemaNouveauMotDePasse },
    onSubmit: async ({ value }) => {
      if (!uid || !token) return;

      setErreurServeur(null);
      try {
        await resetPassword({
          uid: uid,
          token: token,
          new_password: value.new_password,
        });
        setIsSubmitted(true);
      } catch {
        setErreurServeur("Une erreur est survenue. Réessayez.");
      }
    },
  });

  if (!uid || !token) {
    return (
      <Alert variant="destructive">
        <AlertDescription>
          Ce lien de réinitialisation est incomplet ou invalide.{" "}
          <Link to="/mot-de-passe-oublie" className="font-medium underline">
            Redemandez un lien.
          </Link>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <>
      <EnteteAuth titre="Réinitialisez votre mot de passe">
        Choisissez un nouveau mot de passe, 12 caractères minimum.
      </EnteteAuth>
      {isSubmitted ? (
        <Alert className="bg-green-50 text-green-800 dark:bg-green-900 dark:text-green-300">
          <AlertDescription>
            Votre mot de passe a bien été réinitialisé. Vous pouvez maintenant{" "}
            <Link to="/connexion" className="font-medium underline">
              accéder à votre compte
            </Link>{" "}
            avec vos identifiants.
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
            <formResetPwd.Field name="new_password">
              {(field) => {
                const estInvalide =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={estInvalide}>
                    <FieldLabel htmlFor={field.name}>
                      Nouveau mot de passe
                    </FieldLabel>
                    <div className="relative">
                      <Input
                        id={field.name}
                        name={field.name}
                        placeholder="••••••••••••••••"
                        type={isPasswordVisible ? "text" : "password"}
                        autoComplete="new-password"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={estInvalide}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground absolute top-0 right-0 h-full px-3 py-2"
                        onClick={togglePasswordVisibility}
                      >
                        {isPasswordVisible ? (
                          <EyeOffIcon className="h-4 w-4" />
                        ) : (
                          <EyeIcon className="h-4 w-4" />
                        )}
                        <span className="sr-only">
                          Afficher le mot de passe
                        </span>
                      </Button>
                    </div>
                    {estInvalide && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </formResetPwd.Field>
            <formResetPwd.Field name="confirmPassword">
              {(field) => {
                const estInvalide =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={estInvalide}>
                    <FieldLabel htmlFor={field.name}>
                      Confirmer le mot de passe
                    </FieldLabel>
                    <div className="relative">
                      <Input
                        id={field.name}
                        name={field.name}
                        placeholder="••••••••••••••••"
                        type={isConfirmPasswordVisible ? "text" : "password"}
                        autoComplete="new-password"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={estInvalide}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground absolute top-0 right-0 h-full px-3 py-2"
                        onClick={toggleConfirmPasswordVisibility}
                      >
                        {isConfirmPasswordVisible ? (
                          <EyeOffIcon className="h-4 w-4" />
                        ) : (
                          <EyeIcon className="h-4 w-4" />
                        )}
                        <span className="sr-only">
                          Afficher la confirmation du mot de passe
                        </span>
                      </Button>
                    </div>
                    {estInvalide && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </formResetPwd.Field>
          </FieldGroup>
          {erreurServeur && (
            <p role="alert" className="text-destructive text-sm">
              {erreurServeur}
            </p>
          )}
          <Button type="submit" className="w-full mt-5">
            Réinitialiser le mot de passe
          </Button>
        </form>
      )}
      <FieldDescription className="text-center">
        <Link to="/connexion">Retour à la connexion</Link>
      </FieldDescription>
    </>
  );
}
