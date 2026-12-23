import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import { Area, CartesianGrid, ComposedChart, Legend, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Lightbulb, SlidersHorizontal, Sparkles, TrendingUp } from "lucide-react";
import { FEATURED } from "../data/model";
import { fmt, fmtMoney, pct, useT } from "../i18n";
import { Card, CardTitle, SectionHeader } from "../components/ui";

function normCdf(x: number) {
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const d = 0.3989423 * Math.exp((-x * x) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return x > 0 ? 1 - p : p;
}

function simulate(plan: number, mean: number, sd: number, price: number) {
  let lost = 0;
  let excess = 0;
  const steps = 200;
  for (let i = 0; i < steps; i++) {
    const z = -4 + (8 * (i + 0.5)) / steps;
    const w = (Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI)) * (8 / steps);
    const d = mean + z * sd;
    lost += Math.max(d - plan, 0) * w;
    excess += Math.max(plan - d, 0) * w;
  }
  const pRupture = Math.min(0.99, Math.max(0.01, 1 - normCdf((plan - mean) / sd)));
  const cost = lost * price * 0.6 + excess * price * 0.35;
  return { lost, excess, pRupture, cost, lostRevenue: lost * price, excessCost: excess * price * 0.35 };
}

export default function ForecastPage({ sku, setSku }: { sku: string; setSku: (s: string) => void }) {
  const t = useT();
  const f = FEATURED.find((x) => x.sku === sku) ?? FEATURED[0];
  const next = f.series.find((p) => p.holiday)!;
  const mean = next.previsao!;
  const sd = (next.band![1] - next.band![0]) / (2 * 1.645);
  const originalPlan = next.planejado!;
  const [plan, setPlan] = useState(originalPlan);
  useEffect(() => {
    setPlan(originalPlan);
  }, [originalPlan]);

  const best = useMemo(() => {
    let bestPlan = originalPlan;
    let bestCost = Infinity;
    for (let p = Math.round(mean * 0.5); p <= mean * 1.5; p += 100) {
      const c = simulate(p, mean, sd, f.price).cost;
      if (c < bestCost) {
        bestCost = c;
        bestPlan = p;
      }
    }
    return Math.round(bestPlan / 100) * 100;
  }, [mean, sd, f.price, originalPlan]);

  const sim = simulate(plan, mean, sd, f.price);
  const base = simulate(originalPlan, mean, sd, f.price);
  const saved = base.cost - sim.cost;
  const sliderMin = Math.round(Math.min(originalPlan, mean) * 0.4 / 100) * 100;
  const sliderMax = Math.round(Math.max(originalPlan, mean) * 1.4 / 100) * 100;
  const holidayTag = t({ en: " · Holiday", pt: " · Natal" });
  const data = f.series.map((p) => ({
    ...(p.holiday ? { ...p, planejado: plan } : p),
    cycle: p.holiday ? `${p.cycle}${holidayTag}` : p.cycle,
  }));

  return (
    <>
      <SectionHeader
        eyebrow={t({ en: "Demand forecast", pt: "Previsão de demanda" })}
        title={t({ en: "Planner's plan vs. model forecast", pt: "Plano do planejador x previsão do modelo" })}
        description={t({
          en: "For each SKU and country, the model learns from previous cycles, last year's holidays, the UDR and campaigns. The result is a forecast with a confidence band, before the cycle starts.",
          pt: "Para cada SKU e país, o modelo aprende com os ciclos anteriores, o Natal do ano passado, o TDNA e as campanhas. O resultado é uma previsão com faixa de confiança, antes de o ciclo começar.",
        })}
      />

      <div data-tour="skus" className="mb-4 flex flex-wrap gap-2">
        {FEATURED.map((x) => (
          <button
            key={x.sku}
            onClick={() => setSku(x.sku)}
            className={clsx(
              "rounded-full border px-4 py-2 text-sm font-medium transition",
              x.sku === f.sku ? "border-brand-500 bg-brand-500 text-white shadow-sm" : "border-ink-200 bg-white text-ink-600 hover:border-brand-300",
            )}
          >
            {t(x.label)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_360px]">
        <Card tour="forecast">
          <CardTitle icon={<TrendingUp size={17} />} title={t(f.label)} subtitle={t({ en: "Units sold per cycle · history, plan and forecast", pt: "Unidades vendidas por ciclo · histórico, plano e previsão" })} />
          <div className="h-[380px] px-2 pb-4">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data} margin={{ top: 10, right: 24, left: 8, bottom: 0 }}>
                <defs>
                  <linearGradient id="band" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ea7600" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#ea7600" stopOpacity={0.08} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#eef1f4" vertical={false} />
                <XAxis dataKey="cycle" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v: number) => `${Math.round(v / 1000)}k`} tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v, name) => (Array.isArray(v) ? [`${fmt(Number(v[0]))} – ${fmt(Number(v[1]))}`, name] : [fmt(Number(v)), name])}
                  contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <ReferenceLine x="C16" stroke="#cbd5e1" strokeDasharray="4 4" label={{ value: t({ en: "today", pt: "hoje" }), position: "insideTopRight", fontSize: 11, fill: "#64748b" }} />
                <Area dataKey="band" name={t({ en: "Confidence band (90%)", pt: "Faixa de confiança (90%)" })} fill="url(#band)" stroke="none" isAnimationActive />
                <Line dataKey="anoAnterior" name={t({ en: "Same cycle in 2025 (sold)", pt: "Mesmo ciclo em 2025 (vendido)" })} stroke="#cbd5e1" strokeWidth={2} dot={false} />
                <Line dataKey="planejado" name={t({ en: "Plan", pt: "Planejado" })} stroke="#475569" strokeWidth={2} strokeDasharray="6 4" dot={{ r: 3 }} />
                <Line dataKey="realizado" name={t({ en: "Actual", pt: "Realizado" })} stroke="#0f172a" strokeWidth={2.5} dot={{ r: 3.5 }} />
                <Line dataKey="previsao" name={t({ en: "Model forecast", pt: "Previsão do modelo" })} stroke="#ea7600" strokeWidth={3} dot={{ r: 4, fill: "#ea7600" }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="mx-5 mb-5 flex gap-3 rounded-xl border border-brand-100 bg-brand-50 p-4">
            <Lightbulb size={18} className="mt-0.5 shrink-0 text-brand-600" />
            <p className="text-sm text-brand-900">{t(f.insight)}</p>
          </div>
        </Card>

        <div className="space-y-5">
          <Card tour="explain">
            <CardTitle icon={<Sparkles size={17} />} title={t({ en: "What explains the forecast", pt: "O que explica a previsão" })} subtitle={t({ en: "Weight of each factor in the model", pt: "Peso de cada fator no modelo" })} />
            <div className="space-y-3 px-5 pb-5">
              {f.drivers.map((d, i) => (
                <div key={i}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-ink-600">{t(d.name)}</span>
                    <span className="font-semibold text-ink-900">{d.value}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-ink-100">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${d.value * 2.2}%`, background: `rgba(234,118,0,${1 - i * 0.15})` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card tour="simulator">
            <CardTitle
              icon={<SlidersHorizontal size={17} />}
              title={t({ en: "Plan simulator · Holiday cycle", pt: "Simulador de plano · Ciclo de Natal" })}
              subtitle={t({ en: "Drag and see the impact before deciding", pt: "Arraste e veja o impacto antes de decidir" })}
            />
            <div className="px-5 pb-5">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[11px] text-ink-500">{t({ en: "Simulated plan", pt: "Plano simulado" })}</p>
                  <p className="text-3xl font-bold text-ink-900">{fmt(plan)}</p>
                </div>
                <div className="text-right text-[11px] text-ink-500">
                  <p>{t({ en: "Original plan", pt: "Plano original" })}: {fmt(originalPlan)}</p>
                  <p>{t({ en: "Forecast", pt: "Previsão" })}: {fmt(mean)}</p>
                </div>
              </div>
              <input
                type="range"
                min={sliderMin}
                max={sliderMax}
                step={100}
                value={plan}
                onChange={(e) => setPlan(Number(e.target.value))}
                className="mt-3 w-full accent-brand-500"
              />
              <div className="mt-1 flex gap-2">
                <button onClick={() => setPlan(originalPlan)} className="rounded-lg border border-ink-200 px-2.5 py-1 text-xs text-ink-600 hover:bg-ink-50">
                  {t({ en: "Original plan", pt: "Plano original" })}
                </button>
                <button onClick={() => setPlan(best)} className="rounded-lg bg-brand-500 px-2.5 py-1 text-xs font-medium text-white hover:bg-brand-600">
                  {t({ en: "Use suggested plan", pt: "Usar plano sugerido" })} ({fmt(best)})
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <Metric label={t({ en: "Stockout chance", pt: "Chance de ruptura" })} value={pct(sim.pRupture)} tone={sim.pRupture > 0.5 ? "bad" : sim.pRupture > 0.2 ? "warn" : "ok"} />
                <Metric label={t({ en: "Expected lost sales", pt: "Venda perdida esperada" })} value={fmtMoney(sim.lostRevenue)} tone={sim.lostRevenue > 500000 ? "bad" : "ink"} />
                <Metric label={t({ en: "Expected idle stock", pt: "Estoque parado esperado" })} value={`${fmt(Math.round(sim.excess / 100) * 100)} ${t({ en: "units", pt: "un." })}`} tone={sim.excess > mean * 0.3 ? "warn" : "ink"} />
                <Metric label={t({ en: "Excess cost", pt: "Custo de excesso" })} value={fmtMoney(sim.excessCost)} tone="ink" />
              </div>
              {saved > 1000 && (
                <p className="mt-3 rounded-xl bg-ok-50 px-3 py-2 text-sm font-medium text-ok-700">
                  {t({ en: "Estimated gain vs. original plan", pt: "Ganho estimado vs. plano original" })}: {fmtMoney(saved)}
                </p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}

function Metric({ label, value, tone }: { label: string; value: string; tone: "bad" | "warn" | "ok" | "ink" }) {
  const cls = { bad: "bg-bad-50 text-bad-700", warn: "bg-warn-50 text-warn-700", ok: "bg-ok-50 text-ok-700", ink: "bg-ink-50 text-ink-900" }[tone];
  return (
    <div className={clsx("rounded-xl p-2.5 transition-colors", cls)}>
      <p className="text-[11px] opacity-75">{label}</p>
      <p className="text-lg font-bold">{value}</p>
    </div>
  );
}
