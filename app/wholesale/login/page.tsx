"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { PiAt, PiKey, PiEye, PiEyeSlash, PiArrowRight } from "react-icons/pi";
import { useAuth } from "@/context/AuthContext";
import AnimatedLogo from "@/app/components/AnimatedLogo";

export default function WholesaleLoginPage() {
  const { login, logout } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const { user, error: err } = await login(email, password);
    if (!user) return setError(err ?? "Invalid email or password");
    if (user.role !== "wholesale" && user.role !== "admin") {
      await logout();
      return setError("This account isn't a wholesale partner or staff account.");
    }
    // Admins (staff) log in here too and go to the dashboard, or back to the admin page that sent them here
    const next = new URLSearchParams(window.location.search).get("next") ?? "";
    if (user.role === "admin") router.push(next.startsWith("/admin") ? next : "/admin");
    else router.push("/wholesale");
  }

  return (
    <main className="relative min-h-screen flex items-center justify-center p-4 font-montserrat">
      <Image src="/images/double-espresso.jpg" alt="" fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-black/30" />

      <div className="relative flex gap-14 items-stretch">
        <form
          onSubmit={submit}
          className="w-full max-w-[370px] sm:w-[370px] min-h-[500px] bg-white/25 backdrop-blur-xl rounded-xl border border-white/30 shadow-2xl p-8 flex flex-col"
        >
          <div className="flex justify-between items-start">
            <span className="text-sm mt-6">LÄYRD</span>
            <AnimatedLogo variant="icon" loop className="w-10 h-10 mt-3 text-black" />
            <Link href="/login" className="text-xs">
              Customer log in
            </Link>
          </div>
          <h1 className="text-[32px] mt-8">Wholesale</h1>
          <p className="text-black/60">Partner &amp; staff portal</p>

          <label className="mt-8 h-10 bg-white/40 rounded-full flex items-center gap-3 px-3">
            <PiAt className="text-xl shrink-0" aria-hidden="true" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Business e-mail"
              aria-label="Business e-mail"
              autoComplete="email"
              className="bg-transparent outline-none text-sm flex-1 placeholder:text-black/50"
            />
          </label>
          <label className="mt-5 h-10 bg-white/40 rounded-full flex items-center gap-3 px-3">
            <PiKey className="text-xl shrink-0" aria-hidden="true" />
            <input
              type={show ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              aria-label="Password"
              autoComplete="current-password"
              className="bg-transparent outline-none text-sm flex-1 placeholder:text-black/50"
            />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label="Toggle password visibility" className="text-xl">
              {show ? <PiEyeSlash /> : <PiEye />}
            </button>
          </label>
          <Link href="/forgot-password" className="block text-xs underline mt-3 text-right">
            Forgot password?
          </Link>
          {error && <p className="text-red-800 bg-white/60 rounded px-2 py-1 text-xs mt-4">{error}</p>}

          <div className="mt-auto flex justify-between items-center pt-8">
            <a href="mailto:wholesale@layrd.ca?subject=Wholesale%20application" className="text-xs underline">
              New partner? Request an account
            </a>
            <button type="submit" aria-label="Log in" className="size-10 rounded-full bg-gold flex items-center justify-center text-xl hover:bg-white">
              <PiArrowRight />
            </button>
          </div>
        </form>

        <div className="hidden md:flex w-[370px] bg-white/10 backdrop-blur-2xl rounded-xl border border-white/30 shadow-2xl p-8 flex-col text-white">
          <p className="text-2xl">For approved partners.</p>
          <p className="text-sm mt-4 text-white/90">Tiered pricing, bulk orders, recurring deliveries and a direct line to the LÄYRD team.</p>
          <Link href="/home" className="mt-auto h-10 bg-gold text-black rounded-full flex items-center justify-between pl-6 pr-2 text-sm">
            Browse the shop <PiArrowRight />
          </Link>
        </div>
      </div>
    </main>
  );
}
