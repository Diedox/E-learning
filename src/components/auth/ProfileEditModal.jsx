import { useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import Button from "../ui/Button.jsx";
import FormInput from "../ui/FormInput.jsx";
import Modal from "../ui/Modal.jsx";
import Toast from "../ui/Toast.jsx";

const MIN_NAME_LENGTH = 2;

function ProfileEditForm({ email, initialName, onClose, onSaved }) {
  const { updateProfile } = useAuth();
  const [fullName, setFullName] = useState(initialName);
  const [fieldError, setFieldError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSaving) return;

    const trimmedName = fullName.trim();
    if (trimmedName.length < MIN_NAME_LENGTH) {
      setFieldError(`Ingresa un nombre de al menos ${MIN_NAME_LENGTH} caracteres.`);
      return;
    }

    setFieldError("");
    setSubmitError("");
    setIsSaving(true);

    try {
      const { error } = await updateProfile({ full_name: trimmedName });
      if (error) {
        setSubmitError("No se pudo actualizar tu perfil. Intenta nuevamente.");
        return;
      }

      onSaved?.();
      onClose?.();
    } catch {
      setSubmitError("No se pudo actualizar tu perfil. Intenta nuevamente.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className="space-y-md" onSubmit={handleSubmit}>
      <Toast message={submitError} onClose={() => setSubmitError("")} variant="error" />

      <FormInput
        disabled
        id="profile-email"
        label="Correo electrónico"
        readOnly
        type="email"
        value={email}
      />

      <FormInput
        autoComplete="name"
        autoFocus
        disabled={isSaving}
        error={fieldError}
        id="profile-full-name"
        label="Nombre completo"
        name="full_name"
        onChange={(event) => {
          setFullName(event.target.value);
          if (fieldError) setFieldError("");
        }}
        placeholder="Tu nombre completo"
        required
        type="text"
        value={fullName}
      />

      <div className="flex justify-end gap-sm">
        <Button disabled={isSaving} onClick={onClose} variant="neutral">
          Cancelar
        </Button>
        <Button disabled={isSaving} type="submit">
          {isSaving ? "Guardando..." : "Guardar cambios"}
        </Button>
      </div>
    </form>
  );
}

export default function ProfileEditModal({ open, onClose, onSaved }) {
  const { profile, user } = useAuth();
  const email = profile?.email || user?.email || "";
  const initialName = profile?.full_name || "";

  return (
    <Modal onClose={onClose} open={open} title="Editar perfil">
      {open && (
        <ProfileEditForm
          email={email}
          initialName={initialName}
          onClose={onClose}
          onSaved={onSaved}
        />
      )}
    </Modal>
  );
}
