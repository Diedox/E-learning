const DEFAULT_AUTH_ERROR = "Ocurrió un error al autenticar. Intenta nuevamente.";

const AUTH_ERROR_RULES = [
  {
    match: (message) => message.includes("invalid login credentials"),
    text: "Correo o contraseña incorrectos.",
  },
  {
    match: (message) => message.includes("user already registered") || message.includes("already been registered"),
    text: "Ya existe una cuenta con este correo.",
  },
  {
    match: (message) => message.includes("email not confirmed"),
    text: "Debes confirmar tu correo antes de iniciar sesión.",
  },
  {
    match: (message) => message.includes("password should be at least"),
    text: "La contraseña debe tener al menos 8 caracteres.",
  },
  {
    match: (message, status) =>
      status === 429 || message.includes("for security purposes") || message.includes("rate limit"),
    text: "Demasiados intentos. Espera un momento y vuelve a intentarlo.",
  },
  {
    match: (message) =>
      message.includes("auth session missing") || message.includes("invalid or has expired"),
    text: "El enlace no es válido o ya expiró. Solicita uno nuevo desde \"¿Olvidaste tu contraseña?\".",
  },
];

/**
 * Traduce un error de Supabase Auth a un mensaje claro en español.
 * @param {unknown} error Error devuelto por Supabase (o cualquier objeto con `message`).
 * @returns {string}
 */
export function getAuthErrorMessage(error) {
  if (!error) return DEFAULT_AUTH_ERROR;

  const message = String(error.message ?? error).toLowerCase();
  const status = error.status;
  const rule = AUTH_ERROR_RULES.find(({ match }) => match(message, status));

  return rule?.text ?? DEFAULT_AUTH_ERROR;
}
