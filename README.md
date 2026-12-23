# Demand Beacon: predictive stockout and inventory by country and category

A Databricks App demo (React + Vite, served by a dependency-free Node server) that shows where
demand will exceed the plan (stockout), fall below it (idle stock and expiry) or be blocked by a
supplier delay, by country and category. It includes a plan simulator, a forecast chart with a
confidence band, a post-mortem "lessons" page and a simulated Genie chat.

**All data is fictional.** The brand (Velora), products, countries, suppliers and numbers are invented
and generated in the browser with a fixed seed. The chat is simulated: it does not query any data.

Languages: English (default) and Portuguese. Use the **EN | PT** selector in the header, or open the
app with `?lang=pt`. The choice is remembered in the browser. Versão em português: [README_pt.md](README_pt.md).

## Screens

| Page | What it shows |
|---|---|
| LATAM beacon | Red/yellow/green grid by country and category, revenue at risk, country ranking, proactive alerts |
| Demand forecast | Plan vs. model forecast with confidence band, factor weights and a plan simulator (stockout chance, lost sales, idle stock) |
| Stockouts and stock | SKU cycle timeline, supplier health, UDR trend |
| Lessons | Post-mortem patterns turned into monitored signals |
| Ask Genie | Simulated chat with canned answers and the SQL a Genie space would run |
| How it works | Architecture: data sources, Unity Catalog, forecasting models, consumers |

A **Guided demo** button walks through 17 steps and highlights each element. You can also open
`?roteiro=1` (optionally `&passo=N` to start at a step).

## Run it locally

```bash
cd src/frontend
npm install
npm run dev          # http://localhost:5173
```

## Deploy to Databricks Apps

The deploy folder `src/app` holds `app.yaml` and `server.cjs` (no npm install at deploy time), plus the
built `dist/`:

```bash
cd src/frontend && npm run build
rm -rf ../app/dist && cp -R dist ../app/dist
databricks workspace import-dir ../app /Workspace/Users/<you>/apps/demand-beacon --overwrite -p <profile>
databricks apps deploy <app-name> --source-code-path /Workspace/Users/<you>/apps/demand-beacon -p <profile>
```

## Adapt it to your client

Replace the fictional content in `src/frontend/src/data/model.ts` (countries, categories, SKUs, forecast
stories, alerts, lessons) and the simulated answers in `src/frontend/src/pages/Genie.tsx`. Translations
live next to the content as `{ en, pt }` objects. The page structure and the deploy pattern stay the same.

## Stack

React 19, TypeScript, Vite, Tailwind CSS 4, Recharts, Node.js (server).
