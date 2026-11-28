"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PiAt, PiKey, PiArrowRight, PiAppleLogo, PiGoogleLogo } from "react-icons/pi";
import { useAuth } from "@/context/AuthContext";

export default function SignUpPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Please enter your full name.");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Please enter a valid email.");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirm) return setError("Passwords don't match.");
    setLoading(true);
    const result = await register(name.trim(), email.trim(), password);
    setLoading(false);
    if (result.error) return setError(result.error);
    setError("");
    if (result.needsConfirm) return setDone(true);
    router.push("/home");
  }

  return (
    <main className="min-h-screen bg-cream flex items-center justify-center p-4 md:p-8 font-montserrat">
      <div className="flex gap-[52px] items-start w-full md:w-auto justify-center">
        {/* Form card */}
        <div className="w-full max-w-[382px] min-h-[618px] pb-8 bg-cream rounded-xl shadow-[0_2px_6px_rgba(0,0,0,0.25)] border border-black/5 px-6 sm:px-[52px] pt-12">
          <div className="flex justify-end">
            <Link href="/login" className="text-lg">
              Log in
            </Link>
          </div>
          <h1 className="text-[28px] sm:text-[32px] mt-7 -ml-1">Create account</h1>

          <form onSubmit={handleSubmit} noValidate className="mt-3 space-y-4">
            <Input icon={<span className="font-bold text-sm">N:</span>} placeholder="Full name" value={name} onChange={setName} />
            <Input icon={<PiAt className="text-2xl" />} placeholder="E-mail address" value={email} onChange={setEmail} type="email" />
            <Input icon={<PiKey className="text-2xl" />} placeholder="Password" value={password} onChange={setPassword} type="password" />
            <Input icon={<PiKey className="text-2xl" />} placeholder="Confirm Password" value={confirm} onChange={setConfirm} type="password" />

            {error && <p className="text-xs text-red-700">{error}</p>}
            {done && (
              <p className="text-xs text-choco bg-white/60 rounded p-2">
                Almost there! We sent a confirmation link to {email}. Open it, then log in.
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="disabled:opacity-60 w-full h-10 bg-choco text-white rounded-lg text-xs flex items-center justify-center gap-4 relative hover:bg-black transition-colors"
            >
              Create my account
              <span className="absolute right-6 size-7 rounded-full bg-black flex items-center justify-center text-lg">
                <PiArrowRight />
              </span>
            </button>
          </form>

          <div className="mt-2 space-y-2">
            <button type="button" onClick={() => setError("Sign up with Apple is coming soon. Please use your email for now.")} className="w-full h-10 bg-choco text-white rounded-lg text-xs flex items-center justify-center gap-2 hover:bg-black transition-colors">
              <PiAppleLogo className="text-base text-black" /> Sign Up with Apple
            </button>
            <button type="button" onClick={() => setError("Sign up with Google is coming soon. Please use your email for now.")} className="w-full h-10 bg-choco text-white rounded-lg text-xs flex items-center justify-center gap-2 hover:bg-black transition-colors">
              <PiGoogleLogo className="text-base" /> Sign Up with Google
            </button>
          </div>

          <p className="text-[11px] text-center mt-10">
            Ordering for a business?{" "}
            <Link href="/wholesale/login" className="text-choco">
              Wholesale sign up
            </Link>
          </p>
        </div>

        {/* Brand panel */}
        <div className="hidden md:block w-[383px] h-[618px] bg-choco rounded-xl shadow-[0_2px_6px_rgba(0,0,0,0.25)] pt-[95px] text-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
          <img src="/brand/white-primary.svg" alt="LÄYRD" className="h-40 w-auto mx-auto" />
          <p className="text-gold text-xl mt-6">Made for you</p>
        </div>
      </div>
    </main>
  );
}

function Input({
  icon,
  placeholder,
  value,
  onChange,
  type = "text",
}: {
  icon: React.ReactNode;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div className="h-10 bg-field-dark rounded-lg flex items-center gap-3 px-3 text-white">
      <span className="w-6 flex justify-center shrink-0">{icon}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="bg-transparent flex-1 outline-none text-xs placeholder:text-white"
      />
    </div>
  );
}
