import type { Step } from "./components/Roteiro";

// Guided demo: the 6 acts of docs/roteiro.md, in the same order. `page` is the app page;
// `targets` are the data-tour values (set on the Cards through the `tour` prop).
export const STEPS: Step[] = [
  {
    page: "lessons", targets: ["context"], kind: "read", time: { en: "3 min", pt: "3 min" }, title: { en: "From post-mortem to prevention", pt: "Do pós-mortem à prevenção" },
    say: {
      en: "Today your Genie explains the closed cycle very well: we sold 5k of 20k, and why. The idea of the beacon is to warn on day 4 of the cycle, while there is still time to act.",
      pt: "Hoje o Genie de vocês explica muito bem o ciclo fechado: vendemos 5 mil de 20 mil, por quê. A ideia do farol é avisar no dia 4 do ciclo, enquanto ainda dá para agir.",
    },
  },
  {
    page: "beacon", targets: ["kpis-beacon"], kind: "read", time: { en: "1 min", pt: "1 min" }, title: { en: "LATAM beacon", pt: "Farol LATAM" },
    say: {
      en: "Revenue at risk in the cycle, red beacons, SKUs with a predicted risk, and the accuracy the cycle would reach with the suggested actions.",
      pt: "Receita em risco no ciclo, faróis vermelhos, SKUs com risco previsto e a acuracidade que o ciclo teria com as ações sugeridas.",
    },
  },
  {
    page: "beacon", targets: ["beacon-map"], kind: "read", time: { en: "45 s", pt: "45 s" }, title: { en: "One square per country and category", pt: "Um quadrado por país e categoria" },
    say: {
      en: "Each square is a country and a category. The beacon does not only say that something is wrong: it says why and what to do.",
      pt: "Cada quadrado é um país e uma categoria. O farol não diz só que algo está errado: diz o motivo e o que fazer.",
    },
  },
  {
    page: "beacon", targets: ["beacon-detail"], kind: "read", time: { en: "1 min 30 s", pt: "1 min 30 s" }, title: { en: "Brazil · Fragrance", pt: "Brasil · Perfumaria" },
    say: {
      en: "The Solara Holiday Kit has a forecast 2.4 times the plan and a UDR of 31%. Here is why the beacon lit up and the recommended action.",
      pt: "O Kit Natal Solara tem previsão de 2,4 vezes o plano e TDNA de 31%. Aqui está por que o farol acendeu e a ação recomendada.",
    },
  },
  {
    page: "beacon", targets: ["beacon-map"], kind: "write", time: { en: "1 min 30 s", pt: "1 min 30 s" }, title: { en: "Three types of risk", pt: "Três tipos de risco" },
    say: {
      en: "Mexico · Makeup is a plan error, with excess stock. Argentina · Hair is a late cap supplier. Different risks, different actions.",
      pt: "México · Maquiagem é erro de plano, com excesso de estoque. Argentina · Cabelos é fornecedor de tampas atrasado. Riscos diferentes, ações diferentes.",
    },
    action: { en: "Click Mexico · Makeup, then Argentina · Hair.", pt: "Clique em México · Maquiagem e depois em Argentina · Cabelos." },
  },
  {
    page: "beacon", targets: ["ranking"], kind: "read", time: { en: "45 s", pt: "45 s" }, title: { en: "Country ranking", pt: "Ranking de países" },
    say: {
      en: "The ranking answers the question every Monday: where the LATAM team should focus its effort first.",
      pt: "O ranking responde a pergunta de toda segunda-feira: onde o time de LATAM concentra esforço primeiro.",
    },
  },
  {
    page: "forecast", targets: ["forecast"], kind: "read", time: { en: "1 min 30 s", pt: "1 min 30 s" }, title: { en: "Solara Holiday Kit forecast", pt: "Previsão do Kit Natal Solara" },
    say: {
      en: "The orange line is the forecast with its confidence band; the dashed line is the plan; the grey line is last year's holidays.",
      pt: "A linha laranja é a previsão com faixa de confiança; o tracejado é o plano; o cinza é o Natal do ano anterior.",
    },
  },
  {
    page: "forecast", targets: ["explain"], kind: "read", time: { en: "1 min", pt: "1 min" }, title: { en: "What explains the forecast", pt: "O que explica a previsão" },
    say: {
      en: "Seasonality, UDR, trend, campaign and price: the weight of each factor, so the planner understands where the number comes from.",
      pt: "Sazonalidade, TDNA, tendência, campanha e preço: o peso de cada fator, para o planejador entender de onde vem o número.",
    },
  },
  {
    page: "forecast", targets: ["simulator"], kind: "write", time: { en: "1 min 30 s", pt: "1 min 30 s" }, title: { en: "Plan simulator", pt: "Simulador de plano" },
    say: {
      en: "The planner still makes the decision. The model shows the cost of each decision before the cycle starts.",
      pt: "O planejador continua decidindo. O modelo mostra o custo de cada decisão antes do ciclo começar.",
    },
    action: { en: "Click “Use suggested plan” and show the stockout chance and lost sales falling.", pt: "Clique em “Usar plano sugerido” e mostre a chance de ruptura e a venda perdida caindo." },
  },
  {
    page: "forecast", targets: ["skus"], kind: "write", time: { en: "1 min", pt: "1 min" }, title: { en: "The opposite case: excess", pt: "O caso oposto: excesso" },
    say: {
      en: "Nuance Matte Liquid Foundation in Mexico is the opposite: plan too high and stock sitting idle.",
      pt: "Nuance Base Líquida Matte no México é o contrário: plano alto demais e estoque parado.",
    },
    action: { en: "Click “Nuance Matte Liquid Foundation · Mexico”.", pt: "Clique em “Nuance Base Líquida Matte · México”." },
  },
  {
    page: "risks", targets: ["timeline"], kind: "read", time: { en: "1 min 30 s", pt: "1 min 30 s" }, title: { en: "The day the stock runs out", pt: "Em que dia o estoque acaba" },
    say: {
      en: "The timeline shows the day of the cycle when stock runs out: the Solara kit stocks out on day 11.",
      pt: "A linha do tempo mostra em que dia do ciclo o estoque acaba: o Solara rompe no dia 11.",
    },
  },
  {
    page: "risks", targets: ["timeline"], kind: "write", time: { en: "1 min", pt: "1 min" }, title: { en: "Excess and expiry", pt: "Excesso e validade" },
    say: {
      en: "The same model looks at the other side: Terra soap expires in 75 days with stock above demand.",
      pt: "O mesmo modelo olha o outro lado: o sabonete Terra vence em 75 dias com estoque acima da demanda.",
    },
    action: { en: "Click the “Excess / expiry” filter.", pt: "Clique no filtro “Excesso / validade”." },
  },
  {
    page: "risks", targets: ["udr"], kind: "read", time: { en: "45 s", pt: "45 s" }, title: { en: "UDR above the trigger", pt: "TDNA acima do gatilho" },
    say: {
      en: "UDR counts the consultants who tried to buy and found no stock. Above 15%, it is a sign that a stockout is coming.",
      pt: "O TDNA conta as consultoras que tentaram comprar e não havia estoque. Acima de 15%, é sinal de ruptura chegando.",
    },
  },
  {
    page: "risks", targets: ["suppliers"], kind: "read", time: { en: "45 s", pt: "45 s" }, title: { en: "Supplier health", pt: "Saúde dos fornecedores" },
    say: {
      en: "Average delay on recent deliveries against the impact on the cycle: Cierres del Sur is 9 days late.",
      pt: "Atraso médio nas últimas entregas contra o impacto no ciclo: Cierres del Sur está 9 dias atrasado.",
    },
  },
  {
    page: "genie", targets: ["genie"], kind: "write", time: { en: "5 min", pt: "5 min" }, title: { en: "Ask Genie", pt: "Pergunte ao Genie" },
    say: {
      en: "It is the same Genie you already use, now with access to the forecast tables.",
      pt: "É o mesmo Genie que vocês já usam, agora com acesso às tabelas de previsão.",
    },
    action: {
      en: "Click “Which country should I focus on this holiday cycle?”, then “What is the stockout risk for Fragrance in Brazil?”, and “View generated SQL”.",
      pt: "Clique em “Em qual país devo focar a atenção neste ciclo de Natal?”; depois em “Qual o risco de ruptura de Perfumaria no Brasil?” e em “Ver SQL gerado”.",
    },
  },
  {
    page: "how", targets: ["architecture"], kind: "read", time: { en: "2 min", pt: "2 min" }, title: { en: "How it works", pt: "Como funciona" },
    say: {
      en: "The data that already exists, Unity Catalog, the forecast and the beacon score, and who uses it. The daily routine runs on its own before business hours.",
      pt: "Os dados que já existem, o Unity Catalog, a previsão e o score do farol, e quem usa. A rotina diária roda sozinha antes do expediente.",
    },
  },
  {
    page: "how", targets: ["path"], kind: "read", time: { en: "2 min", pt: "2 min" }, title: { en: "Path to production", pt: "Caminho até produção" },
    say: {
      en: "From the demo to a 4-to-6-week proof of concept with the real Genie data, and then on to production.",
      pt: "Da demo à prova de conceito de 4 a 6 semanas, com a base real do Genie, e daí para produção.",
    },
  },
];
