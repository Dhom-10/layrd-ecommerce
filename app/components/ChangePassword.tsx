"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { friendlyError } from "@/lib/mappers";

/** Change the signed-in user's password (account + wholesale security sections). */
export default function ChangePassword({ dark = false, admin = false }: { dark?: boolean; admin?: boolean }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const field = admin
    ? "mt-1.5 w-full h-10 bg-adm-bg border border-adm-line-strong rounded-md px-3 font-serif text-sm normal-case tracking-normal text-adm-fg outline-none focus:border-cookie focus:ring-2 focus:ring-cookie/25 transition-colors"
    : dark
    ? "mt-2 w-full h-10 bg-white/20 rounded-full px-5 text-sm outline-none"
    : "mt-2 w-full h-10 bg-cream-dark rounded-full px-4 text-xs tracking-wide outline-none focus:ring-1 focus:ring-choco";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) return setStatus({ ok: false, text: "Password must be at least 8 characters." });
    if (password !== confirm) return setStatus({ ok: false, text: "Passwords don't match." });
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return setStatus({ ok: false, text: friendlyError(error.message) });
    setPassword("");
    setConfirm("");
    setStatus({ ok: true, text: "Password updated." });
  }

  return (
    <form onSubmit={submit} className={admin ? "space-y-4" : "space-y-4 max-w-sm"}>
      {!admin && <h3 className={dark ? "text-gold" : "text-sm font-bold tracking-wider"}>Change password</h3>}
      <label className={admin ? "block font-montserrat text-[11px] font-medium uppercase tracking-[0.15em] text-adm-muted" : "block text-xs"}>
        New password
        <input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={field} required />
      </label>
      <label className={admin ? "block font-montserrat text-[11px] font-medium uppercase tracking-[0.15em] text-adm-muted" : "block text-xs"}>
        Confirm new password
        <input type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={field} required />
      </label>
      <button
        type="submit"
        disabled={busy}
        className={
          admin
            ? "w-full bg-cookie text-black font-montserrat font-medium text-sm tracking-wide px-4 h-10 rounded-md hover:bg-cream transition-colors disabled:opacity-60"
            : dark
            ? "bg-gold text-black rounded-full px-8 h-10 text-sm disabled:opacity-60"
            : "bg-choco text-white text-sm tracking-wider px-8 h-10 rounded-sm hover:bg-black disabled:opacity-60"
        }
      >
        {busy ? "Saving…" : "Update password"}
      </button>
      {status && (
        <p className={admin ? `rounded-lg px-3 py-2 text-sm font-serif ${status.ok ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}` : `text-xs ${status.ok ? (dark ? "text-gold" : "text-choco") : "text-red-500"}`}>
          {status.text}
        </p>
      )}
    </form>
  );
}
