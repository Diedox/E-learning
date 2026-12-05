export default function AuthLoadingScreen({ message = "Verificando sesión..." }) {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className="flex min-h-screen items-center justify-center bg-surface p-md text-on-surface"
      role="status"
    >
      <div className="flex flex-col items-center gap-sm rounded-xl bg-surface-container-lowest p-lg text-center shadow-sm">
        <span
          aria-hidden="true"
          className="h-10 w-10 animate-spin rounded-full border-4 border-secondary-container border-t-secondary"
        />
        <p className="font-label-md text-label-md text-primary">{message}</p>
      </div>
    </div>
  );
}
