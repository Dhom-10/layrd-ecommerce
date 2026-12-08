"use client";

import Link from "next/link";
import { PiWarningCircle, PiPackage, PiRocketLaunch, PiCheckCircle, PiArrowRight } from "react-icons/pi";
import type { IconType } from "react-icons";
import { useAdmin } from "@/context/AdminContext";
import { useAuth } from "@/context/AuthContext";
import { LOW_STOCK } from "@/lib/adminData";
import { PageTitle, Panel, PanelHeader } from "./ui";
import DashboardStats from "./DashboardStats";
import OrdersTable from "./OrdersTable";
import { useReleases } from "@/lib/useReleases";

type Alert = { id: string; title: string; body: string; tone: "danger" | "warning" | "info"; href: string; icon: IconType };

const toneStyles: Record<Alert["tone"], { box: string; icon: string; title: string }> = {
  danger: { box: "border-red-500/30 bg-red-500/[0.06]", icon: "bg-red-500/15 text-red-500", title: "text-red-500" },
  warning: { box: "border-cookie/30 bg-cookie/[0.06]", icon: "bg-cookie/15 text-adm-accent", title: "text-adm-accent" },
  info: { box: "border-adm-line bg-adm-raised/40", icon: "bg-adm-raised text-adm-fg", title: "text-adm-fg" },
};

function greeting() {
  const h = Number(new Date().toLocaleString("en-CA", { hour: "numeric", hour12: false, timeZone: "America/Edmonton" }));
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default function AdminDashboard() {
  const { orders, products, loading, error } = useAdmin();
  const { user } = useAuth();
  const { upcoming } = useReleases();
  const nextDrop = upcoming[0];
  const low = products.filter((p) => p.visible && p.stock <= (p.lowStockAlert ?? LOW_STOCK));
  const unpaid = orders.filter((o) => o.paymentStatus === "unpaid" && o.status !== "Refunded");

  const alerts: Alert[] = [
    ...(unpaid.length
      ? [{
          id: "unpaid",
          title: "Unpaid orders",
          body: `${unpaid.length} order(s) waiting for payment: ${unpaid.slice(0, 3).map((o) => o.id).join(", ")}.`,
          tone: "danger" as const,
          href: "/admin/orders",
          icon: PiWarningCircle,
        }]
      : []),
    ...(low.length
      ? [{
          id: "low",
          title: "Low stock",
          body: low.map((p) => `${p.name} (${p.stock} left)`).join(", ") + ".",
          tone: "warning" as const,
          href: "/admin/products",
          icon: PiPackage,
        }]
      : []),
    // The next drop comes from Upcoming Releases
    ...(nextDrop
      ? [{
          id: "drop",
          title: "Next drop",
          body: `${nextDrop.name} launches ${new Date(nextDrop.release_at).toLocaleDateString("en-CA", { month: "short", day: "2-digit", timeZone: "America/Edmonton" })}. Check the distribution and marketing plan.`,
          tone: "info" as const,
          href: "/admin/releases",
          icon: PiRocketLaunch,
        }]
      : []),
  ];

  const firstName = user?.name?.split(" ")[0];

  return (
    <>
      <PageTitle title={`${greeting()}${firstName ? `, ${firstName}` : ""}`} subtitle="Today’s performance and priority items" />
      {error && <p className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-500 font-serif text-sm">{error}</p>}
      <DashboardStats />

      <div className="grid grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_320px] gap-6 mt-6">
        <Panel className="overflow-hidden">
          <PanelHeader
            title="Recent orders"
            action={
              <Link href="/admin/orders" className="inline-flex items-center gap-1 font-montserrat text-xs font-medium tracking-wide text-adm-accent hover:underline underline-offset-4">
                View all <PiArrowRight aria-hidden="true" />
              </Link>
            }
          />
          {loading ? (
            <div className="p-5 space-y-3" aria-label="Loading orders">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="h-9 rounded-md bg-adm-raised animate-pulse" />
              ))}
            </div>
          ) : (
            <OrdersTable orders={orders.slice(0, 5)} />
          )}
        </Panel>

        <Panel className="self-start">
          <PanelHeader
            title={
              <span className="flex items-center gap-2">
                Priority alerts
                {alerts.length > 0 && <span className="min-w-5 h-5 px-1.5 rounded-full bg-red-500 text-[#fff] text-[11px] tracking-normal flex items-center justify-center">{alerts.length}</span>}
              </span>
            }
          />
          <ul className="p-4 space-y-3">
            {alerts.map((a) => {
              const t = toneStyles[a.tone];
              const Icon = a.icon;
              return (
                <li key={a.id}>
                  <Link href={a.href} className={`group flex gap-3 rounded-lg border p-3 transition-colors hover:border-cookie/60 ${t.box}`}>
                    <span className={`size-8 shrink-0 rounded-md flex items-center justify-center text-lg ${t.icon}`} aria-hidden="true">
                      <Icon />
                    </span>
                    <span className="min-w-0">
                      <span className={`block font-sans font-semibold tracking-wide text-sm ${t.title}`}>{a.title}</span>
                      <span className="block font-serif text-xs leading-snug text-adm-muted mt-0.5">{a.body}</span>
                      <span className="inline-flex items-center gap-1 font-montserrat text-[11px] font-medium text-adm-accent mt-1.5 group-hover:underline underline-offset-4">
                        Review <PiArrowRight aria-hidden="true" />
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
            {!alerts.length && (
              <li className="flex flex-col items-center text-center gap-2 py-6">
                <PiCheckCircle className="text-3xl text-green-500" aria-hidden="true" />
                <span className="font-serif text-sm text-adm-muted">You’re all caught up. Nothing needs your attention right now.</span>
              </li>
            )}
          </ul>
        </Panel>
      </div>
    </>
  );
}
