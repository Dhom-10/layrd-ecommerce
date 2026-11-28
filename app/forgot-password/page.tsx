"use client";

import { useState } from "react";
import Link from "next/link";
import { PiAt, PiArrowRight } from "react-icons/pi";
import { supabase } from "@/lib/supabase";
import { friendlyError } from "@/lib/mappers";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) return setError(friendlyError(error.message));
    setError("");
    setSent(true);
  }

  return (
    <main className="min-h-screen bg-cream flex items-center justify-center p-4 font-montserrat">
      <div className="w-full max-w-[367px] bg-cream rounded-xl shadow-[0_2px_6px_rgba(0,0,0,0.25)] border border-black/5 px-10 py-10">
        <h1 className="text-2xl text-black/80">Forgot password</h1>
        {sent ? (
          <>
            <p className="text-sm mt-8 leading-relaxed">
              If an account exists for <b>{email}</b>, we sent a link to reset your password. Check your inbox (and spam folder).
            </p>
            <Link href="/login" className="mt-8 inline-flex items-center gap-2 text-sm text-choco underline">
              Back to log in
            </Link>
          </>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8">
            <p className="text-xs leading-relaxed mb-6">Enter the email you signed up with and we&apos;ll send you a reset link.</p>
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
            <div className="flex justify-between items-center mt-8">
              <Link href="/login" className="text-xs underline">
                Back to log in
              </Link>
              <button
                type="submit"
                disabled={loading}
                aria-label="Send reset link"
                className="size-10 rounded-full bg-choco text-white flex items-center justify-center text-xl hover:bg-black disabled:opacity-60"
              >
                <PiArrowRight />
              </button>
            </div>
            {error && <p className="text-xs mt-4 text-red-700">{error}</p>}
          </form>
        )}
      </div>
    </main>
  );
}
