"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { friendlyError } from "@/lib/mappers";
import { useAuth } from "@/context/AuthContext";
import { Panel, Td, Th } from "./ui";

interface Account {
  id: string;
  email: string;
  full_name: string | null;
  business_name: string | null;
  role: "customer" | "wholesale" | "admin";
  created_at: string;
}

/** Every signed-up account, with a role picker: approve wholesale partners or add another admin. */
export default function AccountRoles() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc("admin_list_accounts");
    if (error) return setMsg({ ok: false, text: friendlyError(error) });
    setAccounts((data as Account[]) ?? []);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load accounts from Supabase
    load();
  }, [load]);

  async function setRole(a: Account, role: Account["role"]) {
    let business: string | null = null;
    if (role === "wholesale" && !a.business_name) {
      business = prompt(`Business name for ${a.email}?`);
      if (!business?.trim()) return;
    }
    const { error } = await supabase.rpc("admin_set_role", { p_user: a.id, p_role: role, p_business: business });
    setMsg(error ? { ok: false, text: friendlyError(error) } : { ok: true, text: `${a.email} is now ${role}.` });
    load();
  }

  return (
    <Panel className="mt-8">
      <div className="p-5">
        <h2 className="font-montserrat font-semibold text-xl tracking-wider">Accounts &amp; access</h2>
        <p className="font-serif text-sm text-white/60 mt-1">Approve a wholesale partner or give someone admin access. Changes apply at their next login.</p>
        {msg && <p className={`text-sm mt-2 ${msg.ok ? "text-green-400" : "text-red-400"}`}>{msg.text}</p>}
      </div>
      <div className="relative overflow-x-auto">
        <table className="w-full">
          <thead className="bg-adm-raised">
            <tr>
              <Th>E-mail</Th>
              <Th>Name</Th>
              <Th>Business</Th>
              <Th>Joined</Th>
              <Th>Role</Th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((a, i) => (
              <tr key={a.id} className={i % 2 ? "bg-adm-surface" : "bg-adm-raised"}>
                <Td>{a.email}</Td>
                <Td>{a.full_name ?? "—"}</Td>
                <Td>{a.business_name ?? "—"}</Td>
                <Td>{new Date(a.created_at).toLocaleDateString("en-CA")}</Td>
                <Td>
                  <select
                    value={a.role}
                    disabled={a.id === user?.id}
                    onChange={(e) => setRole(a, e.target.value as Account["role"])}
                    aria-label={`Role for ${a.email}`}
                    className="bg-adm-raised border border-adm-line-strong rounded-md px-2 py-1 text-xs disabled:opacity-60"
                  >
                    <option value="customer">Customer</option>
                    <option value="wholesale">Wholesale</option>
                    <option value="admin">Admin</option>
                  </select>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
