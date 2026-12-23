import type { ReactNode } from "react";
import clsx from "clsx";
import { Bell, Bot, BrainCircuit, Database, FlaskConical, Gauge, LayoutDashboard, Rocket, ShieldCheck, ShoppingCart, Store, Truck, Warehouse, ClipboardList, Megaphone, CheckCircle2 } from "lucide-react";
import { Card, SectionHeader } from "../components/ui";
import { useT, type Bi } from "../i18n";

const SOURCES: { icon: typeof Store; label: Bi }[] = [
  { icon: Store, label: { en: "Sales by cycle, country and SKU", pt: "Vendas por ciclo, país e SKU" } },
  { icon: ClipboardList, label: { en: "Planner's plan", pt: "Plano do planejador" } },
  { icon: Warehouse, label: { en: "Stock and expiry", pt: "Estoque e validade" } },
  { icon: ShoppingCart, label: { en: "UDR (attempts with no stock)", pt: "TDNA (tentativas sem estoque)" } },
  { icon: Truck, label: { en: "Supplier deliveries", pt: "Entregas de fornecedores" } },
  { icon: Megaphone, label: { en: "Campaign calendar", pt: "Calendário de campanhas" } },
];

const OUTPUTS: { icon: typeof Bot; label: Bi; desc: Bi }[] = [
  { icon: Bot, label: { en: "Genie", pt: "Genie" }, desc: { en: "Also answers questions about the future", pt: "Responde também sobre o futuro" } },
  { icon: LayoutDashboard, label: { en: "LATAM beacon", pt: "Farol LATAM" }, desc: { en: "App or dashboard by country", pt: "App ou dashboard por país" } },
  { icon: Bell, label: { en: "Proactive alerts", pt: "Alertas proativos" }, desc: { en: "Teams, email or Slack", pt: "Teams, e-mail ou Slack" } },
];

export default function ArchitecturePage() {
  const t = useT();
  return (
    <>
      <SectionHeader
        eyebrow={t({ en: "How it works", pt: "Como funciona" })}
        title={t({ en: "What runs behind the beacon, on the Databricks platform", pt: "O que roda por trás do farol, na plataforma Databricks" })}
        description={t({
          en: "The data Genie already uses gets a machine learning layer. The forecasts are written to governed tables and start feeding Genie, the beacon and the alerts, with no new tool for the business team.",
          pt: "Os dados que o Genie já usa ganham uma camada de machine learning. As previsões são gravadas em tabelas governadas e passam a alimentar o Genie, o farol e os alertas, sem nova ferramenta para o time de negócio.",
        })}
      />

      <Card tour="architecture" className="p-6">
        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[1.1fr_auto_1fr_auto_1.1fr_auto_1fr]">
          <Column title={t({ en: "1. Data that already exists", pt: "1. Dados que já existem" })} tone="ink">
            {SOURCES.map((s) => (
              <Pill key={s.label.en} icon={<s.icon size={14} />} label={t(s.label)} />
            ))}
          </Column>
          <Arrow />
          <Column title={t({ en: "2. Governed lakehouse", pt: "2. Lakehouse governado" })} tone="ink">
            <Block icon={<Database size={18} />} title="Unity Catalog" desc={t({ en: "One base for LATAM, with permissions by country and data lineage", pt: "Base única de LATAM, com permissões por país e linhagem dos dados" })} />
            <Block icon={<ShieldCheck size={18} />} title={t({ en: "Quality and history", pt: "Qualidade e histórico" })} desc={t({ en: "Closed cycles and the open cycle, refreshed every day", pt: "Ciclos fechados e ciclo aberto atualizados todo dia" })} />
          </Column>
          <Arrow />
          <Column title={t({ en: "3. Intelligence", pt: "3. Inteligência" })} tone="brand">
            <Block icon={<BrainCircuit size={18} />} title={t({ en: "Demand forecast", pt: "Previsão de demanda" })} desc={t({ en: "One model per SKU and country (Many Model Forecasting), trained and versioned with MLflow", pt: "Um modelo por SKU e país (Many Model Forecasting), treinado e versionado com MLflow" })} />
            <Block icon={<Gauge size={18} />} title={t({ en: "Beacon score", pt: "Score do farol" })} desc={t({ en: "Crosses forecast, stock, expiry, UDR and supplier to turn red, yellow or green", pt: "Cruza previsão, estoque, validade, TDNA e fornecedor para virar vermelho, amarelo ou verde" })} />
            <Block icon={<FlaskConical size={18} />} title={t({ en: "Lesson rules", pt: "Regras dos aprendizados" })} desc={t({ en: "Signals from post-mortems become monitored rules", pt: "Sinais dos pós-mortens viram regras monitoradas" })} />
          </Column>
          <Arrow />
          <Column title={t({ en: "4. Who uses it", pt: "4. Quem usa" })} tone="ok">
            {OUTPUTS.map((o) => (
              <Block key={o.label.en} icon={<o.icon size={18} />} title={t(o.label)} desc={t(o.desc)} />
            ))}
          </Column>
        </div>
        <p className="mt-5 rounded-xl bg-ink-50 px-4 py-3 text-center text-sm text-ink-600">
          {t({ en: "Daily routine automated with ", pt: "Rotina diária automatizada com " })}
          <strong>Lakeflow Jobs</strong>
          {t({
            en: ": it refreshes the data, recalculates the forecasts, lights the beacon and sends the alerts before the working day starts.",
            pt: ": atualiza os dados, recalcula as previsões, acende o farol e dispara os alertas antes do expediente.",
          })}
        </p>
      </Card>

      <h2 className="mt-8 mb-3 text-lg font-bold text-ink-900">{t({ en: "Path to production", pt: "Caminho até produção" })}</h2>
      <div data-tour="path" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          {
            icon: CheckCircle2,
            step: { en: "Today", pt: "Hoje" },
            title: { en: "Demo with fictional data", pt: "Demo com dados fictícios" },
            items: [
              { en: "Check whether the beacon answers the team's questions", pt: "Validar se o farol responde às perguntas do time" },
              { en: "Define the indicators and alert triggers", pt: "Definir indicadores e gatilhos de alerta" },
              { en: "Choose the countries and categories for the pilot", pt: "Escolher países e categorias do piloto" },
            ],
            active: true,
          },
          {
            icon: FlaskConical,
            step: { en: "4 to 6 weeks", pt: "4 a 6 semanas" },
            title: { en: "Proof of concept with real data", pt: "Prova de conceito com dados reais" },
            items: [
              { en: "Use Genie's data and the cycle history", pt: "Usar a base do Genie e o histórico de ciclos" },
              { en: "Measure model accuracy vs. the current plan", pt: "Medir a acuracidade do modelo vs. o plano atual" },
              { en: "Connect Genie to the forecast tables", pt: "Integrar o Genie com as tabelas de previsão" },
            ],
          },
          {
            icon: Rocket,
            step: { en: "Next", pt: "Em seguida" },
            title: { en: "Production for LATAM", pt: "Produção para LATAM" },
            items: [
              { en: "Daily routine and alerts by country", pt: "Rotina diária e alertas por país" },
              { en: "Expansion to Brazil, Mexico, Argentina and the other countries", pt: "Expansão para Brasil, México, Argentina e demais países" },
              { en: "Track the accuracy gain by cycle", pt: "Acompanhamento de ganho de acuracidade por ciclo" },
            ],
          },
        ].map((s) => (
          <Card key={s.title.en} className={clsx("p-5", s.active && "border-2 border-brand-300 bg-brand-50/40")}>
            <div className="flex items-center gap-2">
              <s.icon size={18} className={s.active ? "text-brand-600" : "text-ink-400"} />
              <span className="text-xs font-semibold text-ink-500 uppercase">{t(s.step)}</span>
            </div>
            <p className="mt-2 text-base font-bold text-ink-900">{t(s.title)}</p>
            <ul className="mt-2 space-y-1.5 text-sm text-ink-600">
              {s.items.map((i) => (
                <li key={i.en} className="flex gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-brand-500" />
                  {t(i)}
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </>
  );
}

function Column({ title, tone, children }: { title: string; tone: "ink" | "brand" | "ok"; children: ReactNode }) {
  const cls = { ink: "bg-ink-50 border-ink-200", brand: "bg-brand-50 border-brand-200", ok: "bg-ok-50 border-ok-100" }[tone];
  return (
    <div className={clsx("rounded-2xl border p-4", cls)}>
      <p className="mb-3 text-xs font-bold tracking-wide text-ink-600 uppercase">{title}</p>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Pill({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-medium text-ink-700 shadow-sm">
      <span className="text-brand-600">{icon}</span>
      {label}
    </div>
  );
}

function Block({ icon, title, desc }: { icon: ReactNode; title: string; desc: string }) {
  return (
    <div className="rounded-xl bg-white p-3 shadow-sm">
      <p className="flex items-center gap-2 text-sm font-semibold text-ink-900">
        <span className="text-brand-600">{icon}</span>
        {title}
      </p>
      <p className="mt-1 text-xs text-ink-500">{desc}</p>
    </div>
  );
}

function Arrow() {
  return (
    <div className="hidden items-center justify-center lg:flex">
      <svg width="34" height="20" viewBox="0 0 34 20">
        <line x1="0" y1="10" x2="26" y2="10" stroke="#ea7600" strokeWidth="2.5" className="animate-flow" />
        <path d="M24 4 L32 10 L24 16" fill="none" stroke="#ea7600" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}
