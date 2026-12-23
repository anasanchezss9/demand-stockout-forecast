import { useEffect, useRef, useState, type ReactNode } from "react";
import clsx from "clsx";
import { ArrowRight, Bot, Code2, Database, Send, Sparkles, User } from "lucide-react";
import type { Go, Page } from "../App";
import { COUNTRIES, countryScore } from "../data/model";
import { fmtMoney, useT, type Bi } from "../i18n";
import { Card, Light, STATUS_STYLE } from "../components/ui";

// Simulated answers: this demo does not query the data. The SQL is an example of what Genie would run.
interface Answer {
  q: Bi;
  text: Bi;
  body?: ReactNode;
  sql: Bi;
  link?: { label: Bi; page: Page; sku?: string };
}

const ANSWERS: Answer[] = [
  {
    q: { en: "Which country should I focus on this holiday cycle?", pt: "Em qual país devo focar a atenção neste ciclo de Natal?" },
    text: {
      en: "Brazil has the largest revenue at risk, driven by Fragrance: the forecast for the Solara Holiday Kit is 2.4 times the plan. Next is Mexico, from excess stock on the Nuance makeup launch, and Argentina, from the late cap supplier on the Lumen line.",
      pt: "O Brasil concentra a maior receita em risco, puxada pela Perfumaria: a previsão do Kit Natal Solara é 2,4 vezes o plano. Em seguida vem o México, por excesso de estoque no lançamento de maquiagem Nuance, e a Argentina, pelo atraso do fornecedor de tampas do Lumen.",
    },
    body: <CountryRanking />,
    sql: {
      en: `SELECT country, SUM(revenue_at_risk) AS revenue_at_risk,
       COUNT_IF(beacon_status = 'red') AS red_count
FROM velora_pa.beacon.cycle_forecast
WHERE cycle = 'C17/2026'
GROUP BY country
ORDER BY revenue_at_risk DESC`,
      pt: `SELECT pais, SUM(receita_em_risco) AS receita_em_risco,
       COUNT_IF(status_farol = 'vermelho') AS vermelhos
FROM velora_pa.farol.previsao_ciclo
WHERE ciclo = 'C17/2026'
GROUP BY pais
ORDER BY receita_em_risco DESC`,
    },
    link: { label: { en: "Open the LATAM beacon", pt: "Abrir farol LATAM" }, page: "beacon" },
  },
  {
    q: { en: "What is the stockout risk for Fragrance in Brazil?", pt: "Qual o risco de ruptura de Perfumaria no Brasil?" },
    text: {
      en: "High. The forecast for the Solara Holiday Kit is 48,600 units (range 42.1k to 55.3k) against a plan of 20,000. With current stock of 23,500, the stockout happens on day 11 of the cycle. UDR is already at 31%, the same pattern as the 2025 holidays. Suggestion: add 25k kits to the run and move 6k from the Southeast DC.",
      pt: "Alto. A previsão para o Kit Natal Solara é de 48.600 unidades (faixa de 42,1 a 55,3 mil) contra um plano de 20.000. Com o estoque atual de 23.500, a ruptura acontece no dia 11 do ciclo. O TDNA já está em 31%, mesmo padrão do Natal de 2025. Sugestão: ampliar a carga em 25 mil kits e remanejar 6 mil do CD Sudeste.",
    },
    sql: {
      en: `SELECT sku, name, plan, forecast, forecast_p05, forecast_p95,
       available_stock, forecast_stockout_day, udr_current
FROM velora_pa.beacon.sku_forecast
WHERE country = 'BR' AND category = 'Fragrance' AND cycle = 'C17/2026'
ORDER BY stockout_probability DESC
LIMIT 5`,
      pt: `SELECT sku, nome, plano, previsao, previsao_p05, previsao_p95,
       estoque_disponivel, dia_ruptura_previsto, ina_atual
FROM velora_pa.farol.previsao_sku
WHERE pais = 'BR' AND categoria = 'Perfumaria' AND ciclo = 'C17/2026'
ORDER BY prob_ruptura DESC
LIMIT 5`,
    },
    link: { label: { en: "View forecast and simulate the plan", pt: "Ver previsão e simular plano" }, page: "forecast", sku: "VLR-104522" },
  },
  {
    q: { en: "Why is the Makeup forecast in Mexico below plan?", pt: "Por que a previsão de Maquiagem no México está abaixo do plano?" },
    text: {
      en: "The Nuance foundation sold 37% of plan in the first 3 weeks. Its price is 22% above the main local competitor, and the plan was copied from Brazil: the same signals as the makeup launch that underperformed in Mexico in 2026. The model forecasts 7,400 units for the holidays against 22,000 planned.",
      pt: "A base Nuance vendeu 37% do planejado nas 3 primeiras semanas. O preço está 22% acima da principal concorrente local e o plano foi copiado do Brasil, os mesmos sinais do lançamento de maquiagem que não performou no México em 2026. O modelo prevê 7,4 mil unidades no Natal contra 22 mil planejadas.",
    },
    sql: {
      en: `SELECT factor, weight
FROM velora_pa.beacon.forecast_explanation
WHERE sku = 'VLR-330190' AND country = 'MX' AND cycle = 'C17/2026'
ORDER BY weight DESC`,
      pt: `SELECT fator, peso
FROM velora_pa.farol.explicacao_previsao
WHERE sku = 'VLR-330190' AND pais = 'MX' AND ciclo = 'C17/2026'
ORDER BY peso DESC`,
    },
    link: { label: { en: "See the Mexico lessons", pt: "Ver aprendizados do México" }, page: "lessons" },
  },
  {
    q: { en: "What action should I take to avoid losing stock to expiry?", pt: "Que ação devo tomar para não perder estoque por validade?" },
    text: {
      en: "In Colombia, 8.2k Terra Chestnut soaps expire within 75 days and the forecast demand does not consume the stock. The two actions with the best return are a buy-3-get-2 offer in week 2 of the cycle (uses about 5.1k units) and adding the soap to holiday gift sets (about 2.4k). In Peru, the Terra Passion Fruit oil is in a similar situation.",
      pt: "Na Colômbia, 8,2 mil sabonetes Terra Castanha vencem em até 75 dias e a demanda prevista não consome o estoque. Duas ações têm melhor retorno: promoção 3 por 2 na semana 2 do ciclo (consome cerca de 5,1 mil unidades) e incluir o sabonete nos kits de presente de Natal (cerca de 2,4 mil). No Peru, o óleo trifásico Terra Maracujá tem situação parecida.",
    },
    sql: {
      en: `SELECT country, sku, name, available_stock, forecast, days_to_expiry,
       suggested_action, estimated_units_consumed
FROM velora_pa.beacon.expiry_risk
WHERE days_to_expiry < 120 AND available_stock > forecast
ORDER BY days_to_expiry`,
      pt: `SELECT pais, sku, nome, estoque_disponivel, previsao, dias_para_vencer,
       acao_sugerida, unidades_consumidas_estimadas
FROM velora_pa.farol.risco_validade
WHERE dias_para_vencer < 120 AND estoque_disponivel > previsao
ORDER BY dias_para_vencer`,
    },
    link: { label: { en: "View stock risks", pt: "Ver riscos de estoque" }, page: "risks" },
  },
  {
    q: { en: "Which suppliers could delay the holidays?", pt: "Quais fornecedores podem atrasar o Natal?" },
    text: {
      en: "Cierres del Sur, in Argentina, is averaging 9 days late over its last 4 deliveries and affects 2 Lumen SKUs, with a stockout forecast for days 12 and 13 of the cycle. Estojos Brasil is 2 days late on gift sets: worth watching, but no stockout is forecast yet.",
      pt: "Cierres del Sur, na Argentina, está com 9 dias de atraso médio nas últimas 4 entregas e afeta 2 SKUs do Lumen, com ruptura prevista nos dias 12 e 13 do ciclo. Estojos Brasil tem 2 dias de atraso nos kits de presente: atenção, mas ainda sem ruptura prevista.",
    },
    sql: {
      en: `SELECT supplier, country, avg_delay_days, skus_affected, first_stockout_day
FROM velora_pa.beacon.supplier_health
WHERE cycle = 'C17/2026'
ORDER BY avg_delay_days DESC`,
      pt: `SELECT fornecedor, pais, atraso_medio_dias, skus_afetados, primeiro_dia_ruptura
FROM velora_pa.farol.saude_fornecedor
WHERE ciclo = 'C17/2026'
ORDER BY atraso_medio_dias DESC`,
    },
    link: { label: { en: "View supplier health", pt: "Ver saúde dos fornecedores" }, page: "risks" },
  },
];

function CountryRanking() {
  const t = useT();
  return (
    <div className="mt-3 space-y-1.5">
      {COUNTRIES.map((c) => ({ ...c, ...countryScore(c.code) }))
        .sort((a, b) => b.atRisk - a.atRisk)
        .slice(0, 4)
        .map((c) => (
          <div key={c.code} className="flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 text-sm">
            <Light status={c.status} size={9} />
            <span className="w-28 font-medium">
              {c.flag} {t(c.name)}
            </span>
            <span className="ml-auto font-semibold">{fmtMoney(c.atRisk)}</span>
            <span className={clsx("w-24 text-right text-xs", STATUS_STYLE[c.status].text)}>
              {c.red
                ? t({ en: `${c.red} red`, pt: `${c.red} vermelho${c.red > 1 ? "s" : ""}` })
                : t({ en: `${c.yellow} on watch`, pt: `${c.yellow} em atenção` })}
            </span>
          </div>
        ))}
    </div>
  );
}

interface Msg {
  role: "user" | "genie";
  text: Bi;
  answer?: Answer;
  /** Messages that are already on screen when the page opens do not animate. */
  instant?: boolean;
}

const SOURCES: Bi[] = [
  { en: "cycle_accuracy (already exists)", pt: "acuracidade_ciclo (já existe hoje)" },
  { en: "beacon.cycle_forecast", pt: "farol.previsao_ciclo" },
  { en: "beacon.sku_forecast", pt: "farol.previsao_sku" },
  { en: "beacon.expiry_risk", pt: "farol.risco_validade" },
  { en: "beacon.supplier_health", pt: "farol.saude_fornecedor" },
  { en: "beacon.forecast_explanation", pt: "farol.explicacao_previsao" },
];

/** Picks the canned answer that matches a free-text question (keywords in both languages). */
function matchAnswer(question: string): Answer {
  const s = question.toLowerCase();
  if (/fornecedor|tampa|supplier|caps?\b/.test(s)) return ANSWERS[4];
  if (/validade|promo|estoque parado|expir|offer|idle/.test(s)) return ANSWERS[3];
  if (/méxico|mexico|maquiagem|makeup/.test(s)) return ANSWERS[2];
  if (/ruptura|perfum|solara|stockout|fragrance/.test(s)) return ANSWERS[1];
  return ANSWERS[0];
}

const GREETING: Bi = {
  en: "Hi! Besides explaining what happened in closed cycles, I can now also check the beacon's forecasts. Ask me where to focus, what might run out, or what action to take.",
  pt: "Oi! Agora, além de explicar o que aconteceu nos ciclos fechados, eu também consulto as previsões do farol. Pergunte onde focar, o que pode faltar ou que ação tomar.",
};

export default function GeniePage({ go }: { go: Go }) {
  const t = useT();
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "genie", text: GREETING, instant: true }]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [msgs, typing]);

  const respond = (question: Bi, answer: Answer) => {
    if (typing) return;
    setMsgs((m) => [...m, { role: "user", text: question }]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, { role: "genie", text: answer.text, answer }]);
    }, 1400);
  };

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_320px]">
      <Card tour="genie" className="flex h-[calc(100vh-150px)] min-h-[560px] flex-col overflow-hidden">
        <div className="flex items-center gap-3 border-b border-ink-100 px-5 py-3.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 text-white">
            <Bot size={18} />
          </div>
          <div>
            <p className="text-sm font-bold text-ink-900">Genie · Performance & Analytics LATAM</p>
            <p className="text-[11px] text-ink-500">{t({ en: "Access to the accuracy tables and the beacon forecasts", pt: "Acesso às tabelas de acuracidade e às previsões do farol" })}</p>
          </div>
          <span className="ml-auto flex items-center gap-1.5 rounded-full bg-ok-50 px-2.5 py-1 text-[11px] font-medium text-ok-700">
            <span className="h-1.5 w-1.5 rounded-full bg-ok-500" /> online
          </span>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto bg-ink-50/50 px-5 py-5">
          {msgs.map((m, i) => (
            <Bubble key={i} msg={m} go={go} />
          ))}
          {typing && (
            <div className="flex items-center gap-2 text-xs text-ink-500">
              <Bot size={14} className="text-brand-600" />
              <span className="animate-blink">{t({ en: "Genie is checking the forecasts…", pt: "Genie está consultando as previsões..." })}</span>
            </div>
          )}
          <div ref={endRef} />
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const q = input.trim();
            if (q) respond({ en: q, pt: q }, matchAnswer(q));
          }}
          className="flex gap-2 border-t border-ink-100 p-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t({ en: "Ask about forecasts, stockouts, stock or suppliers…", pt: "Pergunte sobre previsões, rupturas, estoque ou fornecedores..." })}
            className="flex-1 rounded-xl border border-ink-200 px-4 py-2.5 text-sm outline-none focus:border-brand-400"
          />
          <button aria-label={t({ en: "Send", pt: "Enviar" })} className="flex items-center gap-1.5 rounded-xl bg-brand-500 px-4 text-sm font-medium text-white hover:bg-brand-600">
            <Send size={15} />
          </button>
        </form>
      </Card>

      <div className="space-y-4">
        <Card className="p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-ink-900">
            <Sparkles size={15} className="text-brand-600" /> {t({ en: "Suggested questions", pt: "Perguntas sugeridas" })}
          </p>
          <div className="mt-3 space-y-2">
            {ANSWERS.map((a) => (
              <button
                key={a.q.en}
                onClick={() => respond(a.q, a)}
                disabled={typing}
                className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-left text-sm text-ink-700 transition hover:border-brand-300 hover:bg-brand-50 disabled:opacity-50"
              >
                {t(a.q)}
              </button>
            ))}
          </div>
        </Card>
        <Card className="p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-ink-900">
            <Database size={15} className="text-brand-600" /> {t({ en: "Sources Genie uses", pt: "Fontes que o Genie usa" })}
          </p>
          <ul className="mt-2 space-y-1.5 text-xs text-ink-600">
            {SOURCES.map((item) => (
              <li key={item.en} className="rounded-lg bg-ink-50 px-2.5 py-1.5 font-mono">
                {t(item)}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[11px] text-ink-400">
            {t({
              en: "Everything is governed in Unity Catalog, with the same permissions the team already uses. Answers in this demo are pre-recorded, not live queries.",
              pt: "Tudo governado no Unity Catalog, com as mesmas permissões que o time já usa. As respostas desta demo são pré-gravadas, não são consultas ao vivo.",
            })}
          </p>
        </Card>
      </div>
    </div>
  );
}

function Bubble({ msg, go }: { msg: Msg; go: Go }) {
  const t = useT();
  const full = t(msg.text);
  const [showSql, setShowSql] = useState(false);
  const [shown, setShown] = useState(msg.instant ? full.length : 0);
  useEffect(() => {
    if (msg.role !== "genie" || shown >= full.length) return;
    const timer = setTimeout(() => setShown((n) => Math.min(full.length, n + 4)), 12);
    return () => clearTimeout(timer);
  }, [shown, full, msg.role]);
  const finished = shown >= full.length;

  if (msg.role === "user")
    return (
      <div className="flex justify-end gap-2">
        <div className="max-w-[75%] rounded-2xl rounded-tr-sm bg-ink-900 px-4 py-2.5 text-sm text-white">{full}</div>
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink-200 text-ink-600">
          <User size={14} />
        </div>
      </div>
    );

  return (
    <div className="flex gap-2">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
        <Bot size={14} />
      </div>
      <div className="max-w-[85%] rounded-2xl rounded-tl-sm border border-ink-200 bg-white px-4 py-3 text-sm text-ink-800 shadow-sm">
        <p className="leading-relaxed">{full.slice(0, shown)}</p>
        {finished && msg.answer && (
          <div className="animate-fade-up">
            {msg.answer.body}
            <div className="mt-3 flex flex-wrap gap-2">
              {msg.answer.link && (
                <button
                  onClick={() => go(msg.answer!.link!.page, msg.answer!.link!.sku)}
                  className="flex items-center gap-1.5 rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-600"
                >
                  {t(msg.answer.link.label)} <ArrowRight size={13} />
                </button>
              )}
              <button onClick={() => setShowSql((v) => !v)} className="flex items-center gap-1.5 rounded-lg border border-ink-200 px-3 py-1.5 text-xs text-ink-600 hover:bg-ink-50">
                <Code2 size={13} /> {showSql ? t({ en: "Hide SQL", pt: "Ocultar SQL" }) : t({ en: "View generated SQL", pt: "Ver SQL gerado" })}
              </button>
            </div>
            {showSql && <pre className="mt-2 overflow-x-auto rounded-lg bg-ink-900 p-3 text-[11px] leading-relaxed text-ink-100">{t(msg.answer.sql)}</pre>}
          </div>
        )}
      </div>
    </div>
  );
}
