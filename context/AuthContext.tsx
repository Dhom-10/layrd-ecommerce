"use client";

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import { supabase } from "@/lib/supabase";

export interface AppUser {
  id: string;
  email: string;
  name: string;
  role: "customer" | "admin" | "wholesale";
  company?: string;
  phone: string;
  address: string;
}

interface AuthContextType {
  user: AppUser | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<{ user?: AppUser; error?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ user?: AppUser; error?: string; needsConfirm?: boolean }>;
  logout: () => Promise<void>;
  updateUser: (changes: Partial<Pick<AppUser, "name" | "phone" | "address">>) => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function loadProfile(id: string, email: string): Promise<AppUser> {
  const { data } = await supabase.from("profiles").select("full_name, business_name, role, phone, address").eq("id", id).maybeSingle();
  return {
    id,
    email,
    name: data?.full_name ?? email.split("@")[0],
    role: (data?.role as AppUser["role"]) ?? "customer",
    company: data?.business_name ?? undefined,
    phone: data?.phone ?? "",
    address: data?.address ?? "",
  };
}

/** Real accounts, stored in Supabase Auth. Roles come from public.profiles. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    const s = data.session;
    setUser(s ? await loadProfile(s.user.id, s.user.email ?? "") : null);
    setReady(true);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial session load from Supabase
    refresh();
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") setUser(null);
    });
    return () => data.subscription.unsubscribe();
  }, [refresh]);

  async function login(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error || !data.user) return { error: error?.message === "Email not confirmed" ? "Please confirm your email first (check your inbox)." : "Invalid email or password" };
    const u = await loadProfile(data.user.id, data.user.email ?? "");
    setUser(u);
    return { user: u };
  }

  async function register(name: string, email: string, password: string) {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { full_name: name }, emailRedirectTo: typeof window !== "undefined" ? `${window.location.origin}/login` : undefined },
    });
    if (error) return { error: error.message };
    if (!data.session) return { needsConfirm: true };
    const u = await loadProfile(data.user!.id, data.user!.email ?? "");
    setUser(u);
    return { user: u };
  }

  async function logout() {
    await supabase.auth.signOut();
    setUser(null);
  }

  async function updateUser(changes: Partial<Pick<AppUser, "name" | "phone" | "address">>) {
    if (!user) return "Not signed in";
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: changes.name ?? user.name, phone: changes.phone ?? user.phone, address: changes.address ?? user.address })
      .eq("id", user.id);
    if (error) return error.message;
    setUser({ ...user, ...changes });
    return null;
  }

  return <AuthContext.Provider value={{ user, ready, login, register, logout, updateUser }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside an AuthProvider");
  return ctx;
}
