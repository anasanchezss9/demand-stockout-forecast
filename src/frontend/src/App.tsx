import { useEffect, useState } from "react";
import clsx from "clsx";
import { BrainCircuit, CalendarDays, GraduationCap, LayoutGrid, MessageSquareText, PackageSearch, Route, Sparkles, TrendingUp, Workflow } from "lucide-react";
import { Roteiro, readTourFromUrl, writeTourToUrl } from "./components/Roteiro";
import { STEPS } from "./roteiro";
import { CYCLE } from "./data/model";
import { LangContext, readInitialLang, saveLang, setCurrentLang, useLang, useT, type Bi, type Lang } from "./i18n";
import BeaconPage from "./pages/Beacon";
import ForecastPage from "./pages/Forecast";
import RisksPage from "./pages/Risks";
import LessonsPage from "./pages/Lessons";
import GeniePage from "./pages/Genie";
import ArchitecturePage from "./pages/Architecture";

export type Page = "beacon" | "forecast" | "risks" | "lessons" | "genie" | "how";
export type Go = (page: Page, sku?: string) => void;

const NAV: { id: Page; label: Bi; icon: typeof LayoutGrid; hint: Bi }[] = [
  { id: "beacon", label: { en: "LATAM beacon", pt: "Farol LATAM" }, icon: LayoutGrid, hint: { en: "Where to focus attention", pt: "Onde focar a atenção" } },
  { id: "forecast", label: { en: "Demand forecast", pt: "Previsão de demanda" }, icon: TrendingUp, hint: { en: "Plan vs. forecast + simulator", pt: "Plano x previsão + simulador" } },
  { id: "risks", label: { en: "Stockouts and stock", pt: "Ruptura e estoque" }, icon: PackageSearch, hint: { en: "Stockout, expiry, supplier", pt: "Ruptura, validade, fornecedor" } },
  { id: "lessons", label: { en: "Lessons", pt: "Aprendizados" }, icon: GraduationCap, hint: { en: "From post-mortem to prevention", pt: "Do pós-mortem à prevenção" } },
  { id: "genie", label: { en: "Ask Genie", pt: "Pergunte ao Genie" }, icon: MessageSquareText, hint: { en: "Agent with forecasts", pt: "Agente com previsões" } },
  { id: "how", label: { en: "How it works", pt: "Como funciona" }, icon: Workflow, hint: { en: "Databricks behind it", pt: "Databricks por trás" } },
];

const START = readTourFromUrl(STEPS.length);

function pageFromUrl(): Page {
  const p = new URLSearchParams(location.search).get("page");
  if (START.active) return STEPS[START.step - 1].page as Page;
  return NAV.some((n) => n.id === p) ? (p as Page) : "beacon";
}

export default function App() {
  const [lang, setLangState] = useState<Lang>(readInitialLang);
  setCurrentLang(lang);
  const setLang = (next: Lang) => {
    setLangState(next);
    saveLang(next);
  };
  return (
    <LangContext.Provider value={{ lang, setLang }}>
      <Shell />
    </LangContext.Provider>
  );
}

function LangSwitch() {
  const { lang, setLang } = useLang();
  const options: Lang[] = ["en", "pt"];
  return (
    <div role="group" aria-label="Language" className="inline-flex overflow-hidden rounded-full border border-ink-200 bg-white text-xs font-semibold">
      {options.map((o) => (
        <button
          key={o}
          onClick={() => setLang(o)}
          aria-pressed={lang === o}
          className={clsx("px-3 py-1.5 transition", lang === o ? "bg-brand-500 text-white" : "text-ink-600 hover:bg-ink-50")}
        >
          {o === "en" ? "EN" : "PT"}
        </button>
      ))}
    </div>
  );
}

function Shell() {
  const t = useT();
  const [page, setPage] = useState<Page>(pageFromUrl);
  const [roteiro, setRoteiro] = useState(START.active);
  const [passo, setPasso] = useState(START.step);
  const [sku, setSku] = useState<string>("VLR-104522");
  const go: Go = (p, s) => {
    if (s) setSku(s);
    setPage(p);
    window.scrollTo({ top: 0 });
  };
  const progress = (CYCLE.currentDay / CYCLE.businessDays) * 100;
  useEffect(() => writeTourToUrl(page, roteiro, passo), [page, roteiro, passo]);
  useEffect(() => {
    document.title = t({ en: "Demand Beacon LATAM · Velora", pt: "Farol Preditivo LATAM · Velora" });
    document.documentElement.lang = t({ en: "en", pt: "pt-BR" });
  }, [t]);
  const irParaPasso = (n: number) => {
    const p = STEPS[n - 1];
    setPasso(n);
    if (p.page !== page) go(p.page as Page, undefined);
  };
  const toggleTour = () => {
    if (roteiro) setRoteiro(false);
    else {
      irParaPasso(1);
      setRoteiro(true);
    }
  };

  return (
    <div className="flex min-h-full">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-ink-200/70 bg-white/80 px-4 py-5 backdrop-blur lg:flex">
        <div className="flex items-center gap-2.5 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-sm">
            <Sparkles size={18} />
          </div>
          <div>
            <p className="text-sm leading-tight font-bold text-ink-900">{t({ en: "Demand Beacon", pt: "Farol Preditivo" })}</p>
            <p className="text-[11px] text-ink-500">Velora · Performance & Analytics</p>
          </div>
        </div>
        <nav className="mt-7 space-y-1">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => go(n.id)}
              className={clsx(
                "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition",
                page === n.id ? "bg-brand-50 text-brand-700" : "text-ink-600 hover:bg-ink-100",
              )}
            >
              <n.icon size={18} className={page === n.id ? "text-brand-600" : "text-ink-400 group-hover:text-ink-600"} />
              <span>
                <span className="block text-sm font-medium">{t(n.label)}</span>
                <span className="block text-[11px] text-ink-400">{t(n.hint)}</span>
              </span>
            </button>
          ))}
        </nav>
        <div className="mt-auto rounded-xl border border-brand-100 bg-brand-50/70 p-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-brand-800">
            <BrainCircuit size={14} /> {t({ en: "Models refreshed", pt: "Modelos atualizados" })}
          </div>
          <p className="mt-1 text-[11px] leading-snug text-brand-900/70">
            {t({
              en: "Forecasts recalculated today at 06:30 for 36 country x category combinations and 4,812 SKUs.",
              pt: "Previsões recalculadas hoje às 06:30 para 36 combinações país x categoria e 4.812 SKUs.",
            })}
          </p>
        </div>
        <p className="mt-3 px-2 text-[10px] text-ink-400">{t({ en: "Demo with fictional data · Databricks", pt: "Demo com dados fictícios · Databricks" })}</p>
      </aside>

      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 border-b border-ink-200/70 bg-white/85 backdrop-blur">
          <div className="flex flex-wrap items-center gap-4 px-6 py-3">
            <div className="flex items-center gap-2 text-sm">
              <CalendarDays size={16} className="text-brand-600" />
              <span className="font-semibold text-ink-900">{t(CYCLE.name)}</span>
              <span className="text-ink-400">
                {t(CYCLE.start)} – {t(CYCLE.end)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-1.5 w-40 overflow-hidden rounded-full bg-ink-100">
                <div className="h-full rounded-full bg-brand-500" style={{ width: `${progress}%` }} />
              </div>
              <span className="text-xs text-ink-500">
                {t({ en: `Day ${CYCLE.currentDay} of ${CYCLE.businessDays} business days`, pt: `Dia ${CYCLE.currentDay} de ${CYCLE.businessDays} dias úteis` })}
              </span>
            </div>
            <span className="ml-auto rounded-full bg-ink-100 px-3 py-1 text-[11px] font-medium text-ink-600">{t({ en: "Fictional demo data", pt: "Dados fictícios para demonstração" })}</span>
            <LangSwitch />
            <button
              onClick={toggleTour}
              title={t({ en: "Guided demo: the app walks through the presentation step by step (?roteiro=1)", pt: "Demo guiada: o app conduz a apresentação passo a passo (?roteiro=1)" })}
              className={clsx(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition",
                roteiro ? "border-brand-500 bg-brand-500 text-white" : "border-ink-200 bg-white text-ink-700 hover:border-brand-300",
              )}
            >
              <Route size={14} /> {t({ en: "Guided demo", pt: "Roteiro" })}
            </button>
          </div>
        </header>
        <div key={page} className="animate-fade-up mx-auto max-w-[1400px] px-6 py-6">
          {page === "beacon" && <BeaconPage go={go} />}
          {page === "forecast" && <ForecastPage sku={sku} setSku={setSku} />}
          {page === "risks" && <RisksPage go={go} />}
          {page === "lessons" && <LessonsPage go={go} />}
          {page === "genie" && <GeniePage go={go} />}
          {page === "how" && <ArchitecturePage />}
        </div>
      </main>
      {roteiro && <Roteiro steps={STEPS} step={passo} onStep={irParaPasso} onExit={() => setRoteiro(false)} />}
    </div>
  );
}
