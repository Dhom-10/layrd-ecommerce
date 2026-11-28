"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import ChangePassword from "@/app/components/ChangePassword";

/** Landing page for the reset link in the email. Supabase signs the user in from the link, then they pick a new password. */
export default function ResetPasswordPage() {
  const [state, setState] = useState<"checking" | "ready" | "invalid">("checking");

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || (session && event === "SIGNED_IN")) setState("ready");
    });
    const timer = setTimeout(async () => {
      const { data: s } = await supabase.auth.getSession();
      setState((prev) => (prev === "ready" ? prev : s.session ? "ready" : "invalid"));
    }, 1500);
    return () => {
      clearTimeout(timer);
      data.subscription.unsubscribe();
    };
  }, []);

  return (
    <main className="min-h-screen bg-cream flex items-center justify-center p-4 font-montserrat">
      <div className="w-full max-w-[367px] bg-cream rounded-xl shadow-[0_2px_6px_rgba(0,0,0,0.25)] border border-black/5 px-10 py-10">
        <h1 className="text-2xl text-black/80 mb-8">Reset password</h1>
        {state === "checking" && <p className="text-sm">Checking your reset link…</p>}
        {state === "invalid" && (
          <p className="text-sm leading-relaxed">
            This reset link is invalid or has expired.{" "}
            <Link href="/forgot-password" className="underline text-choco">
              Send a new one
            </Link>
            .
          </p>
        )}
        {state === "ready" && (
          <>
            <ChangePassword />
            <Link href="/login" className="mt-8 inline-block text-xs underline">
              Go to log in
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
