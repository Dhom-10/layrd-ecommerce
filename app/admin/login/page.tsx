"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PiAt, PiEye, PiEyeSlash, PiLockSimple } from "react-icons/pi";
import { useAuth } from "@/context/AuthContext";

/** Staff login, separate from the customer login. Only admin accounts get in. */
export default function AdminLoginPage() {
  const { user, ready, login, logout } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Where to go after logging in (only pages inside /admin)
  function target() {
    const next = new URLSearchParams(window.location.search).get("next") ?? "";
    return next.startsWith("/admin") && !next.startsWith("/admin/login") ? next : "/admin";
  }

  // Already signed in as an admin → straight to the dashboard
  useEffect(() => {
    if (ready && user?.role === "admin") router.replace(target());
  }, [ready, user, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const { user: u, error: err } = await login(email, password);
    if (!u) {
      setLoading(false);
      return setError(err ?? "Invalid email or password");
    }
    if (u.role !== "admin") {
      await logout();
      setLoading(false);
      return setError("This account doesn't have admin access.");
    }
    router.replace(target());
  }

  const field = "h-11 bg-[#2a2a2a] border border-cookie/70 rounded-sm flex items-center gap-3 px-3 focus-within:ring-1 focus-within:ring-cookie";

  return (
    <main className="min-h-screen bg-[#1c1c1c] text-white flex items-center justify-center p-4 font-montserrat">
      <form onSubmit={submit} className="w-full max-w-[400px] border border-cookie/60 bg-[#232323] p-8 md:p-10">
        <div className="flex flex-col items-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
          <img src="/brand/white-primary.svg" alt="LÄYRD" className="h-24 w-auto" />
          <p className="font-serif italic text-lg mt-2">Admin Dashboard</p>
        </div>

        <h1 className="mt-8 font-sans font-semibold text-xl tracking-[0.2em] uppercase text-cookie">Staff log in</h1>

        <label className={`${field} mt-6`}>
          <PiAt className="text-xl text-cookie shrink-0" aria-hidden="true" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="E-mail address"
            aria-label="E-mail address"
            autoComplete="email"
            className="bg-transparent outline-none text-sm flex-1 placeholder:text-white/50"
          />
        </label>
        <label className={`${field} mt-4`}>
          <PiLockSimple className="text-xl text-cookie shrink-0" aria-hidden="true" />
          <input
            type={show ? "text" : "password"}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            aria-label="Password"
            autoComplete="current-password"
            className="bg-transparent outline-none text-sm flex-1 placeholder:text-white/50"
          />
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="text-xl text-cookie">
            {show ? <PiEyeSlash /> : <PiEye />}
          </button>
        </label>
        <Link href="/forgot-password" className="block text-xs underline mt-3 text-right text-white/70 hover:text-cookie">
          Forgot password?
        </Link>

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-300 font-serif">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full h-11 bg-cookie text-black font-medium text-sm tracking-[0.15em] uppercase rounded-sm hover:bg-cream disabled:opacity-60"
        >
          {loading ? "Checking…" : "Log in"}
        </button>

        <Link href="/home" className="block text-center text-xs mt-6 text-white/60 hover:text-cookie underline">
          Back to the shop
        </Link>
      </form>
    </main>
  );
}
