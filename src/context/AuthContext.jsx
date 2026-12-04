import { useCallback, useEffect, useState } from "react";
import { AuthContext } from "../hooks/useAuth.js";
import { supabase } from "../lib/supabaseClient.js";
import {
  getProfile,
  resetPassword,
  signIn,
  signInWithGoogle,
  signOut,
  signUp,
  updatePassword,
  updateProfile as updateProfileService,
} from "../services/authService.js";

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (currentUser) => {
    if (!currentUser) {
      setProfile(null);
      return;
    }

    let { data } = await getProfile(currentUser.id);

    // Reintento único tras 300ms por si el trigger SQL aún está creando el perfil
    if (!data) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      const retry = await getProfile(currentUser.id);
      data = retry.data;
    }

    if (data) {
      setProfile(data);
    } else {
      // Fallback desde user_metadata si aún no existe fila en profiles
      setProfile({
        id: currentUser.id,
        email: currentUser.email ?? "",
        full_name: currentUser.user_metadata?.full_name ?? "",
        avatar_url: currentUser.user_metadata?.avatar_url ?? null,
        role: currentUser.user_metadata?.role ?? "student",
      });
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function initSession() {
      const { data } = await supabase.auth.getSession();
      if (!isMounted) return;

      const initialSession = data.session ?? null;
      const initialUser = initialSession?.user ?? null;

      setSession(initialSession);
      setUser(initialUser);
      await loadProfile(initialUser);

      if (isMounted) {
        setLoading(false);
      }
    }

    initSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return;

      const nextUser = nextSession?.user ?? null;
      setSession(nextSession ?? null);
      setUser(nextUser);

      loadProfile(nextUser).finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const updateProfile = useCallback(
    async (updates) => {
      if (!user) {
        return { data: null, error: new Error("No hay usuario autenticado") };
      }

      const { data, error } = await updateProfileService(user.id, updates);
      if (!error && data) {
        setProfile(data);
      }
      return { data, error };
    },
    [user]
  );

  const value = {
    user,
    session,
    profile,
    loading,
    isAuthenticated: Boolean(user),
    role: profile?.role ?? user?.user_metadata?.role ?? null,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
    resetPassword,
    updatePassword,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}