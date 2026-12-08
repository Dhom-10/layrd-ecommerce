"use client";

import { useCallback, useEffect, useState } from "react";
import { PiTrash } from "react-icons/pi";
import { money } from "@/lib/adminData";
import { supabase } from "@/lib/supabase";
import { friendlyError } from "@/lib/mappers";
import { AdminOrderFull } from "@/context/AdminContext";
import { ButtonGold, DarkInput, Panel, Td, Th } from "../ui";

interface Expense {
  id: number;
  spent_on: string;
  category: string;
  description: string;
  amount: number;
}

const CATEGORIES = ["Ingredients", "Packaging", "Delivery", "Marketing", "Rent & utilities", "Equipment", "Wages", "Other"];
const monthKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
const today = () => new Date().toLocaleDateString("en-CA");

/** Monthly revenue vs. expenses and the margin (user story #2). Expenses are entered by the admin. */
export default function MonthlyProfit({ orders }: { orders: AdminOrderFull[] }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [form, setForm] = useState({ spent_on: today(), category: CATEGORIES[0], description: "", amount: "" });
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from("expenses").select("id, spent_on, category, description, amount").order("spent_on", { ascending: false });
    if (error) setMessage(friendlyError(error));
    else setExpenses(((data as Expense[]) ?? []).map((e) => ({ ...e, amount: Number(e.amount) })));
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load once on open
    load();
  }, [load]);

  // Last 6 months, newest first
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => new Date(now.getFullYear(), now.getMonth() - i, 1));
  const rows = months.map((m) => {
    const key = monthKey(m);
    const rev = orders
      .filter((o) => o.countsAsRevenue && o.status !== "Refunded" && monthKey(new Date(o.date)) === key)
      .reduce((n, o) => n + o.amount, 0);
    const spent = expenses.filter((e) => e.spent_on.startsWith(key)).reduce((n, e) => n + e.amount, 0);
    return { label: m.toLocaleDateString("en-CA", { month: "long", year: "numeric" }), rev, spent, margin: rev - spent };
  });

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!(amount > 0)) return setMessage("Enter an amount above $0.");
    setSaving(true);
    const { error } = await supabase.from("expenses").insert({ ...form, amount, description: form.description.trim() });
    setSaving(false);
    if (error) return setMessage(friendlyError(error));
    setMessage("Expense added.");
    setForm((f) => ({ ...f, description: "", amount: "" }));
    load();
  }

  async function remove(id: number) {
    const { error } = await supabase.from("expenses").delete().eq("id", id);
    if (error) setMessage(friendlyError(error));
    load();
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] xl:grid-cols-2 gap-6 mt-8">
      <Panel className="p-5 overflow-x-auto">
        <h2 className="font-sans font-semibold text-xl tracking-[0.15em] uppercase">Monthly Revenue & Expenses</h2>
        <p className="font-montserrat text-xs text-white/60 mb-4">Paid orders minus the expenses you enter (before tax).</p>
        <table className="w-full">
          <thead className="bg-adm-raised">
            <tr>
              <Th>Month</Th>
              <Th>Revenue</Th>
              <Th>Expenses</Th>
              <Th>Margin</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.label} className={i % 2 ? "bg-adm-surface" : "bg-adm-raised"}>
                <Td>{r.label}</Td>
                <Td className="text-green-400">{money(r.rev)}</Td>
                <Td className="text-red-300">{money(r.spent)}</Td>
                <Td className={r.margin < 0 ? "text-red-400" : "text-cookie"}>
                  {money(r.margin)}
                  {r.rev > 0 && <span className="text-white/60 text-xs"> ({Math.round((r.margin / r.rev) * 100)}%)</span>}
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>

      <Panel className="p-5">
        <h2 className="font-sans font-semibold text-xl tracking-[0.15em] uppercase mb-4">Add an Expense</h2>
        <form onSubmit={add} className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-montserrat text-xs">
          <label>
            Date
            <DarkInput type="date" value={form.spent_on} onChange={(e) => setForm({ ...form, spent_on: e.target.value })} className="mt-1" required />
          </label>
          <label>
            Category
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="mt-1 w-full h-10 bg-adm-bg border border-adm-line-strong rounded-md outline-none focus:border-cookie focus:ring-2 focus:ring-cookie/25 px-3 font-serif text-sm text-white"
            >
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Description
            <DarkInput value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="e.g. Cream cheese, 10 kg" className="mt-1" />
          </label>
          <label>
            Amount ($)
            <DarkInput type="number" min={0.01} step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="mt-1" required />
          </label>
          <div className="sm:col-span-2 flex items-center gap-4">
            <ButtonGold type="submit" disabled={saving}>{saving ? "Saving…" : "Add expense"}</ButtonGold>
            {message && <span className="font-serif text-sm">{message}</span>}
          </div>
        </form>

        <ul className="mt-5 divide-y divide-white/10 max-h-64 overflow-y-auto">
          {expenses.slice(0, 30).map((e) => (
            <li key={e.id} className="flex items-center justify-between gap-3 py-2 font-serif text-sm">
              <span>
                {e.spent_on} · {e.category}
                {e.description && <span className="text-white/60"> — {e.description}</span>}
              </span>
              <span className="flex items-center gap-3 shrink-0">
                {money(e.amount)}
                <button type="button" onClick={() => remove(e.id)} aria-label={`Delete expense ${e.description || e.category}`} className="text-red-300 hover:text-red-400">
                  <PiTrash />
                </button>
              </span>
            </li>
          ))}
          {!expenses.length && <li className="font-serif text-sm italic py-2">No expenses yet.</li>}
        </ul>
      </Panel>
    </div>
  );
}
