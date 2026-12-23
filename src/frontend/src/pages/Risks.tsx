import { useState } from "react";
import clsx from "clsx";
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";
import { ArrowRight, CalendarClock, PackageX, ShoppingCart, Truck } from "lucide-react";
import type { Go } from "../App";
import { CATEGORY_LABEL, COUNTRIES, CYCLE, FEATURED, INA_SERIES, RISK_LABEL, SKUS, countryOf, type RiskType } from "../data/model";
import { fmt, pct, useT, type Bi } from "../i18n";
import { Card, CardTitle, Kpi, Light, STATUS_STYLE, SectionHeader } from "../components/ui";

type Filter = "All" | Exclude<RiskType, "Under control">;
const FILTERS: Filter[] = ["All", "Stockout", "Supplier", "Plan error", "Excess / expiry"];
const FILTER_LABEL: Record<Filter, Bi> = {
  All: { en: "All", pt: "Todos" },
  Stockout: RISK_LABEL.Stockout,
  Supplier: RISK_LABEL.Supplier,
  "Plan error": RISK_LABEL["Plan error"],
  "Excess / expiry": RISK_LABEL["Excess / expiry"],
};

const SUPPLIERS = [
  { name: "Cierres del Sur", country: "AR", delay: 9, skus: 2, item: { en: "Flip-top caps 300ml", pt: "Tampas flip-top 300ml" } },
  { name: "Estojos Brasil", country: "BR", delay: 2, skus: 2, item: { en: "Gift set boxes", pt: "Caixas de kit presente" } },
  { name: "Envase Sudeste", country: "BR", delay: 1, skus: 1, item: { en: "400ml bottles", pt: "Frascos 400ml" } },
  { name: "Essências SP", country: "BR", delay: 0, skus: 2, item: { en: "Fragrance oils", pt: "Essências" } },
  { name: "Raízes Amazônia", country: "BR", delay: 0, skus: 2, item: { en: "Biodiversity actives", pt: "Ativos da biodiversidade" } },
];

export default function RisksPage({ go }: { go: Go }) {
  const t = useT();
  const [filter, setFilter] = useState<Filter>("All");
  const rows = SKUS.filter((s) => filter === "All" || s.risk === filter).sort((a, b) => b.probability - a.probability);
  const ruptures = SKUS.filter((s) => s.ruptureDay !== null);
  const expiry = SKUS.filter((s) => s.expiryDays !== null && s.expiryDays < 120);
  const suppliers = SKUS.filter((s) => s.supplierDelay >= 5);

  return (
    <>
      <SectionHeader
        eyebrow={t({ en: "Stockout, inventory and suppliers", pt: "Ruptura, estoque e fornecedor" })}
        title={t({ en: "What will run out and what will sit idle, by SKU", pt: "O que vai faltar e o que vai sobrar, por SKU" })}
        description={t({
          en: "The model crosses forecast demand with stock, expiry dates, supplier delays and UDR. That way the team acts on day 4 of the cycle, not in the post-mortem.",
          pt: "O modelo cruza a demanda prevista com estoque, prazos de validade, atrasos de fornecedores e TDNA. Assim o time age no dia 4 do ciclo, e não no pós-mortem.",
        })}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          tone="bad"
          icon={<PackageX size={20} />}
          label={t({ en: "SKUs with forecast stockout", pt: "SKUs com ruptura prevista" })}
          value={`${ruptures.length}`}
          hint={t({ en: `First stockout on day ${Math.min(...ruptures.map((r) => r.ruptureDay!))} of the cycle`, pt: `Primeira ruptura no dia ${Math.min(...ruptures.map((r) => r.ruptureDay!))} do ciclo` })}
        />
        <Kpi tone="warn" icon={<CalendarClock size={20} />} label={t({ en: "SKUs at expiry risk", pt: "SKUs com risco de validade" })} value={`${expiry.length}`} hint={t({ en: "Expire within 120 days with stock above demand", pt: "Vencem em até 120 dias com estoque acima da demanda" })} />
        <Kpi tone="bad" icon={<Truck size={20} />} label={t({ en: "Suppliers running late", pt: "Fornecedores com atraso" })} value={`${new Set(suppliers.map((s) => s.supplier)).size}`} hint={t({ en: `${suppliers.length} SKUs affected`, pt: `${suppliers.length} SKUs afetados` })} />
        <Kpi tone="brand" icon={<ShoppingCart size={20} />} label={t({ en: "UDR Brazil · Fragrance", pt: "TDNA Brasil · Perfumaria" })} value={pct(INA_SERIES[INA_SERIES.length - 1].BR)} hint={t({ en: "Consultants tried to buy and there was no stock", pt: "Consultoras tentaram comprar e não havia estoque" })} />
      </div>

      <Card tour="timeline" className="mt-5">
        <CardTitle
          title={t({ en: "Cycle timeline by SKU", pt: "Linha do tempo do ciclo por SKU" })}
          subtitle={t({ en: `How long stock lasts within the ${CYCLE.businessDays} business days of the cycle`, pt: `Até quando o estoque dura dentro dos ${CYCLE.businessDays} dias úteis do ciclo` })}
          right={
            <div className="flex flex-wrap gap-1.5">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={clsx(
                    "rounded-full px-3 py-1 text-xs font-medium transition",
                    filter === f ? "bg-ink-900 text-white" : "bg-ink-100 text-ink-600 hover:bg-ink-200",
                  )}
                >
                  {t(FILTER_LABEL[f])}
                </button>
              ))}
            </div>
          }
        />
        <div className="overflow-x-auto px-5 pb-5">
          <table className="w-full min-w-[980px] text-sm">
            <thead>
              <tr className="text-left text-xs text-ink-500">
                <th className="py-2 font-medium">SKU</th>
                <th className="font-medium">{t({ en: "Risk", pt: "Risco" })}</th>
                <th className="text-right font-medium">{t({ en: "Plan", pt: "Plano" })}</th>
                <th className="text-right font-medium">{t({ en: "Forecast", pt: "Previsão" })}</th>
                <th className="text-right font-medium">{t({ en: "Stock", pt: "Estoque" })}</th>
                <th className="w-[300px] pl-6 font-medium">{t({ en: "Coverage in the cycle", pt: "Cobertura no ciclo" })}</th>
                <th className="text-right font-medium">{t({ en: "Probability", pt: "Probabilidade" })}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => {
                const st = STATUS_STYLE[s.status];
                const featured = FEATURED.some((f) => f.sku === s.sku);
                const country = countryOf(s.country);
                return (
                  <tr key={s.sku} className="border-t border-ink-100 hover:bg-ink-50/60">
                    <td className="py-3">
                      <div className="flex items-center gap-2.5">
                        <Light status={s.status} size={10} pulse />
                        <div>
                          <p className="font-semibold text-ink-900">{t(s.name)}</p>
                          <p className="text-[11px] text-ink-400">
                            {country.flag} {t(country.name)} · {t(CATEGORY_LABEL[s.category])} · {s.sku}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={clsx("rounded-full px-2 py-0.5 text-xs font-medium", st.bg, st.text)}>{t(RISK_LABEL[s.risk])}</span>
                      {s.supplierDelay >= 5 && <p className="mt-1 text-[11px] text-bad-700">{s.supplier}: +{s.supplierDelay} {t({ en: "days", pt: "dias" })}</p>}
                      {s.expiryDays && s.expiryDays < 120 && <p className="mt-1 text-[11px] text-warn-700">{t({ en: `Expires in ${s.expiryDays} days`, pt: `Vence em ${s.expiryDays} dias` })}</p>}
                    </td>
                    <td className="text-right text-ink-600">{fmt(s.plan)}</td>
                    <td className="text-right font-semibold text-ink-900">{fmt(s.forecast)}</td>
                    <td className="text-right text-ink-600">{fmt(s.stock)}</td>
                    <td className="pl-6">
                      <Coverage days={s.coverageDays} ruptureDay={s.ruptureDay} color={st.hex} />
                    </td>
                    <td className="text-right">
                      <span className={clsx("font-bold", st.text)}>{pct(s.probability)}</span>
                    </td>
                    <td className="pl-3 text-right">
                      {featured && (
                        <button onClick={() => go("forecast", s.sku)} className="rounded-lg p-1.5 text-brand-600 hover:bg-brand-50" title={t({ en: "View forecast", pt: "Ver previsão" })}>
                          <ArrowRight size={16} />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card tour="udr">
          <CardTitle
            icon={<ShoppingCart size={17} />}
            title={t({ en: "UDR in the first days of the cycle · Fragrance", pt: "TDNA nos primeiros dias do ciclo · Perfumaria" })}
            subtitle={t({ en: "% of consultant purchase attempts with no stock on site", pt: "% de tentativas de compra das consultoras sem estoque no site" })}
          />
          <div className="h-[260px] px-2 pb-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={INA_SERIES} margin={{ top: 10, right: 24, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="#eef1f4" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v: number) => pct(v)} tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} domain={[0, 0.4]} />
                <Tooltip formatter={(v) => pct(Number(v))} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <ReferenceLine
                  y={0.15}
                  stroke="#e03b3b"
                  strokeDasharray="4 4"
                  label={{ value: t({ en: "alert trigger: 15%", pt: "gatilho de alerta: 15%" }), fontSize: 11, fill: "#a61e1e", position: "insideBottomRight" }}
                />
                <Line dataKey="BR" name={t(countryOf("BR").name)} stroke="#e03b3b" strokeWidth={3} dot={{ r: 4 }} />
                <Line dataKey="MX" name={t(countryOf("MX").name)} stroke="#f0a400" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line dataKey="AR" name={t(countryOf("AR").name)} stroke="#64748b" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card tour="suppliers">
          <CardTitle
            icon={<Truck size={17} />}
            title={t({ en: "Supplier health", pt: "Saúde dos fornecedores" })}
            subtitle={t({ en: "Average delay on the last 4 deliveries vs. impact on the cycle", pt: "Atraso médio nas últimas 4 entregas x impacto no ciclo" })}
          />
          <div className="space-y-3 px-5 pb-5">
            {SUPPLIERS.map((f) => {
              const status = f.delay >= 5 ? "red" : f.delay >= 2 ? "yellow" : "green";
              return (
                <div key={f.name} className="flex items-center gap-3 rounded-xl border border-ink-100 p-3">
                  <Light status={status} size={11} pulse />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-ink-900">
                      {f.name} <span className="font-normal text-ink-400">· {t(f.item)}</span>
                    </p>
                    <p className="text-xs text-ink-500">{t({ en: `${f.skus} SKUs in the holiday cycle`, pt: `${f.skus} SKUs no ciclo de Natal` })}</p>
                  </div>
                  <div className="text-right">
                    <p className={clsx("text-lg font-bold", STATUS_STYLE[status].text)}>
                      {f.delay ? `+${f.delay} ${t({ en: "days", pt: "dias" })}` : t({ en: "on time", pt: "em dia" })}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </>
  );
}

function Coverage({ days, ruptureDay, color }: { days: number; ruptureDay: number | null; color: string }) {
  const t = useT();
  const total = CYCLE.businessDays;
  const w = Math.min(days, total) / total;
  return (
    <div>
      <div className="relative h-3 w-full rounded-full bg-ink-100">
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${w * 100}%`, background: color }} />
        <div className="absolute -top-1 h-5 w-0.5 bg-ink-800" style={{ left: `${(CYCLE.currentDay / total) * 100}%` }} title={t({ en: "today", pt: "hoje" })} />
        {ruptureDay && (
          <div className="absolute -top-5 -translate-x-1/2 text-[10px] font-semibold whitespace-nowrap text-bad-700" style={{ left: `${(ruptureDay / total) * 100}%` }}>
            {t({ en: `stockout D${ruptureDay}`, pt: `ruptura D${ruptureDay}` })}
          </div>
        )}
      </div>
      <p className="mt-1 text-[11px] text-ink-400">
        {days > 30
          ? t({ en: `Stock covers ${days} days`, pt: `Sobra estoque para ${days} dias` })
          : days >= total
            ? t({ en: "Covers the whole cycle", pt: "Cobre o ciclo inteiro" })
            : t({ en: `Stock lasts until day ${days} of ${total}`, pt: `Estoque dura até o dia ${days} de ${total}` })}
      </p>
    </div>
  );
}
