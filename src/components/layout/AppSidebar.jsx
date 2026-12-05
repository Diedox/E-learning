import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import ProfileEditModal from "../auth/ProfileEditModal.jsx";
import Toast from "../ui/Toast.jsx";

const DEFAULT_AVATAR = "/assets/img/avatar-placeholder.webp";

const navigationByRole = {
  student: [
    { to: "/student/dashboard", label: "Panel", icon: "dashboard" },
    { to: "/student/lesson", label: "Mis lecciones", icon: "auto_stories" },
    { to: "/student/results", label: "Resultados", icon: "quiz" },
  ],
  teacher: [
    { to: "/teacher/dashboard", label: "Panel docente", icon: "dashboard" },
    { to: "/teacher/lessons/new", label: "Editor de lecciones", icon: "edit_document" },
    { to: "/teacher/questions", label: "Preguntas", icon: "quiz" },
    { to: "/teacher/progress", label: "Progreso", icon: "monitoring" },
  ],
};

export default function AppSidebar({ role, className = "" }) {
  const navigation = navigationByRole[role] ?? [];
  const { profile, user, signOut } = useAuth();
  const navigate = useNavigate();

  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState(null);
  const [toast, setToast] = useState(null);

  const displayName = profile?.full_name?.trim() || user?.email || "Usuario";
  const displayEmail = profile?.email || user?.email || "";
  const avatarSrc =
    profile?.avatar_url && profile.avatar_url !== failedAvatarUrl
      ? profile.avatar_url
      : DEFAULT_AVATAR;

  async function handleSignOut() {
    if (isSigningOut) return;

    setIsSigningOut(true);
    setToast(null);

    try {
      const { error } = await signOut();
      if (error) {
        setToast({
          variant: "error",
          message: "No se pudo cerrar sesión. Intenta nuevamente.",
        });
        setIsSigningOut(false);
        return;
      }

      navigate("/login", { replace: true });
    } catch {
      setToast({
        variant: "error",
        message: "No se pudo cerrar sesión. Intenta nuevamente.",
      });
      setIsSigningOut(false);
    }
  }

  return (
    <aside className={`flex w-full flex-col border-b border-outline-variant bg-surface-container-low p-md md:min-h-screen md:w-sidebar-width md:border-b-0 md:border-r ${className}`}>
      <div className="mb-md">
        <p className="font-headline-md text-headline-md font-bold text-primary">LinguaStep A1</p>
        <p className="font-body-md text-sm text-on-surface-variant">
          {role === "teacher" ? "Portal docente" : "Portal estudiante"}
        </p>
      </div>

      <div className="mb-md rounded-xl bg-surface-container-lowest p-sm shadow-sm">
        <div className="flex items-center gap-sm">
          <img
            alt={`Avatar de ${displayName}`}
            className="h-10 w-10 shrink-0 rounded-full object-cover"
            onError={() => {
              if (profile?.avatar_url) {
                setFailedAvatarUrl(profile.avatar_url);
              }
            }}
            referrerPolicy="no-referrer"
            src={avatarSrc}
          />
          <div className="min-w-0 flex-1">
            <p className="truncate font-label-md text-label-md font-bold text-primary">
              {displayName}
            </p>
            {displayEmail && (
              <p className="truncate font-body-md text-xs text-on-surface-variant">
                {displayEmail}
              </p>
            )}
          </div>
        </div>
        <button
          className="mt-sm inline-flex w-full items-center justify-center gap-xs rounded-lg border border-outline-variant px-sm py-xs font-label-md text-xs font-semibold text-primary transition-colors hover:bg-surface-container-high"
          onClick={() => setIsProfileModalOpen(true)}
          type="button"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-base">edit</span>
          Editar perfil
        </button>
      </div>

      {toast && (
        <Toast
          className="mb-md"
          message={toast.message}
          onClose={() => setToast(null)}
          variant={toast.variant}
        />
      )}

      <nav aria-label="Navegación principal" className="flex flex-wrap gap-xs md:flex-col">
        {navigation.map((item) => (
          <NavLink
            className={({ isActive }) =>
              `inline-flex items-center gap-sm rounded-lg px-md py-sm font-label-md text-label-md transition-colors ${isActive ? "bg-secondary-container font-bold text-on-secondary-container" : "text-on-surface-variant hover:bg-surface-container-high"}`
            }
            key={item.to}
            to={item.to}
          >
            <span aria-hidden="true" className="material-symbols-outlined">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-md md:mt-auto">
        <button
          className="inline-flex w-full items-center gap-sm rounded-lg px-md py-sm font-label-md text-label-md text-on-surface-variant transition-colors hover:bg-surface-container-high disabled:cursor-not-allowed disabled:opacity-50"
          disabled={isSigningOut}
          onClick={handleSignOut}
          type="button"
        >
          <span aria-hidden="true" className="material-symbols-outlined">logout</span>
          {isSigningOut ? "Cerrando sesión..." : "Cerrar sesión"}
        </button>
      </div>

      <ProfileEditModal
        onClose={() => setIsProfileModalOpen(false)}
        onSaved={() =>
          setToast({
            variant: "success",
            message: "Perfil actualizado correctamente.",
          })
        }
        open={isProfileModalOpen}
      />
    </aside>
  );
}