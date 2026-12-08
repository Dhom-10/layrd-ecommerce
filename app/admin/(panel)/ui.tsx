import { ReactNode } from "react";
import Link from "next/link";
import { PiTrendUp, PiTrendDown, PiArrowRight, PiArrowUpRight } from "react-icons/pi";
import { OrderStatus } from "@/lib/adminData";

/** Shared building blocks for the admin dashboard. Colours come from the admin theme (globals.css). */

export function PageTitle({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
      <div>
        <h1 className="font-sans font-semibold text-2xl md:text-[26px] tracking-[0.18em] uppercase text-adm-title">{title}</h1>
        {subtitle && <p className="font-serif italic text-base md:text-lg text-adm-muted mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}

export function Panel({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`bg-adm-surface border border-adm-line rounded-xl ${className}`}>
      {children}
    </section>
  );
}

export function PanelHeader({ title, action }: { title: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex justify-between items-center gap-4 px-5 py-4 border-b border-adm-line">
      <h2 className="font-sans font-semibold text-sm md:text-base tracking-[0.15em] uppercase text-adm-title">{title}</h2>
      {action}
    </div>
  );
}

export function StatCard({
  label,
  value,
  change,
  icon,
  note,
  href,
  onClick,
  active = false,
}: {
  label: string;
  value: string;
  change?: number;
  icon?: ReactNode;
  /** Small grey text shown when there's no week-over-week change */
  note?: string;
  /** Makes the whole card a link with a hover effect */
  href?: string;
  /** Makes the whole card a button (for example a filter) with a hover effect */
  onClick?: () => void;
  /** Highlights a button card, e.g. when its filter is on */
  active?: boolean;
}) {
  const up = (change ?? 0) > 0;
  const down = (change ?? 0) < 0;
  const body = (
    <>
      <div className="flex justify-between items-center gap-2">
        <p className="font-montserrat text-xs uppercase tracking-[0.15em] text-adm-muted transition-colors group-hover:text-adm-accent">{label}</p>
        <span
          className="size-9 rounded-lg bg-cookie/15 text-adm-accent text-xl flex items-center justify-center transition-all duration-300 group-hover:bg-cookie group-hover:text-black group-hover:scale-110 group-hover:-rotate-6"
          aria-hidden="true"
        >
          {icon}
        </span>
      </div>
      <p className={`font-sans font-semibold tracking-[0.02em] mt-2 tabular-nums leading-tight ${value.length > 14 ? "text-xl" : "text-[28px]"}`}>{value}</p>
      {change !== undefined ? (
        <p className="font-montserrat text-xs mt-3 flex items-center gap-2 text-adm-muted">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium ${
              up ? "bg-green-500/15 text-green-500" : down ? "bg-red-500/15 text-red-500" : "bg-adm-raised"
            }`}
          >
            {up ? <PiTrendUp aria-hidden="true" /> : down ? <PiTrendDown aria-hidden="true" /> : <PiArrowRight aria-hidden="true" />}
            {up ? "+" : ""}
            {change.toFixed(1)}%
          </span>
          vs last week
        </p>
      ) : (
        note && <p className="font-montserrat text-xs mt-3 text-adm-muted">{note}</p>
      )}
      {(href || onClick) && (
        <span
          className="absolute bottom-4 right-4 size-7 rounded-full bg-cookie/15 text-adm-accent flex items-center justify-center opacity-0 translate-y-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0"
          aria-hidden="true"
        >
          <PiArrowUpRight />
        </span>
      )}
    </>
  );

  const interactive = `group relative p-5 flex flex-col text-left bg-adm-surface border rounded-xl transition-all duration-300 ease-out hover:-translate-y-1 hover:border-cookie/60 hover:shadow-[0_12px_30px_-12px_rgba(201,142,85,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cookie active:translate-y-0 active:scale-[0.99] ${
    active ? "border-cookie bg-cookie/[0.07]" : "border-adm-line"
  }`;

  if (href) {
    return (
      <Link href={href} aria-label={`${label}: ${value}. View details`} className={interactive}>
        {body}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-pressed={active} aria-label={`${label}: ${value}. Filter the list`} className={interactive}>
        {body}
      </button>
    );
  }
  return <Panel className="p-5 flex flex-col">{body}</Panel>;
}

const statusStyles: Record<OrderStatus, { pill: string; dot: string }> = {
  Processing: { pill: "bg-cookie/15 text-adm-accent", dot: "bg-cookie" },
  "Out for delivery": { pill: "bg-sky-500/15 text-sky-500", dot: "bg-sky-500" },
  Delivered: { pill: "bg-green-500/15 text-green-500", dot: "bg-green-500" },
  "Pending Payment": { pill: "bg-red-500/15 text-red-500", dot: "bg-red-500" },
  Refunded: { pill: "bg-adm-raised text-adm-muted line-through", dot: "bg-adm-muted" },
};

export function StatusText({ status }: { status: OrderStatus }) {
  const s = statusStyles[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-montserrat text-xs font-medium whitespace-nowrap ${s.pill}`}>
      <span className={`size-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
      {status}
    </span>
  );
}

export function Pill({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "danger" | "warning" | "success" }) {
  const tones = {
    neutral: "bg-adm-raised text-adm-muted",
    danger: "bg-red-500/15 text-red-500",
    warning: "bg-yellow-500/15 text-yellow-600",
    success: "bg-green-500/15 text-green-500",
  };
  return (
    <span className={`inline-block rounded-full px-2.5 py-1 font-montserrat text-[11px] font-medium uppercase tracking-wider whitespace-nowrap ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Th({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return (
    <th className={`text-left font-montserrat font-medium text-[11px] uppercase tracking-[0.12em] text-adm-muted px-4 py-3 whitespace-nowrap ${className}`}>
      {children}
    </th>
  );
}

export function Td({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return <td className={`px-4 py-3.5 font-serif text-sm text-adm-fg whitespace-nowrap ${className}`}>{children}</td>;
}

export function ButtonGold({ children, className = "", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`bg-cookie text-black font-montserrat font-medium text-sm tracking-wide px-4 h-10 rounded-md hover:bg-cream transition-colors disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

export function DarkInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full h-10 bg-adm-bg border border-adm-line-strong rounded-md px-3 font-serif text-sm normal-case tracking-normal text-adm-fg outline-none placeholder:text-adm-muted focus:border-cookie focus:ring-2 focus:ring-cookie/25 transition-colors ${props.className ?? ""}`}
    />
  );
}

/** On/off switch (gold when on). */
export function Switch({ on, onChange, label }: { on: boolean; onChange: (on: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative shrink-0 w-10 h-6 rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cookie/50 ${on ? "bg-cookie" : "bg-adm-line-strong"}`}
    >
      <span className={`absolute top-1 size-4 rounded-full bg-[#fff] shadow transition-all duration-200 ${on ? "left-5" : "left-1"}`} />
    </button>
  );
}

/** Segmented control with a sliding gold highlight. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  render,
}: {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  render?: (v: T) => ReactNode;
}) {
  const i = Math.max(0, options.indexOf(value));
  return (
    <div
      className="relative bg-adm-raised/60 border border-adm-line rounded-lg p-1 grid text-xs font-montserrat"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      role="tablist"
      aria-label={label}
    >
      <span
        className="absolute top-1 bottom-1 left-1 rounded-md bg-cookie transition-transform duration-300 ease-out"
        style={{ width: `calc((100% - 0.5rem) / ${options.length})`, transform: `translateX(${i * 100}%)` }}
        aria-hidden="true"
      />
      {options.map((o) => (
        <button
          key={o}
          type="button"
          role="tab"
          aria-selected={value === o}
          onClick={() => onChange(o)}
          className={`relative px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${value === o ? "text-black font-medium" : "text-adm-muted hover:text-adm-fg"}`}
        >
          {render ? render(o) : o}
        </button>
      ))}
    </div>
  );
}
