"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Customer } from "@/types/models";
import { customers as seedCustomers } from "@/lib/data";

/**
 * Front-end only auth for the demo. Accounts are kept in localStorage so a new
 * sign-up survives a refresh. Replace with real API calls when the backend is ready.
 */
interface AuthContextType {
  user: Customer | null;
  ready: boolean;
  login: (email: string, password: string) => Customer | null;
  register: (name: string, email: string, password: string) => { user?: Customer; error?: string };
  logout: () => void;
  updateUser: (changes: Partial<Pick<Customer, "name" | "phone" | "address">>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USERS_KEY = "layrd-users";
const SESSION_KEY = "layrd-session";

function readUsers(): Customer[] {
  try {
    const saved = localStorage.getItem(USERS_KEY);
    const extra: Customer[] = saved ? JSON.parse(saved) : [];
    return [...seedCustomers, ...extra.filter((u) => !seedCustomers.some((s) => s.email === u.email))];
  } catch {
    return [...seedCustomers];
  }
}

function writeUsers(users: Customer[]) {
  try {
    const extra = users.filter((u) => !seedCustomers.some((s) => s.email === u.email));
    localStorage.setItem(USERS_KEY, JSON.stringify(extra));
  } catch {
    // ignore
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Customer | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- localStorage is only available after mount */
    try {
      const email = localStorage.getItem(SESSION_KEY);
      if (email) setUser(readUsers().find((u) => u.email === email) ?? null);
    } catch {
      // ignore
    }
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  function startSession(u: Customer) {
    setUser(u);
    try {
      localStorage.setItem(SESSION_KEY, u.email);
    } catch {
      // ignore
    }
  }

  function login(email: string, password: string) {
    const found = readUsers().find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.passwords === password
    );
    if (found) startSession(found);
    return found ?? null;
  }

  function register(name: string, email: string, password: string) {
    const users = readUsers();
    if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      return { error: "An account with this email already exists." };
    }
    const id = users.length + 1;
    const newUser: Customer = {
      userID: id,
      customerId: 1000 + id,
      name,
      email: email.trim(),
      passwords: password,
      phone: "",
      address: "",
      loyaltypoints: 0,
    };
    writeUsers([...users, newUser]);
    startSession(newUser);
    return { user: newUser };
  }

  function logout() {
    setUser(null);
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  }

  function updateUser(changes: Partial<Pick<Customer, "name" | "phone" | "address">>) {
    if (!user) return;
    const updated = { ...user, ...changes };
    setUser(updated);
    writeUsers(readUsers().map((u) => (u.email === user.email ? updated : u)));
  }

  return (
    <AuthContext.Provider value={{ user, ready, login, register, logout, updateUser }}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside an AuthProvider");
  return ctx;
}
