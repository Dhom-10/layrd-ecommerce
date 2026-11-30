"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { PiAt, PiLockSimple, PiEye, PiEyeSlash, PiFacebookLogo, PiInstagramLogo, PiArrowRight } from "react-icons/pi";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const { login } = useAuth();

  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { user, error } = await login(email, password);
    setLoading(false);
    if (user) {
      setMessage(`Welcome, ${user.name}`);
      // The customer login always leads back into the shop (or the page that sent them here).
      // Staff (admins) and wholesale partners log in at /wholesale/login.
      const next = new URLSearchParams(window.location.search).get("next") ?? "";
      const safe = next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/admin") && !next.startsWith("/wholesale");
      router.push(safe ? next : "/home");
    } else {
      setMessage(error ?? "Invalid email or password");
    }
  }

  return (
    <main className="min-h-screen bg-cream flex items-center justify-center p-4 md:p-8 font-montserrat">
      <div className="flex flex-col md:flex-row gap-6 md:gap-[50px] items-center md:items-start w-full md:w-auto">
        {/* Left column */}
        <div className="flex flex-col gap-3 w-full max-w-[367px]">
          {/* Login card */}
          <div className="w-full md:w-[367px] min-h-[455px] pb-8 bg-cream rounded-xl shadow-[0_2px_6px_rgba(0,0,0,0.25)] border border-black/5 px-10 pt-10">
            <div className="flex justify-between items-start">
              <h1 className="text-2xl text-black/80">Log in</h1>
              <Link href="/signup" className="text-xs border-t border-black pt-1 mt-1">
                Sign up
              </Link>
            </div>

            <div className="flex gap-2 mt-12 text-xl">
              <button type="button" onClick={() => setMessage("Facebook login is coming soon.")} aria-label="Log in with Facebook">
                <PiFacebookLogo />
              </button>
              <Link href="https://instagram.com/l.a.y.r.d" aria-label="Instagram">
                <PiInstagramLogo />
              </Link>
            </div>

            <form onSubmit={handleSubmit} className="mt-2">
              <div className="h-10 bg-field-dark rounded-lg flex items-center gap-4 px-3 text-white">
                <PiAt className="text-2xl shrink-0" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="E-mail address"
                  aria-label="E-mail address"
                  autoComplete="email"
                  required
                  className="bg-transparent flex-1 outline-none text-xs placeholder:text-white"
                />
              </div>

              <div className="h-10 bg-field-dark rounded-lg flex items-center gap-4 px-3 text-white mt-10">
                <PiLockSimple className="text-2xl shrink-0" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  aria-label="Password"
                  autoComplete="current-password"
                  required
                  className="bg-transparent flex-1 outline-none text-xs placeholder:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label="Toggle password visibility"
                  className="text-black text-2xl"
                >
                  {showPassword ? <PiEyeSlash /> : <PiEye />}
                </button>
              </div>

              <Link href="/forgot-password" className="block text-[11px] underline mt-3 text-right">
                Forgot password?
              </Link>

              <div className="flex justify-between items-center mt-7">
                <p className="text-[11px] leading-[26px]">
                  Freshly layered. Made to order.
                  <br />
                  Cake in a can | Espresso shots
                </p>
                <button
                  type="submit"
                  disabled={loading}
                  aria-label="Log in"
                  className="size-10 rounded-full bg-choco text-white flex items-center justify-center text-xl hover:bg-black transition-colors"
                >
                  <PiArrowRight />
                </button>
              </div>

              {message && (
                <p className={`text-xs mt-4 ${message.startsWith("Welcome") ? "text-choco" : "text-red-700"}`}>{message}</p>
              )}
            </form>
          </div>

          <Link href="/home" className="md:hidden h-10 bg-black text-white rounded-lg flex items-center justify-center gap-2 text-sm">
            Browse the shop <PiArrowRight />
          </Link>

          {/* Wholesale card */}
          <div className="w-full md:w-[367px] min-h-[208px] pb-6 bg-cream rounded-xl shadow-[0_2px_6px_rgba(0,0,0,0.25)] border border-black/5 px-6 pt-7">
            <h2 className="text-xl">WHOLESALE</h2>
            <p className="text-[10px] leading-[1.2] mt-4 max-w-[230px]">
              Our wholesale portal is designed for businesses that want premium layered desserts, delivered reliably and
              affordably.
            </p>
            <Link
              href="/wholesale/login"
              className="mt-8 mx-auto w-full max-w-[274px] h-[39px] bg-choco text-white rounded-lg text-xs flex items-center justify-center hover:bg-black transition-colors"
            >
              Apply for Wholesale
            </Link>
          </div>
        </div>

        {/* Brand panel */}
        <div className="hidden md:block w-[379px] h-[678px] bg-choco rounded-xl shadow-[0_2px_6px_rgba(0,0,0,0.25)] relative px-6 pt-8">
          {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
          <img src="/brand/black-horizontal.svg" alt="LÄYRD" className="h-14 w-auto mx-auto" />
          <p className="text-center text-cream text-xl mt-6">layered desserts</p>

          <div className="mt-[220px] text-xl leading-[1.05]">
            <p className="text-cream">Made fresh, layered daily.</p>
            <p className="text-black">Espresso shots &amp; event orders.</p>
            <p className="text-cream text-sm ml-1">CAKE IN A CAN</p>
          </div>

          <div className="absolute bottom-8 left-6 right-3 flex justify-between items-center">
            <span className="font-serif text-lg text-black">LÄYRD</span>
            <Link
              href="/home"
              className="w-[223px] h-[38px] bg-black text-white rounded-lg flex items-center justify-between pl-7 pr-1.5 text-sm hover:bg-black/80"
            >
              Browse the shop
              <span className="size-7 rounded-full bg-cream text-black flex items-center justify-center">
                <PiArrowRight />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
