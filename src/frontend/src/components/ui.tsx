import clsx from "clsx";
import type { ReactNode } from "react";
import type { Bi } from "../i18n";
import { useT } from "../i18n";
import type { Status } from "../data/model";

export const STATUS_STYLE: Record<Status, { dot: string; bg: string; text: string; border: string; label: Bi; hex: string }> = {
  red: { dot: "bg-bad-500", bg: "bg-bad-50", text: "text-bad-700", border: "border-bad-100", label: { en: "Act now", pt: "Agir agora" }, hex: "#e03b3b" },
  yellow: { dot: "bg-warn-500", bg: "bg-warn-50", text: "text-warn-700", border: "border-warn-100", label: { en: "Watch", pt: "Atenção" }, hex: "#f0a400" },
  green: { dot: "bg-ok-500", bg: "bg-ok-50", text: "text-ok-700", border: "border-ok-100", label: { en: "Under control", pt: "Sob controle" }, hex: "#2f9e44" },
};

export function Card({ children, className, tour }: { children: ReactNode; className?: string; tour?: string }) {
  return <div data-tour={tour} className={clsx("rounded-2xl border border-ink-200/70 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)]", className)}>{children}</div>;
}

export function CardTitle({ icon, title, subtitle, right }: { icon?: ReactNode; title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-3">
      <div className="flex items-start gap-2.5">
        {icon && <div className="mt-0.5 text-brand-600">{icon}</div>}
        <div>
          <h3 className="text-[15px] font-semibold text-ink-900">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs text-ink-500">{subtitle}</p>}
        </div>
      </div>
      {right}
    </div>
  );
}

export function Light({ status, size = 14, pulse = false }: { status: Status; size?: number; pulse?: boolean }) {
  return (
    <span
      className={clsx("inline-block shrink-0 rounded-full", STATUS_STYLE[status].dot, pulse && status === "red" && "animate-glow")}
      style={{ width: size, height: size }}
    />
  );
}

export function StatusPill({ status, children }: { status: Status; children?: ReactNode }) {
  const t = useT();
  const s = STATUS_STYLE[status];
  return (
    <span className={clsx("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium", s.bg, s.text, s.border)}>
      <Light status={status} size={7} />
      {children ?? t(s.label)}
    </span>
  );
}

export function Kpi({
  label,
  value,
  hint,
  icon,
  tone = "ink",
}: {
  label: string;
  value: string;
  hint?: string;
  icon: ReactNode;
  tone?: "ink" | "bad" | "warn" | "ok" | "brand";
}) {
  const toneCls = {
    ink: "bg-ink-100 text-ink-700",
    bad: "bg-bad-50 text-bad-500",
    warn: "bg-warn-50 text-warn-700",
    ok: "bg-ok-50 text-ok-700",
    brand: "bg-brand-50 text-brand-600",
  }[tone];
  return (
    <Card className="p-4">
      <div className="flex items-center gap-3">
        <div className={clsx("flex h-10 w-10 items-center justify-center rounded-xl", toneCls)}>{icon}</div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-ink-500">{label}</p>
          <p className="text-2xl font-bold tracking-tight text-ink-900">{value}</p>
        </div>
      </div>
      {hint && <p className="mt-2 text-xs text-ink-500">{hint}</p>}
    </Card>
  );
}

export function SectionHeader({ eyebrow, title, description, right }: { eyebrow: string; title: string; description: string; right?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">{eyebrow}</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink-900">{title}</h1>
        <p className="mt-1 max-w-3xl text-sm text-ink-500">{description}</p>
      </div>
      {right}
    </div>
  );
}

export function Bar({ value, max, color }: { value: number; max: number; color: string }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-ink-100">
      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: color }} />
    </div>
  );
}
