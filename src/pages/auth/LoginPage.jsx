import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthForm from "../../components/auth/AuthForm.jsx";
import Button from "../../components/ui/Button.jsx";
import FormInput from "../../components/ui/FormInput.jsx";
import Modal from "../../components/ui/Modal.jsx";
import Toast from "../../components/ui/Toast.jsx";
import { getDashboardPath } from "../../data/auth.js";
import { useAuth } from "../../hooks/useAuth.js";
import { getAuthErrorMessage } from "../../utils/authErrors.js";

const tabs = [
  { id: "login", label: "Iniciar sesión" },
  { id: "register", label: "Registrarse" },
];

const URL_ERROR_MESSAGES = {
  oauth: "No se pudo completar el inicio de sesión con Google. Intenta nuevamente.",
};

const RESET_SUCCESS_MESSAGE = "Si el correo existe, enviamos un enlace para restablecer tu contraseña.";
const CONFIRM_EMAIL_MESSAGE = "Cuenta creada. Revisa tu correo para confirmarla antes de iniciar sesión.";

function getInitialToast(searchParams) {
  const urlError = searchParams.get("error");
  if (!urlError) return null;

  return {
    variant: "error",
    message: URL_ERROR_MESSAGES[urlError] ?? getAuthErrorMessage(null),
  };
}

function BrandLink({ className = "" }) {
  return (
    <Link className={`flex items-center gap-xs text-primary ${className}`} to="/">
      <span aria-hidden="true" className="material-symbols-outlined text-headline-md">school</span>
      <span className="font-headline-md text-headline-md font-bold">LinguaStep A1</span>
    </Link>
  );
}

function ForgotPasswordModal({ open, onClose, onSent }) {
  const { resetPassword } = useAuth();
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");

  function handleClose() {
    if (isSending) return;
    setError("");
    onClose();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get("email")?.toString().trim();
    if (!email) return;

    setIsSending(true);
    setError("");

    try {
      const { error: resetError } = await resetPassword(email);
      if (resetError) {
        setError(getAuthErrorMessage(resetError));
        return;
      }
      onSent();
    } catch (unexpectedError) {
      setError(getAuthErrorMessage(unexpectedError));
    } finally {
      setIsSending(false);
    }
  }

  return (
    <Modal onClose={handleClose} open={open} title="Recuperar contraseña">
      <form className="space-y-md" onSubmit={handleSubmit}>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Ingresa el correo de tu cuenta y te enviaremos un enlace para crear una nueva contraseña.
        </p>
        <Toast message={error} onClose={() => setError("")} variant="error" />
        <FormInput
          autoComplete="email"
          autoFocus
          id="forgot-password-email"
          label="Correo electrónico"
          name="email"
          placeholder="ejemplo@correo.com"
          required
          type="email"
        />
        <div className="flex justify-end gap-sm">
          <Button disabled={isSending} onClick={handleClose} variant="neutral">
            Cancelar
          </Button>
          <Button disabled={isSending} type="submit">
            {isSending ? "Enviando..." : "Enviar enlace"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState("login");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [toast, setToast] = useState(() => getInitialToast(searchParams));
  const navigate = useNavigate();
  const { user, profile, signIn, signUp, signInWithGoogle } = useAuth();

  // Cuando la sesión y el perfil están resueltos, redirige al dashboard según el rol real.
  useEffect(() => {
    if (user && profile) {
      navigate(getDashboardPath(profile.role), { replace: true });
    }
  }, [user, profile, navigate]);

  function closeToast() {
    setToast(null);
    if (searchParams.has("error")) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete("error");
      setSearchParams(nextParams, { replace: true });
    }
  }

  async function handleSubmit(values) {
    setIsSubmitting(true);
    setToast(null);

    try {
      if (activeTab === "login") {
        const { error } = await signIn({ email: values.email, password: values.password });
        if (error) {
          setToast({ variant: "error", message: getAuthErrorMessage(error) });
        }
        // Si no hay error, el efecto de arriba redirige al dashboard cuando el perfil se carga.
        return;
      }

      const { data, error } = await signUp({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        role: values.role,
      });

      if (error) {
        setToast({ variant: "error", message: getAuthErrorMessage(error) });
        return;
      }

      // Con la protección contra enumeración de correos, Supabase no devuelve error
      // para un correo ya registrado, pero el usuario llega sin identidades.
      if (data?.user && data.user.identities?.length === 0) {
        setToast({ variant: "error", message: getAuthErrorMessage({ message: "User already registered" }) });
        return;
      }

      if (data?.session) {
        navigate(getDashboardPath(values.role), { replace: true });
        return;
      }

      // Confirmación de correo activada: no hay sesión hasta que el usuario confirme.
      setActiveTab("login");
      setToast({ variant: "success", message: CONFIRM_EMAIL_MESSAGE });
    } catch (unexpectedError) {
      setToast({ variant: "error", message: getAuthErrorMessage(unexpectedError) });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleAuth() {
    setIsSubmitting(true);
    setToast(null);

    try {
      const { error } = await signInWithGoogle();
      if (error) {
        setToast({ variant: "error", message: getAuthErrorMessage(error) });
        setIsSubmitting(false);
      }
      // Sin error, el navegador redirige a Google automáticamente.
    } catch (unexpectedError) {
      setToast({ variant: "error", message: getAuthErrorMessage(unexpectedError) });
      setIsSubmitting(false);
    }
  }

  function handleResetSent() {
    setShowForgotPassword(false);
    setToast({ variant: "success", message: RESET_SUCCESS_MESSAGE });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface p-md text-on-surface md:p-lg">
      <div className="card-shadow flex w-full max-w-container-max flex-col overflow-hidden rounded-xl bg-surface-container-lowest md:min-h-[700px] md:flex-row">
        <div className="relative hidden flex-col items-center justify-center bg-surface-container-low p-xl md:flex md:w-1/2">
          <BrandLink className="absolute left-md top-md" />
          <div className="relative mb-lg flex aspect-square w-full max-w-[400px] items-center justify-center overflow-hidden rounded-full bg-secondary-container/20">
            <img
              alt="Estudiante practicando con tarjetas de vocabulario"
              className="h-full w-full object-cover p-md"
              src="/assets/img/home-hero.webp"
            />
          </div>
          <div className="max-w-md text-center">
            <h1 className="mb-md font-headline-lg text-headline-lg text-primary">Bridge the gap to fluency.</h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant">
              Aprende inglés paso a paso, con lecciones pensadas para principiantes absolutos. Empieza hoy.
            </p>
          </div>
        </div>

        <div className="flex w-full flex-col justify-center bg-surface-container-lowest p-lg md:w-1/2 md:p-xl">
          <BrandLink className="mb-xl justify-center md:hidden" />

          <div
            aria-label="Acceso a la cuenta"
            className="mx-auto mb-xl flex w-full max-w-sm border-b border-outline-variant"
            role="tablist"
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;

              return (
                <button
                  aria-controls="auth-panel"
                  aria-selected={isActive}
                  className={`-mb-px flex-1 border-b-2 py-sm font-label-md text-label-md transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${isActive ? "border-secondary font-bold text-secondary" : "border-transparent text-on-surface-variant hover:text-secondary"}`}
                  disabled={isSubmitting}
                  id={`tab-${tab.id}`}
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  role="tab"
                  type="button"
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {toast && (
            <div className="mx-auto mb-md w-full max-w-sm">
              <Toast message={toast.message} onClose={closeToast} variant={toast.variant} />
            </div>
          )}

          <div aria-labelledby={`tab-${activeTab}`} id="auth-panel" role="tabpanel">
            <AuthForm
              isSubmitting={isSubmitting}
              key={activeTab}
              mode={activeTab}
              onForgotPassword={() => setShowForgotPassword(true)}
              onGoogleAuth={handleGoogleAuth}
              onSubmit={handleSubmit}
            />
          </div>
        </div>
      </div>

      <ForgotPasswordModal
        onClose={() => setShowForgotPassword(false)}
        onSent={handleResetSent}
        open={showForgotPassword}
      />
    </div>
  );
}
