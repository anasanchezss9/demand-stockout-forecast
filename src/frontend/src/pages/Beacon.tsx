import { useMemo, useState } from "react";
import clsx from "clsx";
import { AlertTriangle, ArrowRight, BellRing, Boxes, CircleDollarSign, Mail, MessageSquareText, Siren, Target, X } from "lucide-react";
import type { Go } from "../App";
import { ALERTS, CATEGORIES, CATEGORY_LABEL, CELLS, COUNTRIES, RISK_LABEL, SKUS, cellOf, countryOf, countryScore, type Category, type Cell } from "../data/model";
import { fmt, fmtMoney, pct, useT } from "../i18n";
import { Bar, Card, CardTitle, Kpi, Light, STATUS_STYLE, SectionHeader, StatusPill } from "../components/ui";

const CHANNEL_ICON = { Genie: MessageSquareText, Email: Mail, Slack: BellRing, Teams: BellRing };

export default function BeaconPage({ go }: { go: Go }) {
  const t = useT();
  const [selected, setSelected] = useState<Cell | null>(cellOf("BR", "Fragrance"));
  const totalRisk = CELLS.reduce((s, c) => s + c.revenueAtRisk, 0);
  const reds = CELLS.filter((c) => c.status === "red").length;
  const yellows = CELLS.filter((c) => c.status === "yellow").length;
  const skusAtRisk = SKUS.filter((s) => s.status !== "green").length;

  const ranking = useMemo(
    () => COUNTRIES.map((c) => ({ ...c, ...countryScore(c.code) })).sort((a, b) => b.atRisk - a.atRisk),
    [],
  );
  const maxRisk = ranking[0].atRisk;

  return (
    <>
      <SectionHeader
        eyebrow={t({ en: "Predictive beacon · LATAM view", pt: "Farol preditivo · visão LATAM" })}
        title={t({ en: "Where to focus attention this holiday cycle", pt: "Onde focar a atenção neste ciclo de Natal" })}
        description={t({
          en: "Genie stops looking only at the closed cycle. Machine learning models forecast the demand of each country and category and light the beacon before the stockout, the excess stock or the supplier delay.",
          pt: "O Genie deixa de olhar só o ciclo fechado. Modelos de machine learning preveem a demanda de cada país e categoria e acendem o farol antes da ruptura, do excesso de estoque ou do atraso de fornecedor.",
        })}
      />

      <div data-tour="kpis-beacon" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi tone="bad" icon={<CircleDollarSign size={20} />} label={t({ en: "Revenue at risk this cycle", pt: "Receita em risco no ciclo" })} value={fmtMoney(totalRisk)} hint={t({ en: "Stockout + excess, if nothing is done", pt: "Ruptura + excesso, se nada for feito" })} />
        <Kpi tone="bad" icon={<Siren size={20} />} label={t({ en: "Red beacons", pt: "Faróis vermelhos" })} value={`${reds}`} hint={t({ en: `${yellows} on watch · ${CELLS.length - reds - yellows} under control`, pt: `${yellows} em atenção · ${CELLS.length - reds - yellows} sob controle` })} />
        <Kpi tone="warn" icon={<Boxes size={20} />} label={t({ en: "SKUs with forecast risk", pt: "SKUs com risco previsto" })} value={`${skusAtRisk}`} hint={t({ en: "Stockout, expiry or supplier", pt: "Ruptura, validade ou fornecedor" })} />
        <Kpi tone="brand" icon={<Target size={20} />} label={t({ en: "Forecast accuracy for the cycle", pt: "Acuracidade prevista do ciclo" })} value="91%" hint={t({ en: "If the suggested actions are applied (today: 68%)", pt: "Se as ações sugeridas forem aplicadas (hoje: 68%)" })} />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[1fr_380px]">
        <Card tour="beacon-map">
          <CardTitle
            title={t({ en: "Beacon by country and category", pt: "Farol por país e categoria" })}
            subtitle={t({ en: "Click a square to see the reason and the recommended action", pt: "Clique em um quadrado para ver o motivo e a ação recomendada" })}
            right={
              <div className="hidden items-center gap-3 text-xs text-ink-500 md:flex">
                {(["red", "yellow", "green"] as const).map((s) => (
                  <span key={s} className="flex items-center gap-1.5">
                    <Light status={s} size={9} /> {t(STATUS_STYLE[s].label)}
                  </span>
                ))}
              </div>
            }
          />
          <div className="overflow-x-auto px-5 pb-5">
            <table className="w-full min-w-[720px] border-separate border-spacing-1.5">
              <thead>
                <tr>
                  <th />
                  {CATEGORIES.map((cat) => (
                    <th key={cat} className="pb-1 text-center text-xs font-semibold text-ink-500">
                      {t(CATEGORY_LABEL[cat])}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COUNTRIES.map((c) => (
                  <tr key={c.code}>
                    <td className="pr-2 text-sm font-semibold whitespace-nowrap text-ink-800">
                      <span className="mr-1.5 text-lg">{c.flag}</span>
                      {t(c.name)}
                    </td>
                    {CATEGORIES.map((cat) => (
                      <HeatCell key={cat} cell={cellOf(c.code, cat)} active={selected?.country === c.code && selected?.category === cat} onClick={setSelected} />
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {selected ? <CellDetail cell={selected} onClose={() => setSelected(null)} go={go} /> : <AlertsFeed />}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[1fr_380px]">
        <Card tour="ranking">
          <CardTitle
            title={t({ en: "Country ranking by revenue at risk", pt: "Ranking de países por receita em risco" })}
            subtitle={t({ en: "Where the LATAM team should concentrate effort first", pt: "Onde o time de LATAM deve concentrar esforço primeiro" })}
          />
          <div className="space-y-3 px-5 pb-5">
            {ranking.map((r, i) => (
              <div key={r.code} className="grid grid-cols-[24px_140px_1fr_110px_150px] items-center gap-3">
                <span className="text-sm font-bold text-ink-400">{i + 1}</span>
                <span className="text-sm font-semibold text-ink-800">
                  <span className="mr-1.5">{r.flag}</span>
                  {t(r.name)}
                </span>
                <Bar value={r.atRisk} max={maxRisk} color={STATUS_STYLE[r.status].hex} />
                <span className="text-right text-sm font-semibold text-ink-900">{fmtMoney(r.atRisk)}</span>
                <span className="flex justify-end gap-1">
                  {Array.from({ length: r.red }).map((_, k) => (
                    <Light key={`r${k}`} status="red" size={10} />
                  ))}
                  {Array.from({ length: r.yellow }).map((_, k) => (
                    <Light key={`y${k}`} status="yellow" size={10} />
                  ))}
                  {Array.from({ length: r.green }).map((_, k) => (
                    <Light key={`g${k}`} status="green" size={10} />
                  ))}
                </span>
              </div>
            ))}
          </div>
        </Card>
        {selected ? <AlertsFeed /> : null}
      </div>
    </>
  );
}

function HeatCell({ cell, active, onClick }: { cell: Cell; active: boolean; onClick: (c: Cell) => void }) {
  const t = useT();
  const s = STATUS_STYLE[cell.status];
  const delta = cell.forecast / cell.plan - 1;
  return (
    <td>
      <button
        onClick={() => onClick(cell)}
        className={clsx(
          "flex h-[68px] w-full flex-col justify-between rounded-xl border p-2.5 text-left transition hover:-translate-y-0.5 hover:shadow-md",
          s.bg,
          s.border,
          active && "ring-2 ring-brand-500 ring-offset-1",
        )}
      >
        <span className="flex items-center justify-between">
          <Light status={cell.status} size={11} pulse />
          <span className={clsx("text-[11px] font-bold", s.text)}>
            {delta >= 0 ? "+" : ""}
            {Math.round(delta * 100)}%
          </span>
        </span>
        <span className="truncate text-[11px] leading-tight text-ink-600">{cell.status === "green" ? t({ en: "Under control", pt: "Sob controle" }) : t(RISK_LABEL[cell.risk])}</span>
      </button>
    </td>
  );
}

function CellDetail({ cell, onClose, go }: { cell: Cell; onClose: () => void; go: Go }) {
  const t = useT();
  const c = countryOf(cell.country);
  const s = STATUS_STYLE[cell.status];
  const max = Math.max(cell.plan, cell.high, cell.stock) * 1.08;
  const sku = SKUS.find((k) => k.country === cell.country && k.category === cell.category);
  return (
    <Card tour="beacon-detail" className={clsx("animate-fade-up overflow-hidden border-2", s.border)}>
      <div className={clsx("flex items-start justify-between px-5 py-4", s.bg)}>
        <div>
          <p className="text-xs font-medium text-ink-500">
            {c.flag} {t(c.name)} · {t(CATEGORY_LABEL[cell.category as Category])}
          </p>
          <p className={clsx("mt-1 text-lg font-bold", s.text)}>{cell.status === "green" ? t({ en: "Under control", pt: "Sob controle" }) : t(RISK_LABEL[cell.risk])}</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusPill status={cell.status} />
          <button onClick={onClose} className="rounded-lg p-1 text-ink-400 hover:bg-white">
            <X size={16} />
          </button>
        </div>
      </div>
      <div className="space-y-4 px-5 py-4">
        <div className="space-y-2.5">
          <Row label={t({ en: "Planned", pt: "Planejado" })} value={cell.plan} max={max} color="#94a3b8" />
          <Row label={t({ en: "Model forecast", pt: "Previsão do modelo" })} value={cell.forecast} max={max} color={s.hex} band={[cell.low, cell.high]} />
          <Row label={t({ en: "Available stock", pt: "Estoque disponível" })} value={cell.stock} max={max} color="#ea7600" />
        </div>
        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="rounded-xl bg-ink-50 p-2.5">
            <p className="text-[11px] text-ink-500">{t({ en: "UDR (no stock on site)", pt: "TDNA (sem estoque no site)" })}</p>
            <p className="text-lg font-bold text-ink-900">{pct(cell.ina)}</p>
          </div>
          <div className="rounded-xl bg-ink-50 p-2.5">
            <p className="text-[11px] text-ink-500">{t({ en: "Revenue at risk", pt: "Receita em risco" })}</p>
            <p className="text-lg font-bold text-ink-900">{cell.revenueAtRisk ? fmtMoney(cell.revenueAtRisk) : "—"}</p>
          </div>
        </div>
        <div>
          <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-700">
            <AlertTriangle size={13} className="text-brand-600" /> {t({ en: "Why the beacon lit up", pt: "Por que o farol acendeu" })}
          </p>
          <p className="mt-1 text-sm text-ink-600">{t(cell.reason)}</p>
        </div>
        <div className="rounded-xl border border-brand-100 bg-brand-50 p-3">
          <p className="text-xs font-semibold text-brand-800">{t({ en: "Recommended action", pt: "Ação recomendada" })}</p>
          <p className="mt-0.5 text-sm text-brand-900">{t(cell.action)}</p>
        </div>
        {sku && (
          <button
            onClick={() => go("forecast", sku.sku)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-ink-800"
          >
            {t({ en: "View forecast for ", pt: "Ver previsão de " })}
            {t(sku.name).split(" ").slice(0, 3).join(" ")} <ArrowRight size={15} />
          </button>
        )}
      </div>
    </Card>
  );
}

function Row({ label, value, max, color, band }: { label: string; value: number; max: number; color: string; band?: [number, number] }) {
  const t = useT();
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs">
        <span className="text-ink-500">{label}</span>
        <span className="font-semibold text-ink-900">
          {fmt(value)}
          {band && <span className="font-normal text-ink-400"> ({fmt(band[0])} {t({ en: "to", pt: "a" })} {fmt(band[1])})</span>}
        </span>
      </div>
      <div className="relative h-2.5 w-full rounded-full bg-ink-100">
        {band && (
          <div
            className="absolute top-0 h-full rounded-full opacity-25"
            style={{ left: `${(band[0] / max) * 100}%`, width: `${((band[1] - band[0]) / max) * 100}%`, background: color }}
          />
        )}
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(value / max) * 100}%`, background: color }} />
      </div>
    </div>
  );
}

function AlertsFeed() {
  const t = useT();
  return (
    <Card>
      <CardTitle icon={<BellRing size={17} />} title={t({ en: "Proactive alerts", pt: "Alertas proativos" })} subtitle={t({ en: "Sent automatically for each country", pt: "Enviados automaticamente para cada país" })} />
      <div className="space-y-2 px-4 pb-4">
        {ALERTS.map((a) => {
          const Icon = CHANNEL_ICON[a.channel];
          return (
            <div key={a.id} className="flex gap-3 rounded-xl border border-ink-100 p-3 hover:bg-ink-50">
              <Light status={a.status} size={10} pulse />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink-900">
                  {countryOf(a.country).flag} {t(a.title)}
                </p>
                <p className="text-xs text-ink-500">{t(a.detail)}</p>
                <p className="mt-1 flex items-center gap-1 text-[11px] text-ink-400">
                  <Icon size={11} /> {a.channel} · {t(a.time)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
