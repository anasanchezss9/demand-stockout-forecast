import { createContext, useContext } from "react";

export type Lang = "en" | "pt";
/** A text in both languages. Components read it with `useT()`. */
export type Bi = { en: string; pt: string };

const STORAGE_KEY = "demand-beacon-lang";

// Number and currency formatting read the current language. App.tsx sets it on every render,
// before the pages render, so every formatter below follows the selector.
let current: Lang = "en";
export function setCurrentLang(lang: Lang) {
  current = lang;
}
export function currentLang(): Lang {
  return current;
}
const locale = () => (current === "pt" ? "pt-BR" : "en-US");

export const LangContext = createContext<{ lang: Lang; setLang: (lang: Lang) => void }>({ lang: "en", setLang: () => {} });

export function useLang() {
  return useContext(LangContext);
}

/** `const t = useT(); t({ en: "Overview", pt: "Visão geral" })` */
export function useT() {
  const { lang } = useLang();
  return (text: Bi) => text[lang];
}

/** `?lang=pt` wins, then the last choice saved in this browser, then English. */
export function readInitialLang(): Lang {
  const fromUrl = new URLSearchParams(location.search).get("lang");
  if (fromUrl === "pt" || fromUrl === "en") return fromUrl;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "pt" || saved === "en") return saved;
  } catch {
    /* private mode: fall through */
  }
  return "en";
}

export function saveLang(lang: Lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* ignore */
  }
  const url = new URL(location.href);
  url.searchParams.set("lang", lang);
  history.replaceState(null, "", url.toString());
}

export const fmt = (n: number) => n.toLocaleString(locale());
export const pct = (n: number) => `${Math.round(n * 100)}%`;
export const fmtMoney = (n: number) => {
  const pt = current === "pt";
  const symbol = pt ? "R$" : "US$";
  return n >= 1_000_000
    ? `${symbol} ${(n / 1_000_000).toLocaleString(locale(), { maximumFractionDigits: 1 })} ${pt ? "mi" : "M"}`
    : `${symbol} ${(n / 1000).toLocaleString(locale(), { maximumFractionDigits: 0 })} ${pt ? "mil" : "K"}`;
};
