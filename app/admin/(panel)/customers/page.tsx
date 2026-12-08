"use client";

import { use, useState } from "react";
import { PiMagnifyingGlass, PiStar, PiStarFill, PiTote, PiIdentificationCard, PiStorefront, PiEnvelope } from "react-icons/pi";
import { money } from "@/lib/adminData";
import { useAdmin } from "@/context/AdminContext";
import { summarizeCustomers } from "@/lib/adminStats";
import { PageTitle, Panel, StatCard, Td, Th } from "../ui";
import AccountRoles from "../AccountRoles";

export default function AdminCustomersPage({ searchParams }: { searchParams: Promise<{ q?: string; type?: string }> }) {
  const { q, type: typeParam } = use(searchParams);
  const [query, setQuery] = useState(q ?? "");
  const { orders, loading } = useAdmin();
  const customers = summarizeCustomers(orders);
  // Stars are a quick personal marker kept in this session
  const [starred, setStarred] = useState<string[]>([]);
  const [type, setType] = useState<"All" | "Retail" | "Wholesale">(typeParam === "Wholesale" || typeParam === "Retail" ? typeParam : "All");
  // Turned on by the "Active this month" card
  const [activeOnly, setActiveOnly] = useState(false);
  const thisMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();

  const shown = customers.filter(
    (c) =>
      (type === "All" || c.type === type) &&
      (!activeOnly || c.lastOrder >= thisMonth) &&
      `${c.id} ${c.name} ${c.email}`.toLowerCase().includes(query.trim().toLowerCase())
  );
  const totalOrders = customers.reduce((n, c) => n + c.orders, 0);
  const avg = totalOrders ? customers.reduce((n, c) => n + c.totalSpent, 0) / totalOrders : 0;

  return (
    <>
      <PageTitle title="Customers" subtitle="View customers, track orders, refunds" />
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
        <StatCard
          label="Customers"
          value={String(customers.length)}
          icon={<PiEnvelope />}
          note="Show everyone"
          active={type === "All" && !activeOnly}
          onClick={() => {
            setType("All");
            setActiveOnly(false);
          }}
        />
        <StatCard label="Avg order" value={money(avg)} icon={<PiTote />} note="See all orders" href="/admin/orders" />
        <StatCard
          label="Active this month"
          value={String(customers.filter((c) => c.lastOrder >= thisMonth).length)}
          icon={<PiIdentificationCard />}
          note={activeOnly ? "Filter on · click to clear" : "Ordered since the 1st"}
          active={activeOnly}
          onClick={() => setActiveOnly((a) => !a)}
        />
        <StatCard
          label="Wholesale"
          value={String(customers.filter((c) => c.type === "Wholesale").length)}
          icon={<PiStorefront />}
          note="Show wholesale only"
          active={type === "Wholesale"}
          onClick={() => setType((t) => (t === "Wholesale" ? "All" : "Wholesale"))}
        />
      </div>

      <Panel className="mt-8">
        <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between p-5">
          <label className="flex items-center gap-3 bg-adm-raised rounded-lg h-11 px-4 w-full md:w-[340px]">
            <PiMagnifyingGlass className="text-xl" aria-hidden="true" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search customers by name, email, ID.."
              aria-label="Search customers"
              className="bg-transparent outline-none font-serif text-sm flex-1"
            />
          </label>
          <div className="flex gap-2">
            {(["All", "Retail", "Wholesale"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={`text-xs font-montserrat px-3 py-1.5 rounded-full border ${type === t ? "bg-cookie text-black border-cookie" : "border-white/30"}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="relative overflow-x-auto">
          <table className="w-full">
            <thead className="bg-adm-raised">
              <tr>
                <Th>
                  <span className="sr-only">Starred</span>
                </Th>
                <Th>ID</Th>
                <Th>Name</Th>
                <Th>Contact</Th>
                <Th>Orders</Th>
                <Th>Total Spent</Th>
                <Th>Type</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <Td className="italic">Loading customers…</Td>
                </tr>
              )}
              {!loading && shown.length === 0 && (
                <tr>
                  <Td className="italic">No customers found.</Td>
                </tr>
              )}
              {shown.map((c, i) => (
                <tr key={c.email} className={i % 2 ? "bg-adm-surface" : "bg-adm-raised"}>
                  <Td>
                    <button
                      onClick={() => setStarred((list) => (list.includes(c.email) ? list.filter((x) => x !== c.email) : [...list, c.email]))}
                      aria-label={starred.includes(c.email) ? `Unstar ${c.name}` : `Star ${c.name}`}
                      className="text-cookie text-lg"
                    >
                      {starred.includes(c.email) ? <PiStarFill /> : <PiStar />}
                    </button>
                  </Td>
                  <Td>{c.id}</Td>
                  <Td>{c.name}</Td>
                  <Td className="text-white/60">{c.email}</Td>
                  <Td>{c.orders}</Td>
                  <Td className="text-cookie">{money(c.totalSpent)}</Td>
                  <Td className={c.type === "Wholesale" ? "text-cookie font-semibold" : "text-white/60"}>{c.type}</Td>
                  <Td>
                    <a href={`mailto:${c.email}`} className="text-xs underline text-cookie">
                      Email
                    </a>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <AccountRoles />
    </>
  );
}
