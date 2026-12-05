import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../../components/ui/Button.jsx";
import FormInput from "../../components/ui/FormInput.jsx";
import Toast from "../../components/ui/Toast.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import { getAuthErrorMessage } from "../../utils/authErrors.js";

const MIN_PASSWORD_LENGTH = 8;
const REDIRECT_DELAY_MS = 2000;

function validate(values) {
  const errors = {};

  if (values.newPassword.length < MIN_PASSWORD_LENGTH) {
    errors.newPassword = `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  }
  if (values.newPassword !== values.confirmPassword) {
    errors.confirmPassword = "Las contraseñas no coinciden.";
  }

  return errors;
}

export default function ResetPasswordPage() {
  const { session, loading, updatePassword, signOut } = useAuth();
  const navigate = useNavigate();
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [toast, setToast] = useState(null);

  // Tras actualizar la contraseña, redirige a /login después de unos segundos.
  useEffect(() => {
    if (!isDone) return undefined;

    const timeoutId = setTimeout(() => navigate("/login", { replace: true }), REDIRECT_DELAY_MS);
    return () => clearTimeout(timeoutId);
  }, [isDone, navigate]);

  const hasInvalidLink = !loading && !session && !isDone;

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    const formData = new FormData(event.currentTarget);
    const values = Object.fromEntries(formData.entries());
    const validationErrors = validate(values);

    setErrors(validationErrors);
    setToast(null);
    if (Object.keys(validationErrors).length > 0) return;

    setIsSubmitting(true);

    try {
      const { error } = await updatePassword(values.newPassword);
      if (error) {
        setToast({ variant: "error", message: getAuthErrorMessage(error) });
        return;
      }

      // Cerramos la sesión de recuperación para que el usuario ingrese con su nueva contraseña.
      await signOut();
      setIsDone(true);
      setToast({
        variant: "success",
        message: "Tu contraseña se actualizó correctamente. Te llevaremos a iniciar sesión...",
      });
    } catch (unexpectedError) {
      setToast({ variant: "error", message: getAuthErrorMessage(unexpectedError) });
    } finally {
      setIsSubmitting(false);
    }
  }

  const isFormDisabled = isSubmitting || isDone || loading || hasInvalidLink;

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface p-md text-on-surface md:p-lg">
      <div className="card-shadow w-full max-w-md rounded-xl bg-surface-container-lowest p-lg md:p-xl">
        <Link className="mb-xl flex items-center justify-center gap-xs text-primary" to="/">
          <span aria-hidden="true" className="material-symbols-outlined text-headline-md">school</span>
          <span className="font-headline-md text-headline-md font-bold">LinguaStep A1</span>
        </Link>

        <h1 className="mb-sm font-headline-md text-headline-md text-primary">Crea una nueva contraseña</h1>
        <p className="mb-lg font-body-md text-body-md text-on-surface-variant">
          Elige una contraseña segura de al menos {MIN_PASSWORD_LENGTH} caracteres.
        </p>

        {hasInvalidLink && (
          <Toast
            className="mb-md"
            message={getAuthErrorMessage({ message: "Auth session missing" })}
            variant="error"
          />
        )}

        {toast && (
          <Toast
            className="mb-md"
            message={toast.message}
            onClose={isDone ? undefined : () => setToast(null)}
            variant={toast.variant}
          />
        )}

        <form aria-busy={isSubmitting} className="space-y-md" onSubmit={handleSubmit}>
          <FormInput
            autoComplete="new-password"
            disabled={isFormDisabled}
            error={errors.newPassword}
            id="reset-new-password"
            label="Nueva contraseña"
            name="newPassword"
            placeholder={`Mínimo ${MIN_PASSWORD_LENGTH} caracteres`}
            required
            type="password"
          />
          <FormInput
            autoComplete="new-password"
            disabled={isFormDisabled}
            error={errors.confirmPassword}
            id="reset-confirm-password"
            label="Confirmar nueva contraseña"
            name="confirmPassword"
            placeholder="Repite la contraseña"
            required
            type="password"
          />

          <Button className="w-full" disabled={isFormDisabled} type="submit">
            {isSubmitting ? "Guardando..." : "Guardar nueva contraseña"}
          </Button>
        </form>

        <p className="mt-md text-center">
          <Link className="font-label-md text-label-md text-secondary hover:underline" to="/login">
            Ir a iniciar sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
