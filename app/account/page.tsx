"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/app/components/Header";
import ChangePassword from "@/app/components/ChangePassword";
import Footer from "@/app/components/footer";
import PageBanner from "@/app/components/PageBanner";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";

interface MyOrder {
  id: number;
  order_number: string;
  created_at: string;
  total: number;
  delivery_method: string;
  status: string;
  payment_status: string;
  public_token: string;
}

type Tab = "profile" | "orders" | "security";

const notificationOptions = ["Order status updates", "New offers & limited flavours", "Delivery reminders"];

export default function AccountPage() {
  const router = useRouter();
  const { user, ready, logout, updateUser } = useAuth();
  const [tab, setTab] = useState<Tab>("profile");
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [notifications, setNotifications] = useState<boolean[]>([true, true, true]);
  const [saved, setSaved] = useState(false);
  const [orders, setOrders] = useState<MyOrder[]>([]);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    if (ready && !user) router.replace("/login");
  }, [ready, user, router]);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- sync form once the saved user loads */
    if (user) {
      setForm({ name: user.name, phone: user.phone, address: user.address });
      supabase
        .from("orders")
        .select("id, order_number, created_at, total, delivery_method, status, payment_status, public_token")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .then(({ data }) => setOrders((data as MyOrder[]) ?? []));
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [user]);

  if (!user) {
    return (
      <>
        <Header />
        <PageBanner title="ACCOUNT SETTINGS" />
        <main className="flex-1 py-20 text-center font-serif italic">Loading…</main>
        <Footer />
      </>
    );
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const err = await updateUser(form);
    setSaveError(err ?? "");
    if (err) return;
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: "profile", label: "Profile" },
    { key: "orders", label: "My orders" },
    { key: "security", label: "Security" },
  ];

  return (
    <>
      <Header />
      <PageBanner title="ACCOUNT SETTINGS" />

      <main className="flex-1 px-5 md:px-10 py-10 md:py-[60px] flex flex-col md:flex-row gap-6 md:gap-[30px] items-start max-w-[1400px] w-full mx-auto font-montserrat">
        <nav className="w-full md:w-[245px] md:min-h-[285px] border border-choco rounded-sm p-3 flex md:flex-col gap-2" aria-label="Account sections">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`text-left text-sm font-semibold tracking-wider px-4 py-1 rounded-full ${
                tab === t.key ? "bg-choco text-white underline text-center" : ""
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <section className="flex-1 w-full border border-choco rounded-sm p-5 md:p-7">
          {tab === "profile" && (
            <form onSubmit={save}>
              <div className="flex flex-col sm:flex-row justify-between gap-4">
                <div>
                  <h2 className="text-xl tracking-wider">User Profile</h2>
                  <p className="text-xs tracking-wide mt-1">This info appears on invoices and deliveries</p>
                </div>
                <button type="submit" className="bg-choco text-white text-sm tracking-wider px-10 h-10 rounded-sm hover:bg-black">
                  {saved ? "Saved ✓" : "Save changes"}
                </button>
              </div>

              {saveError && <p className="text-xs text-red-700 mt-3">{saveError}</p>}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6 mt-8">
                <Field label="NAME" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
                <div className="hidden sm:block" />
                <Field label="Personal E-MAIL" value={user.email} readOnly />
                <Field label="PHONE" value={form.phone} placeholder="+1 (403) 567-1234" onChange={(v) => setForm({ ...form, phone: v })} />
                <div className="sm:col-span-2">
                  <Field
                    label="PRIMARY DELIVERY ADDRESS"
                    value={form.address}
                    placeholder="1204 17 Ave SW, Calgary, AB"
                    onChange={(v) => setForm({ ...form, address: v })}
                  />
                </div>
              </div>

              <h3 className="text-sm font-bold tracking-wider mt-8">NOTIFICATIONS</h3>
              <ul className="mt-3 space-y-4">
                {notificationOptions.map((label, i) => (
                  <li key={label} className="bg-cream-dark rounded-full h-10 px-4 flex items-center justify-between text-xs tracking-wide">
                    {label}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={notifications[i]}
                      aria-label={label}
                      onClick={() => setNotifications((n) => n.map((v, j) => (j === i ? !v : v)))}
                      className={`w-8 h-5 rounded-full relative transition-colors ${notifications[i] ? "bg-cookie" : "bg-black/20"}`}
                    >
                      <span
                        className={`absolute top-0.5 size-4 rounded-full bg-white transition-all ${notifications[i] ? "left-3.5" : "left-0.5"}`}
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </form>
          )}

          {tab === "orders" && (
            <div>
              <h2 className="text-xl tracking-wider">My orders</h2>
              {orders.length === 0 ? (
                <p className="text-sm mt-6">
                  No orders yet.{" "}
                  <Link href="/products" className="underline text-choco">
                    Start shopping
                  </Link>
                </p>
              ) : (
                <ul className="mt-6 divide-y divide-choco/30">
                  {orders.map((o) => (
                    <li key={o.id} className="py-4 flex flex-wrap justify-between gap-2 text-sm">
                      <div>
                        <Link href={`/order-confirmation?id=${o.id}&token=${o.public_token}`} className="font-semibold underline">
                          #{o.order_number}
                        </Link>
                        <p className="text-xs mt-1">
                          {new Date(o.created_at).toLocaleDateString("en-CA", { dateStyle: "medium" })} ·{" "}
                          {o.delivery_method === "delivery" ? "Delivery" : "Pickup"} · {o.status.replace(/_/g, " ")}
                        </p>
                      </div>
                      <span className="font-semibold">${Number(o.total).toFixed(2)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {tab === "security" && (
            <div>
              <h2 className="text-xl tracking-wider">Security</h2>
              <p className="text-sm mt-4">Signed in as {user.email}</p>
              <div className="mt-8">
                <ChangePassword />
              </div>
              <button
                onClick={async () => {
                  await logout();
                  router.push("/home");
                }}
                className="mt-6 bg-black text-white text-sm tracking-wider px-10 h-10 rounded-sm hover:bg-choco"
              >
                Log out
              </button>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  readOnly,
}: {
  label: string;
  value: string;
  onChange?: (v: string) => void;
  placeholder?: string;
  readOnly?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-xs font-bold tracking-wider">{label}</span>
      <input
        value={value}
        readOnly={readOnly}
        placeholder={placeholder}
        onChange={(e) => onChange?.(e.target.value)}
        className={`mt-2 w-full h-10 bg-cream-dark rounded-full px-4 text-xs tracking-wide outline-none focus:ring-1 focus:ring-choco ${
          readOnly ? "opacity-70" : ""
        }`}
      />
    </label>
  );
}
