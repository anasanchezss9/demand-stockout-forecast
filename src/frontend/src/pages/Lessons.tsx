import { ArrowRight, CheckCircle2, Circle, History, Radar } from "lucide-react";
import type { Go } from "../App";
import { CATEGORY_LABEL, FEATURED, LESSONS, countryOf } from "../data/model";
import { fmt, useT } from "../i18n";
import { Card, SectionHeader } from "../components/ui";

export default function LessonsPage({ go }: { go: Go }) {
  const t = useT();
  return (
    <>
      <SectionHeader
        eyebrow={t({ en: "From post-mortem to prevention", pt: "Do pós-mortem à prevenção" })}
        title={t({ en: "What went wrong becomes a rule for the next cycle", pt: "O que deu errado vira regra para o próximo ciclo" })}
        description={t({
          en: "The qualitative analyses the team already does in Genie become monitored signals. When a new cycle repeats the pattern of a past mistake, the beacon lights up while there is still time to act.",
          pt: "As análises qualitativas que o time já faz no Genie viram sinais monitorados. Quando um ciclo novo repete o padrão de um erro passado, o farol acende enquanto ainda dá tempo de agir.",
        })}
      />

      <div data-tour="context" className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-[1fr_auto_1fr]">
        <Card className="p-5">
          <p className="flex items-center gap-2 text-sm font-semibold text-ink-500">
            <History size={16} /> {t({ en: "Today: reactive", pt: "Hoje: reativo" })}
          </p>
          <p className="mt-2 text-lg font-bold text-ink-900">
            {t({ en: '"We sold 5k of 20k. What happened?"', pt: '"Vendemos 5 mil de 20 mil. O que aconteceu?"' })}
          </p>
          <p className="mt-1 text-sm text-ink-500">{t({ en: "Analysis of the closed month, after the campaign ended.", pt: "Análise do mês fechado, depois que a campanha terminou." })}</p>
        </Card>
        <div className="hidden items-center justify-center md:flex">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-500 text-white shadow">
            <ArrowRight size={20} />
          </div>
        </div>
        <Card className="border-brand-200 bg-gradient-to-br from-brand-50 to-white p-5">
          <p className="flex items-center gap-2 text-sm font-semibold text-brand-700">
            <Radar size={16} /> {t({ en: "With the beacon: proactive", pt: "Com o farol: proativo" })}
          </p>
          <p className="mt-2 text-lg font-bold text-ink-900">
            {t({
              en: '"This launch repeats 3 of 4 signals of the 2026 mistake. Review the plan."',
              pt: '"Este lançamento repete 3 de 4 sinais do erro de 2026. Reveja o plano."',
            })}
          </p>
          <p className="mt-1 text-sm text-ink-500">{t({ en: "Alert on day 4 of the cycle, with the suggested action.", pt: "Alerta no dia 4 do ciclo, com a ação sugerida." })}</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {LESSONS.map((l) => {
          const c = countryOf(l.country);
          const hits = l.signalsNow.filter((s) => s.on).length;
          const featured = FEATURED.find((f) => f.sku === l.featuredSku);
          return (
            <Card key={l.id} className="flex flex-col overflow-hidden">
              <div className="border-b border-ink-100 px-5 py-4">
                <p className="text-xs text-ink-500">
                  {c.flag} {t(c.name)} · {t(CATEGORY_LABEL[l.category])} · {t(l.when)}
                </p>
                <h3 className="mt-1 text-base font-bold text-ink-900">{t(l.title)}</h3>
                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="w-20 text-ink-500">{t({ en: "Planned", pt: "Planejado" })}</span>
                    <div className="h-2.5 flex-1 rounded-full bg-ink-300" />
                    <span className="w-14 text-right font-semibold">{fmt(l.planned)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="w-20 text-ink-500">{t({ en: "Actual", pt: "Realizado" })}</span>
                    <div className="h-2.5 flex-1 rounded-full bg-ink-100">
                      <div className={l.sold > l.planned ? "h-full rounded-full bg-warn-500" : "h-full rounded-full bg-bad-500"} style={{ width: `${Math.min(100, (l.sold / l.planned) * 100)}%` }} />
                    </div>
                    <span className="w-14 text-right font-semibold">{fmt(l.sold)}</span>
                  </div>
                </div>
              </div>
              <div className="space-y-4 px-5 py-4">
                <div>
                  <p className="text-xs font-semibold text-ink-700">{t({ en: "Causes identified by Genie", pt: "Causas identificadas pelo Genie" })}</p>
                  <ul className="mt-1.5 space-y-1 text-sm text-ink-600">
                    {l.causes.map((x) => (
                      <li key={x.en} className="flex gap-2">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ink-400" />
                        {t(x)}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl bg-ink-50 p-3">
                  <p className="text-xs font-semibold text-ink-700">{t({ en: "Lesson that became a rule", pt: "Aprendizado que virou regra" })}</p>
                  <p className="mt-0.5 text-sm text-ink-700">{t(l.learning)}</p>
                </div>
              </div>
              <div className="mt-auto border-t border-bad-100 bg-bad-50/60 px-5 py-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-bad-700">{t({ en: "Signals detected now", pt: "Sinais detectados agora" })}</p>
                  <span className="rounded-full bg-bad-500 px-2 py-0.5 text-[11px] font-bold text-white">
                    {hits} {t({ en: "of", pt: "de" })} {l.signalsNow.length}
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink-600">{t(l.watching)}</p>
                <ul className="mt-2 space-y-1">
                  {l.signalsNow.map((s) => (
                    <li key={s.label.en} className="flex items-center gap-2 text-xs text-ink-700">
                      {s.on ? <CheckCircle2 size={14} className="text-bad-500" /> : <Circle size={14} className="text-ink-300" />}
                      {t(s.label)}
                    </li>
                  ))}
                </ul>
                {featured && (
                  <button
                    onClick={() => go("forecast", featured.sku)}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-ink-900 px-3 py-2 text-xs font-medium text-white hover:bg-ink-800"
                  >
                    {t({ en: "View forecast and simulate the plan", pt: "Ver previsão e simular plano" })} <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
