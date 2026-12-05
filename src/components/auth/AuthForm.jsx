import { useState } from "react";
import Button from "../ui/Button.jsx";
import FormInput from "../ui/FormInput.jsx";

const MIN_PASSWORD_LENGTH = 8;

const copyByMode = {
  login: {
    title: "Bienvenido de nuevo",
    description: "Por favor, ingresa tus datos para continuar.",
    submitLabel: "Ingresar",
    loadingLabel: "Ingresando...",
  },
  register: {
    title: "Crear cuenta",
    description: "Comienza tu viaje de aprendizaje hoy mismo.",
    submitLabel: "Registrarse",
    loadingLabel: "Creando cuenta...",
  },
};

const roleOptions = [
  {
    value: "student",
    label: "Estudiante",
    description: "Quiero aprender inglés",
    icon: "school",
  },
  {
    value: "teacher",
    label: "Docente",
    description: "Quiero enseñar y crear lecciones",
    icon: "co_present",
  },
];

function validate(mode, values) {
  const errors = {};

  if (mode === "register") {
    if (!values.fullName?.trim()) {
      errors.fullName = "Ingresa tu nombre completo.";
    }
    if (values.password.length < MIN_PASSWORD_LENGTH) {
      errors.password = `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`;
    }
    if (values.password !== values.confirmPassword) {
      errors.confirmPassword = "Las contraseñas no coinciden.";
    }
  }

  return errors;
}

function GoogleIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 48 48">
      <path
        d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
        fill="#FFC107"
      />
      <path
        d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"
        fill="#FF3D00"
      />
      <path
        d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
        fill="#4CAF50"
      />
      <path
        d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
        fill="#1976D2"
      />
    </svg>
  );
}

function RoleSelector({ disabled }) {
  return (
    <fieldset disabled={disabled}>
      <legend className="form-label font-label-md text-label-md">¿Cómo usarás LinguaStep?</legend>
      <div className="mt-xs grid grid-cols-2 gap-sm">
        {roleOptions.map((option) => (
          <label className="cursor-pointer" key={option.value}>
            <input
              className="peer sr-only"
              defaultChecked={option.value === "student"}
              name="role"
              type="radio"
              value={option.value}
            />
            <span className="flex h-full flex-col items-center gap-xs rounded-lg border-2 border-outline-variant bg-surface-container-lowest p-sm text-center text-on-surface-variant transition-colors hover:border-secondary peer-checked:border-secondary peer-checked:bg-secondary-container/20 peer-checked:text-secondary peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-secondary peer-disabled:cursor-not-allowed peer-disabled:opacity-50">
              <span aria-hidden="true" className="material-symbols-outlined">{option.icon}</span>
              <span className="font-label-md text-label-md font-bold">{option.label}</span>
              <span className="font-body-md text-xs text-on-surface-variant">{option.description}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function AuthForm({
  mode = "login",
  onSubmit,
  isSubmitting = false,
  onGoogleAuth,
  onForgotPassword,
}) {
  const [errors, setErrors] = useState({});
  const isRegister = mode === "register";
  const copy = copyByMode[mode] ?? copyByMode.login;

  function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    const formData = new FormData(event.currentTarget);
    const values = Object.fromEntries(formData.entries());
    const validationErrors = validate(mode, values);

    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    onSubmit?.(values);
  }

  return (
    <div className="mx-auto w-full max-w-sm">
      <h2 className="mb-sm font-headline-md text-headline-md text-primary">{copy.title}</h2>
      <p className="mb-lg font-body-md text-body-md text-on-surface-variant">{copy.description}</p>

      <form aria-busy={isSubmitting} className="space-y-md" onSubmit={handleSubmit}>
        {isRegister && (
          <FormInput
            autoComplete="name"
            error={errors.fullName}
            id={`${mode}-full-name`}
            label="Nombre completo"
            name="fullName"
            placeholder="Tu nombre"
            required
            type="text"
          />
        )}
        <FormInput
          autoComplete="email"
          id={`${mode}-email`}
          label="Correo electrónico"
          name="email"
          placeholder="ejemplo@correo.com"
          required
          type="email"
        />
        <div>
          <FormInput
            autoComplete={isRegister ? "new-password" : "current-password"}
            error={errors.password}
            id={`${mode}-password`}
            label="Contraseña"
            name="password"
            placeholder={isRegister ? `Mínimo ${MIN_PASSWORD_LENGTH} caracteres` : "••••••••"}
            required
            type="password"
          />
          {!isRegister && (
            <button
              className="mt-xs inline-block font-label-md text-label-md text-secondary hover:underline disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isSubmitting}
              onClick={onForgotPassword}
              type="button"
            >
              ¿Olvidaste tu contraseña?
            </button>
          )}
        </div>
        {isRegister && (
          <FormInput
            autoComplete="new-password"
            error={errors.confirmPassword}
            id={`${mode}-confirm-password`}
            label="Confirmar contraseña"
            name="confirmPassword"
            placeholder="Repite la contraseña"
            required
            type="password"
          />
        )}

        {isRegister && <RoleSelector disabled={isSubmitting} />}

        <Button className="w-full" disabled={isSubmitting} type="submit">
          {isSubmitting ? copy.loadingLabel : copy.submitLabel}
          {!isRegister && !isSubmitting && (
            <span aria-hidden="true" className="material-symbols-outlined text-sm">arrow_forward</span>
          )}
        </Button>

        <div className="flex items-center gap-sm" role="separator">
          <span className="h-px flex-1 bg-outline-variant" />
          <span className="font-body-md text-sm text-on-surface-variant">o continúa con</span>
          <span className="h-px flex-1 bg-outline-variant" />
        </div>

        <button
          className="inline-flex w-full items-center justify-center gap-sm rounded-lg border border-outline-variant bg-surface-container-lowest px-md py-sm font-label-md text-label-md font-bold text-on-surface transition-colors hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary disabled:cursor-not-allowed disabled:opacity-50"
          disabled={isSubmitting}
          onClick={() => onGoogleAuth?.()}
          type="button"
        >
          <GoogleIcon />
          Continuar con Google
        </button>

        {isRegister && (
          <p className="text-center font-body-md text-sm text-on-surface-variant">
            Al registrarte, aceptas nuestros{" "}
            <a className="text-secondary hover:underline" href="#">Términos</a> y{" "}
            <a className="text-secondary hover:underline" href="#">Privacidad</a>.
          </p>
        )}
      </form>
    </div>
  );
}
