"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";

const field = "mt-2 w-full h-10 bg-white/20 rounded-full px-5 text-sm outline-none";

export default function WholesaleSettings() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [schedule, setSchedule] = useState({ every: "2 weeks", day: "Tuesday", cans: 150 });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- fill once the saved user loads */
    if (user) setForm({ name: user.name, phone: user.phone, address: user.address });
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [user]);

  return (
    <>
      <h1 className="text-gold text-3xl tracking-[0.1em]">Settings</h1>
      <form
        className="mt-8 grid grid-cols-[minmax(0,1fr)] lg:grid-cols-2 gap-6 max-w-5xl"
        onSubmit={async (e) => {
          e.preventDefault();
          await updateUser(form);
          setSaved(true);
          setTimeout(() => setSaved(false), 2000);
        }}
      >
        <section className="bg-[#3f3f3f] border border-gold/70 rounded-sm p-6 space-y-4">
          <h2 className="text-gold">Business details</h2>
          <p className="text-sm">{user?.company}</p>
          <label className="block text-xs">
            Contact name
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={field} />
          </label>
          <label className="block text-xs">
            Phone
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={field} />
          </label>
          <label className="block text-xs">
            Delivery address
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={field} />
          </label>
        </section>
        <section className="bg-[#3f3f3f] border border-gold/70 rounded-sm p-6 space-y-4">
          <h2 className="text-gold">Recurring order schedule</h2>
          <label className="block text-xs">
            Every
            <select value={schedule.every} onChange={(e) => setSchedule({ ...schedule, every: e.target.value })} className={field}>
              {["week", "2 weeks", "month"].map((v) => (
                <option key={v} className="text-black">
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs">
            Delivery day
            <select value={schedule.day} onChange={(e) => setSchedule({ ...schedule, day: e.target.value })} className={field}>
              {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((v) => (
                <option key={v} className="text-black">
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs">
            Cans per delivery
            <input type="number" min={50} step={10} value={schedule.cans} onChange={(e) => setSchedule({ ...schedule, cans: Number(e.target.value) })} className={field} />
          </label>
        </section>
        <div className="lg:col-span-2 flex justify-end">
          <button type="submit" className="bg-gold text-black rounded-full px-10 h-10">
            {saved ? "Saved ✓" : "Save changes"}
          </button>
        </div>
      </form>
    </>
  );
}
