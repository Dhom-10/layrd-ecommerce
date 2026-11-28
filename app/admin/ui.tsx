import { ReactNode } from "react";
import { PiTrendUp, PiTrendDown, PiArrowRight } from "react-icons/pi";
import { OrderStatus } from "@/lib/adminData";

/** Shared building blocks for the admin + wholesale dashboards. */

export function PageTitle({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8">
      <div>
        <h1 className="font-sans font-semibold text-2xl md:text-[28px] tracking-[0.2em] uppercase text-cream">{title}</h1>
        {subtitle && <p className="font-serif italic text-lg md:text-xl text-white/50 mt-2">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`bg-[#3f3f3f] border border-cookie/70 rounded-sm ${className}`}>{children}</section>;
}

export function StatCard({
  label,
  value,
  change,
  icon,
}: {
  label: string;
  value: string;
  change?: number;
  icon?: ReactNode;
}) {
  return (
    <Panel className="p-5">
      <div className="flex justify-between items-start gap-2">
        <p className="font-sans font-semibold text-sm tracking-[0.15em] uppercase">{label}</p>
        <span className="text-2xl text-white/90">{icon}</span>
      </div>
      <p className="font-sans font-semibold text-2xl md:text-[28px] tracking-[0.05em] mt-3">{value}</p>
      {change !== undefined && (
        <p className="font-montserrat text-xs mt-4 flex items-center gap-2">
          {change > 0 ? (
            <PiTrendUp className="text-green-400 text-lg" aria-hidden="true" />
          ) : change < 0 ? (
            <PiTrendDown className="text-red-400 text-lg" aria-hidden="true" />
          ) : (
            <PiArrowRight className="text-lg" aria-hidden="true" />
          )}
          <span className={change > 0 ? "text-green-400" : change < 0 ? "text-red-400" : ""}>
            {change > 0 ? "+" : ""}
            {change.toFixed(2)}%
          </span>
          vs last week
        </p>
      )}
    </Panel>
  );
}

export function StatusText({ status }: { status: OrderStatus }) {
  const styles: Record<OrderStatus, string> = {
    Processing: "text-cookie",
    "Out for delivery": "text-white underline font-semibold",
    Delivered: "text-white/80 font-semibold",
    "Pending Payment": "text-red-400",
    Refunded: "text-white/50 line-through",
  };
  return <span className={`font-serif text-sm ${styles[status]}`}>{status}</span>;
}

export function Pill({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "danger" | "warning" | "success" }) {
  const tones = {
    neutral: "border-white/50 text-white/80",
    danger: "border-red-500 text-red-400",
    warning: "border-yellow-600 text-yellow-500",
    success: "border-green-500 text-green-400",
  };
  return (
    <span className={`inline-block border rounded-full px-3 py-1 text-[10px] uppercase tracking-wider whitespace-nowrap ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Th({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return <th className={`text-left font-serif italic font-normal text-base md:text-lg px-4 py-3 whitespace-nowrap ${className}`}>{children}</th>;
}

export function Td({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return <td className={`px-4 py-3 font-serif text-sm text-white/85 whitespace-nowrap ${className}`}>{children}</td>;
}

export function ButtonGold({ children, className = "", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`bg-cookie text-black font-montserrat font-medium text-sm tracking-wider px-4 h-10 rounded-sm hover:bg-cream disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

export function DarkInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full h-10 bg-[#2a2a2a] border border-cookie rounded-sm px-3 font-serif text-sm text-white outline-none focus:ring-1 focus:ring-cookie ${props.className ?? ""}`}
    />
  );
}
