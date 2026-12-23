// Fictional data for the demo. Brand, products, countries, suppliers and numbers are invented.
// Every visible text is bilingual ({ en, pt }); English is the default.
import type { Bi } from "../i18n";

export type Status = "red" | "yellow" | "green";
export type RiskType = "Stockout" | "Excess / expiry" | "Supplier" | "Plan error" | "Under control";

export const RISK_LABEL: Record<RiskType, Bi> = {
  Stockout: { en: "Stockout", pt: "Ruptura" },
  "Excess / expiry": { en: "Excess / expiry", pt: "Excesso / validade" },
  Supplier: { en: "Supplier", pt: "Fornecedor" },
  "Plan error": { en: "Plan error", pt: "Erro de plano" },
  "Under control": { en: "Under control", pt: "Sob controle" },
};

export interface Country {
  code: string;
  name: Bi;
  flag: string;
}

export const COUNTRIES: Country[] = [
  { code: "BR", name: { en: "Brazil", pt: "Brasil" }, flag: "🇧🇷" },
  { code: "MX", name: { en: "Mexico", pt: "México" }, flag: "🇲🇽" },
  { code: "AR", name: { en: "Argentina", pt: "Argentina" }, flag: "🇦🇷" },
  { code: "CO", name: { en: "Colombia", pt: "Colômbia" }, flag: "🇨🇴" },
  { code: "CL", name: { en: "Chile", pt: "Chile" }, flag: "🇨🇱" },
  { code: "PE", name: { en: "Peru", pt: "Peru" }, flag: "🇵🇪" },
];

export const CATEGORIES = ["Fragrance", "Body & Bath", "Hair", "Makeup", "Gifts", "Face"] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABEL: Record<Category, Bi> = {
  Fragrance: { en: "Fragrance", pt: "Perfumaria" },
  "Body & Bath": { en: "Body & Bath", pt: "Corpo & Banho" },
  Hair: { en: "Hair", pt: "Cabelos" },
  Makeup: { en: "Makeup", pt: "Maquiagem" },
  Gifts: { en: "Gifts", pt: "Presentes" },
  Face: { en: "Face", pt: "Rosto" },
};

export const CYCLE = {
  name: { en: "Cycle 17/2026 · Holiday", pt: "Ciclo 17/2026 · Natal" } as Bi,
  businessDays: 21,
  currentDay: 4,
  start: { en: "Nov 9, 2026", pt: "09/11/2026" } as Bi,
  end: { en: "Dec 8, 2026", pt: "08/12/2026" } as Bi,
};

export interface Cell {
  country: string;
  category: Category;
  plan: number;
  forecast: number;
  low: number;
  high: number;
  stock: number;
  ina: number;
  status: Status;
  risk: RiskType;
  reason: Bi;
  action: Bi;
  revenueAtRisk: number;
}

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const BASE: Record<string, number> = { BR: 1, MX: 0.42, AR: 0.3, CO: 0.22, CL: 0.17, PE: 0.14 };
const CAT_BASE: Record<Category, number> = {
  Fragrance: 52000,
  "Body & Bath": 61000,
  Hair: 38000,
  Makeup: 27000,
  Gifts: 33000,
  Face: 21000,
};
const PRICE: Record<Category, number> = {
  Fragrance: 189,
  "Body & Bath": 39,
  Hair: 46,
  Makeup: 72,
  Gifts: 149,
  Face: 98,
};

const STORY: Partial<Record<string, Partial<Cell>>> = {
  "BR|Fragrance": {
    plan: 20000,
    forecast: 48600,
    low: 42100,
    high: 55300,
    stock: 23500,
    ina: 0.31,
    status: "red",
    risk: "Stockout",
    reason: {
      en: "Forecast demand is 2.4x the plan for the Solara Holiday Kit; the UDR is already at 31% in the first 4 days",
      pt: "Demanda prevista 2,4x acima do plano do Kit Natal Solara; TDNA já em 31% nos 4 primeiros dias",
    },
    action: {
      en: "Add 25k kits to the production run and bring production forward; move 6k units from the Southeast DC",
      pt: "Ampliar carga em +25 mil kits e antecipar produção; remanejar 6 mil unidades do CD Sudeste",
    },
  },
  "MX|Makeup": {
    plan: 35000,
    forecast: 11800,
    low: 9400,
    high: 14600,
    stock: 38200,
    ina: 0.02,
    status: "red",
    risk: "Plan error",
    reason: {
      en: "The new Nuance line follows the pattern of the 2026 makeup launch that underperformed (3 of 4 signals)",
      pt: "Nova linha Nuance segue o mesmo padrão do lançamento de maquiagem que não performou em 2026 (3 de 4 sinais)",
    },
    action: {
      en: "Cut the plan to 13k; run a buy-2-get-1 offer on the fastest-selling shades; hold the second shipment",
      pt: "Rever plano para 13 mil; ativar promoção de leve 2 nos tons de maior giro; segurar 2ª carga",
    },
  },
  "AR|Hair": {
    plan: 14000,
    forecast: 15200,
    low: 13800,
    high: 16900,
    stock: 6100,
    ina: 0.12,
    status: "red",
    risk: "Supplier",
    reason: {
      en: "The Lumen shampoo cap supplier is running 9 days late on average; stockout forecast for day 12 of the cycle",
      pt: "Fornecedor de tampas do Lumen com atraso médio de 9 dias; ruptura prevista no dia 12 do ciclo",
    },
    action: {
      en: "Activate an alternative cap supplier and prioritize the partial shipment from the Southeast plant",
      pt: "Acionar fornecedor alternativo de tampas e priorizar envio do lote parcial do Sudeste",
    },
  },
  "CO|Body & Bath": {
    plan: 15500,
    forecast: 12100,
    low: 10900,
    high: 13400,
    stock: 24800,
    ina: 0.01,
    status: "yellow",
    risk: "Excess / expiry",
    reason: {
      en: "8.2k Terra soaps expire within 75 days and the forecast demand does not consume the stock",
      pt: "8,2 mil sabonetes Terra vencem em até 75 dias e a demanda prevista não consome o estoque",
    },
    action: {
      en: "Buy-3-get-2 offer in week 2 of the cycle and a gift set with the Terra soap",
      pt: "Promoção 3 por 2 na semana 2 do ciclo e kit presente com sabonete Terra",
    },
  },
  "BR|Gifts": {
    plan: 30000,
    forecast: 36400,
    low: 32900,
    high: 40100,
    stock: 31000,
    ina: 0.09,
    status: "yellow",
    risk: "Stockout",
    reason: {
      en: "Upward trend over the 3 weeks before the holidays; 17 days of coverage for a 21-day cycle",
      pt: "Tendência de alta nas últimas 3 semanas antes do Natal; cobertura de 17 dias para ciclo de 21",
    },
    action: {
      en: "Schedule a restock of 6k units by day 10 of the cycle",
      pt: "Programar reposição de 6 mil unidades até o dia 10 do ciclo",
    },
  },
  "MX|Fragrance": {
    plan: 21000,
    forecast: 25300,
    low: 22700,
    high: 28000,
    stock: 22400,
    ina: 0.07,
    status: "yellow",
    risk: "Stockout",
    reason: {
      en: "Same seasonality as Brazil with a 1-cycle lag; Solara pulling the category",
      pt: "Mesma sazonalidade do Brasil com 1 ciclo de defasagem; Solara puxando a categoria",
    },
    action: {
      en: "Reserve 3k kits for Mexico in the next shipment",
      pt: "Reservar 3 mil kits para o México na próxima carga",
    },
  },
  "PE|Face": {
    plan: 3100,
    forecast: 3000,
    low: 2700,
    high: 3300,
    stock: 3400,
    ina: 0.02,
    status: "green",
    risk: "Under control",
    reason: { en: "Plan is aligned with the forecast", pt: "Plano alinhado com a previsão" },
    action: { en: "Keep the plan", pt: "Manter plano" },
  },
};

function buildCells(): Cell[] {
  const r = rng(42);
  const cells: Cell[] = [];
  for (const c of COUNTRIES) {
    for (const cat of CATEGORIES) {
      const key = `${c.code}|${cat}`;
      const base = Math.round(CAT_BASE[cat] * BASE[c.code] * (0.85 + r() * 0.3));
      const drift = 0.94 + r() * 0.14;
      const forecast = Math.round(base * drift);
      const spread = 0.07 + r() * 0.05;
      const stock = Math.round(base * (1.02 + r() * 0.18));
      const generic: Cell = {
        country: c.code,
        category: cat,
        plan: base,
        forecast,
        low: Math.round(forecast * (1 - spread)),
        high: Math.round(forecast * (1 + spread)),
        stock,
        ina: Math.round((0.01 + r() * 0.04) * 100) / 100,
        status: "green",
        risk: "Under control",
        reason: { en: "Forecast is within the plan range and stock coverage is adequate", pt: "Previsão dentro da faixa do plano e cobertura de estoque adequada" },
        action: { en: "Keep the plan and monitor", pt: "Manter plano e monitorar" },
        revenueAtRisk: 0,
      };
      if (forecast > base * 1.04 && r() > 0.25) {
        const pctAbove = Math.round((forecast / base - 1) * 100);
        generic.status = "yellow";
        generic.risk = "Stockout";
        generic.reason = { en: `Forecast ${pctAbove}% above plan`, pt: `Previsão ${pctAbove}% acima do plano` };
        generic.action = { en: "Assess a restock before mid-cycle", pt: "Avaliar reposição antes da metade do ciclo" };
      }
      const cell = { ...generic, ...(STORY[key] ?? {}) } as Cell;
      const gap = Math.max(cell.forecast - cell.stock, (cell.forecast - cell.plan) * 0.5, 0);
      const excess = Math.max(cell.stock - cell.forecast, 0);
      const excessCost = cell.risk === "Excess / expiry" || cell.risk === "Plan error" ? excess * PRICE[cat] * 0.35 : 0;
      cell.revenueAtRisk = cell.status === "green" ? 0 : Math.round(gap * PRICE[cat] + excessCost);
      cells.push(cell);
    }
  }
  return cells;
}

export const CELLS = buildCells();

export function cellOf(country: string, category: Category) {
  return CELLS.find((c) => c.country === country && c.category === category)!;
}

export function countryScore(code: string) {
  const cs = CELLS.filter((c) => c.country === code);
  const red = cs.filter((c) => c.status === "red").length;
  const yellow = cs.filter((c) => c.status === "yellow").length;
  const atRisk = cs.reduce((s, c) => s + c.revenueAtRisk, 0);
  const status: Status = red > 0 ? "red" : yellow > 1 ? "yellow" : "green";
  return { red, yellow, green: cs.length - red - yellow, atRisk, status };
}

export interface SkuRisk {
  sku: string;
  name: Bi;
  country: string;
  category: Category;
  plan: number;
  forecast: number;
  stock: number;
  coverageDays: number;
  ruptureDay: number | null;
  expiryDays: number | null;
  supplier: string;
  supplierDelay: number;
  risk: RiskType;
  status: Status;
  probability: number;
}

export const SKUS: SkuRisk[] = [
  { sku: "VLR-104522", name: { en: "Solara Classic Holiday Kit", pt: "Kit Natal Solara Clássico" }, country: "BR", category: "Fragrance", plan: 20000, forecast: 48600, stock: 23500, coverageDays: 10, ruptureDay: 11, expiryDays: null, supplier: "Essências SP", supplierDelay: 0, risk: "Stockout", status: "red", probability: 0.94 },
  { sku: "VLR-208811", name: { en: "Lumen Curly Hair Shampoo 300ml", pt: "Lumen Shampoo Cabelos Crespos 300ml" }, country: "AR", category: "Hair", plan: 9000, forecast: 9800, stock: 3600, coverageDays: 11, ruptureDay: 12, expiryDays: null, supplier: "Cierres del Sur", supplierDelay: 9, risk: "Supplier", status: "red", probability: 0.88 },
  { sku: "VLR-330190", name: { en: "Nuance Matte Liquid Foundation (8 shades)", pt: "Nuance Base Líquida Matte (8 tons)" }, country: "MX", category: "Makeup", plan: 22000, forecast: 7400, stock: 24100, coverageDays: 68, ruptureDay: null, expiryDays: 210, supplier: "Cosméticos MX", supplierDelay: 0, risk: "Plan error", status: "red", probability: 0.91 },
  { sku: "VLR-117460", name: { en: "Nobre Men's Essential Gift Kit", pt: "Kit Presente Essencial Masculino" }, country: "BR", category: "Gifts", plan: 18000, forecast: 22900, stock: 19400, coverageDays: 17, ruptureDay: 18, expiryDays: null, supplier: "Estojos Brasil", supplierDelay: 2, risk: "Stockout", status: "yellow", probability: 0.63 },
  { sku: "VLR-402215", name: { en: "Terra Chestnut Soap 5-pack", pt: "Terra Sabonete Castanha 5un" }, country: "CO", category: "Body & Bath", plan: 9800, forecast: 7300, stock: 15500, coverageDays: 45, ruptureDay: null, expiryDays: 75, supplier: "Raízes Amazônia", supplierDelay: 0, risk: "Excess / expiry", status: "yellow", probability: 0.71 },
  { sku: "VLR-104590", name: { en: "Solara Adventure Deodorant Cologne", pt: "Solara Aventura Desodorante Colônia" }, country: "MX", category: "Fragrance", plan: 12500, forecast: 15600, stock: 13200, coverageDays: 17, ruptureDay: 18, expiryDays: null, supplier: "Essências SP", supplierDelay: 0, risk: "Stockout", status: "yellow", probability: 0.58 },
  { sku: "VLR-215004", name: { en: "Cotidiana Plum Body Cream 400ml", pt: "Cotidiana Creme Corporal Ameixa 400ml" }, country: "BR", category: "Body & Bath", plan: 26000, forecast: 27100, stock: 25800, coverageDays: 20, ruptureDay: null, expiryDays: null, supplier: "Envase Sudeste", supplierDelay: 1, risk: "Under control", status: "green", probability: 0.22 },
  { sku: "VLR-330244", name: { en: "Nuance Creamy Lipstick Holiday (limited edition)", pt: "Nuance Batom Cremoso Natal (edição limitada)" }, country: "MX", category: "Makeup", plan: 9000, forecast: 3100, stock: 10200, coverageDays: 69, ruptureDay: null, expiryDays: 160, supplier: "Cosméticos MX", supplierDelay: 0, risk: "Plan error", status: "red", probability: 0.86 },
  { sku: "VLR-512870", name: { en: "Tempora Anti-Wrinkle Serum 30ml", pt: "Tempora Sérum Antissinais 30ml" }, country: "CL", category: "Face", plan: 2900, forecast: 3050, stock: 3300, coverageDays: 22, ruptureDay: null, expiryDays: null, supplier: "Lab Velora", supplierDelay: 0, risk: "Under control", status: "green", probability: 0.12 },
  { sku: "VLR-402288", name: { en: "Terra Passion Fruit Three-Phase Oil", pt: "Terra Maracujá Óleo Trifásico" }, country: "PE", category: "Body & Bath", plan: 4100, forecast: 3200, stock: 6900, coverageDays: 45, ruptureDay: null, expiryDays: 95, supplier: "Raízes Amazônia", supplierDelay: 0, risk: "Excess / expiry", status: "yellow", probability: 0.54 },
  { sku: "VLR-208870", name: { en: "Lumen Repair Conditioner", pt: "Lumen Condicionador Reconstrução" }, country: "AR", category: "Hair", plan: 5000, forecast: 5400, stock: 2500, coverageDays: 12, ruptureDay: 13, expiryDays: null, supplier: "Cierres del Sur", supplierDelay: 9, risk: "Supplier", status: "red", probability: 0.81 },
  { sku: "VLR-117402", name: { en: "Riso Women's Gift Kit", pt: "Riso Kit Presente Feminino" }, country: "CO", category: "Gifts", plan: 6400, forecast: 6900, stock: 6700, coverageDays: 20, ruptureDay: null, expiryDays: null, supplier: "Estojos Brasil", supplierDelay: 2, risk: "Under control", status: "green", probability: 0.31 },
];

export interface ForecastPoint {
  cycle: string;
  holiday?: boolean;
  realizado?: number;
  planejado?: number;
  previsao?: number;
  band?: [number, number];
  anoAnterior?: number;
}

export interface FeaturedSku {
  sku: string;
  label: Bi;
  country: string;
  price: number;
  series: ForecastPoint[];
  drivers: { name: Bi; value: number }[];
  insight: Bi;
}

function series(
  hist: number[],
  plans: number[],
  fc: number[],
  spread: number,
  lastYear: number[],
  futurePlans: number[],
): ForecastPoint[] {
  const out: ForecastPoint[] = [];
  const start = 17 - hist.length;
  hist.forEach((v, i) =>
    out.push({ cycle: `C${String(start + i).padStart(2, "0")}`, realizado: v || undefined, planejado: plans[i] || undefined, anoAnterior: lastYear[i] || undefined }),
  );
  const last = out[out.length - 1];
  last.previsao = last.realizado;
  last.band = [last.realizado!, last.realizado!];
  fc.forEach((v, i) =>
    out.push({
      cycle: `C${String(17 + i).padStart(2, "0")}`,
      holiday: i === 0,
      previsao: v,
      band: [Math.round(v * (1 - spread * (1 + i * 0.4))), Math.round(v * (1 + spread * (1 + i * 0.4)))],
      planejado: futurePlans[i],
      anoAnterior: lastYear[hist.length + i] || undefined,
    }),
  );
  return out;
}

export const FEATURED: FeaturedSku[] = [
  {
    sku: "VLR-104522",
    label: { en: "Solara Holiday Kit Classic · Brazil", pt: "Kit Natal Solara Clássico · Brasil" },
    country: "BR",
    price: 189,
    series: series(
      [8200, 9100, 8700, 9900, 11800, 14600, 19400],
      [9000, 9000, 9500, 10000, 11000, 12500, 15000],
      [48600, 16200, 9800],
      0.135,
      [7400, 7900, 8100, 8800, 10400, 13100, 17600, 23400, 14800, 8900],
      [20000, 14000, 9000],
    ),
    drivers: [
      { name: { en: "Holiday seasonality (last year)", pt: "Sazonalidade de Natal (ano anterior)" }, value: 38 },
      { name: { en: "UDR: purchase attempts with no stock", pt: "TDNA: tentativas de compra sem estoque" }, value: 22 },
      { name: { en: "Trend over the last 3 weeks", pt: "Tendência das últimas 3 semanas" }, value: 17 },
      { name: { en: "TV and social media campaign", pt: "Campanha de TV e redes sociais" }, value: 13 },
      { name: { en: "Price and consultant discount", pt: "Preço e desconto para consultoras" }, value: 10 },
    ],
    insight: {
      en: "In the 2025 holidays the plan was 20k kits: we sold 23.4k and ran out of stock, but the real potential (sales + UDR) reached 50k. The model learns from that potential, not only from the sales capped by the stockout, and recommends planning for 48.6k.",
      pt: "No Natal de 2025 o plano foi de 20 mil kits: vendemos 23,4 mil e faltou produto, mas o potencial real (vendas + TDNA) chegou a 50 mil. O modelo aprende com esse potencial, e não só com a venda limitada pela ruptura, e recomenda planejar 48,6 mil.",
    },
  },
  {
    sku: "VLR-330190",
    label: { en: "Nuance Matte Liquid Foundation · Mexico", pt: "Nuance Base Líquida Matte · México" },
    country: "MX",
    price: 72,
    series: series(
      [0, 0, 0, 0, 2100, 2900, 3300],
      [0, 0, 0, 0, 8000, 9000, 9000],
      [7400, 4100, 3600],
      0.16,
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [22000, 12000, 8000],
    ),
    drivers: [
      { name: { en: "Similar launches in Mexico (2026)", pt: "Lançamentos similares no México (2026)" }, value: 34 },
      { name: { en: "Traction in the first 3 weeks", pt: "Tração das 3 primeiras semanas" }, value: 26 },
      { name: { en: "Shade fit with local customers", pt: "Aderência de tons ao público local" }, value: 18 },
      { name: { en: "Price vs. local competition", pt: "Preço vs. concorrência local" }, value: 14 },
      { name: { en: "Holiday seasonality", pt: "Sazonalidade de Natal" }, value: 8 },
    ],
    insight: {
      en: "The Nuance foundation sold 37% of plan in the first 3 weeks, the same pattern as the makeup launch that underperformed in Mexico in 2026. A 22k holiday plan has a 91% chance of creating excess stock.",
      pt: "A base Nuance vendeu 37% do planejado nas 3 primeiras semanas, mesmo padrão do lançamento de maquiagem que não performou no México em 2026. Plano de 22 mil para o Natal tem 91% de chance de gerar excesso.",
    },
  },
  {
    sku: "VLR-208811",
    label: { en: "Lumen Shampoo 300ml · Argentina", pt: "Lumen Shampoo 300ml · Argentina" },
    country: "AR",
    price: 46,
    series: series(
      [7100, 7400, 7000, 7600, 7900, 8300, 8900],
      [7000, 7200, 7200, 7500, 8000, 8200, 8800],
      [9800, 8600, 8100],
      0.09,
      [6600, 6900, 6800, 7100, 7300, 7600, 8200, 9100, 8000, 7500],
      [9000, 8500, 8000],
    ),
    drivers: [
      { name: { en: "Cap supplier delay", pt: "Atraso do fornecedor de tampas" }, value: 41 },
      { name: { en: "Holiday seasonality", pt: "Sazonalidade de Natal" }, value: 21 },
      { name: { en: "Growth trend of the line", pt: "Tendência de crescimento da linha" }, value: 18 },
      { name: { en: "UDR", pt: "TDNA" }, value: 12 },
      { name: { en: "Price", pt: "Preço" }, value: 8 },
    ],
    insight: {
      en: "Demand is within plan, but stock only lasts until day 11 of the cycle: the Cierres del Sur supplier is running 9 days late on average. A stockout is forecast for day 12 of the cycle.",
      pt: "A demanda está dentro do plano, mas o estoque só dura até o dia 11 do ciclo: o fornecedor Cierres del Sur está com 9 dias de atraso médio. Ruptura prevista no dia 12 do ciclo.",
    },
  },
];

export interface Alert {
  id: number;
  time: Bi;
  status: Status;
  title: Bi;
  detail: Bi;
  channel: "Genie" | "Email" | "Slack" | "Teams";
  country: string;
}

export const ALERTS: Alert[] = [
  {
    id: 1, time: { en: "today · 07:02", pt: "hoje · 07:02" }, status: "red", country: "BR", channel: "Teams",
    title: { en: "Stockout forecast: Solara Holiday Kit", pt: "Ruptura prevista: Kit Natal Solara" },
    detail: { en: "Stock runs out on day 11 of the cycle. About 25k kits short.", pt: "Estoque acaba no dia 11 do ciclo. Faltam ~25 mil kits." },
  },
  {
    id: 2, time: { en: "today · 07:02", pt: "hoje · 07:02" }, status: "red", country: "AR", channel: "Email",
    title: { en: "Cap supplier 9 days late", pt: "Fornecedor de tampas com atraso de 9 dias" },
    detail: { en: "Lumen shampoo and conditioner with a stockout forecast for day 12.", pt: "Lumen Shampoo e Condicionador com ruptura prevista no dia 12." },
  },
  {
    id: 3, time: { en: "today · 07:01", pt: "hoje · 07:01" }, status: "red", country: "MX", channel: "Genie",
    title: { en: "Nuance launch below expectations", pt: "Lançamento Nuance abaixo do esperado" },
    detail: { en: "Same pattern as the 2026 makeup launch. Review the holiday plan.", pt: "Padrão igual ao lançamento de maquiagem de 2026. Revisar plano do Natal." },
  },
  {
    id: 4, time: { en: "yesterday · 18:40", pt: "ontem · 18:40" }, status: "yellow", country: "CO", channel: "Slack",
    title: { en: "8.2k Terra soaps close to expiry", pt: "8,2 mil sabonetes Terra perto da validade" },
    detail: { en: "Suggestion: buy-3-get-2 offer in week 2.", pt: "Sugestão: promoção 3 por 2 na semana 2." },
  },
  {
    id: 5, time: { en: "yesterday · 07:00", pt: "ontem · 07:00" }, status: "yellow", country: "BR", channel: "Teams",
    title: { en: "Gifts with 17 days of coverage", pt: "Presentes com cobertura de 17 dias" },
    detail: { en: "The cycle has 21 business days. Schedule a restock by day 10.", pt: "Ciclo tem 21 dias úteis. Programar reposição até o dia 10." },
  },
];

export const INA_SERIES = [
  { day: "D1", BR: 0.12, MX: 0.04, AR: 0.06 },
  { day: "D2", BR: 0.17, MX: 0.05, AR: 0.08 },
  { day: "D3", BR: 0.24, MX: 0.06, AR: 0.1 },
  { day: "D4", BR: 0.31, MX: 0.07, AR: 0.12 },
];

export interface Lesson {
  id: string;
  title: Bi;
  country: string;
  category: Category;
  when: Bi;
  planned: number;
  sold: number;
  causes: Bi[];
  learning: Bi;
  signalsNow: { label: Bi; on: boolean }[];
  watching: Bi;
  /** SKU of the forecast page this lesson links to. */
  featuredSku?: string;
}

export const LESSONS: Lesson[] = [
  {
    id: "mx-make",
    title: { en: "Makeup launch in Mexico", pt: "Lançamento de maquiagem no México" },
    country: "MX",
    category: "Makeup",
    when: { en: "Cycles 05 to 08/2026", pt: "Ciclos 05 a 08/2026" },
    planned: 35000,
    sold: 9100,
    causes: [
      { en: "Shades that do not fit local customers", pt: "Tons de base pouco aderentes ao público local" },
      { en: "Price 22% above the main local competitor", pt: "Preço 22% acima da principal concorrente local" },
      { en: "Campaign without Mexican influencers", pt: "Campanha sem influenciadoras mexicanas" },
      { en: "Plan copied from the Brazil launch, with no country adjustment", pt: "Plano copiado do lançamento do Brasil, sem ajuste por país" },
    ],
    learning: {
      en: "Makeup launches outside Brazil should start at 35% to 40% of Brazil's volume and scale up after 2 cycles of traction.",
      pt: "Lançamentos de maquiagem fora do Brasil devem começar com 35% a 40% do volume do Brasil e escalar após 2 ciclos de tração.",
    },
    signalsNow: [
      { label: { en: "Sales below 40% of plan in the first 3 weeks", pt: "Venda abaixo de 40% do plano nas 3 primeiras semanas" }, on: true },
      { label: { en: "Price above local competition", pt: "Preço acima da concorrência local" }, on: true },
      { label: { en: "Plan copied from Brazil", pt: "Plano copiado do Brasil" }, on: true },
      { label: { en: "Low shade fit", pt: "Baixa aderência de tons" }, on: false },
    ],
    watching: { en: "Nuance Matte Liquid Foundation · Mexico (Holiday 2026)", pt: "Nuance Base Líquida Matte · México (Natal 2026)" },
    featuredSku: "VLR-330190",
  },
  {
    id: "br-holiday",
    title: { en: "2025 holidays: under-forecast fragrance demand", pt: "Natal 2025: demanda subestimada de perfumaria" },
    country: "BR",
    category: "Fragrance",
    when: { en: "Cycle 17/2025", pt: "Ciclo 17/2025" },
    planned: 20000,
    sold: 23400,
    causes: [
      { en: "The planner did not trust last year's demand", pt: "Planejador não acreditou na demanda do ano anterior" },
      { en: "UDR reached 34%: consultants tried to buy and there was no stock", pt: "TDNA chegou a 34%: consultoras tentaram comprar e não havia estoque" },
      { en: "Restock only arrived on day 16 of the cycle", pt: "Reposição chegou só no dia 16 do ciclo" },
    ],
    learning: {
      en: "When UDR goes above 15% in the first 3 days, real demand is usually double the plan. Trigger a restock on day 4.",
      pt: "Quando o TDNA passa de 15% nos 3 primeiros dias, a demanda real costuma ser o dobro do plano. Acionar reposição no dia 4.",
    },
    signalsNow: [
      { label: { en: "UDR above 15% in the first 3 days", pt: "TDNA acima de 15% nos 3 primeiros dias" }, on: true },
      { label: { en: "Upward trend in the 3 previous weeks", pt: "Tendência de alta nas 3 semanas anteriores" }, on: true },
      { label: { en: "Plan below last year's actual sales", pt: "Plano abaixo do realizado no ano anterior" }, on: true },
      { label: { en: "Restock scheduled", pt: "Reposição programada" }, on: false },
    ],
    watching: { en: "Solara Holiday Kit Classic · Brazil (Holiday 2026)", pt: "Kit Natal Solara Clássico · Brasil (Natal 2026)" },
    featuredSku: "VLR-104522",
  },
  {
    id: "ar-supply",
    title: { en: "Cap shortage on the hair line", pt: "Falta de tampas na linha de cabelos" },
    country: "AR",
    category: "Hair",
    when: { en: "Cycle 11/2026", pt: "Ciclo 11/2026" },
    planned: 8000,
    sold: 5200,
    causes: [
      { en: "Single cap supplier", pt: "Fornecedor único de tampas" },
      { en: "Delay only spotted when stock hit zero", pt: "Atraso só identificado quando o estoque zerou" },
      { en: "No approved alternative supplier", pt: "Sem fornecedor alternativo homologado" },
    ],
    learning: {
      en: "A supplier delay of more than 5 days must raise an alert the same day, cross-checked against stock coverage.",
      pt: "Atraso de fornecedor acima de 5 dias precisa virar alerta no mesmo dia, cruzado com a cobertura de estoque.",
    },
    signalsNow: [
      { label: { en: "Supplier delay above 5 days", pt: "Atraso do fornecedor acima de 5 dias" }, on: true },
      { label: { en: "Stock coverage below 10 days", pt: "Cobertura de estoque abaixo de 10 dias" }, on: true },
      { label: { en: "Alternative supplier activated", pt: "Fornecedor alternativo acionado" }, on: false },
    ],
    watching: { en: "Lumen Shampoo 300ml · Argentina (Holiday 2026)", pt: "Lumen Shampoo 300ml · Argentina (Natal 2026)" },
    featuredSku: "VLR-208811",
  },
];

export const countryOf = (code: string) => COUNTRIES.find((c) => c.code === code)!;
