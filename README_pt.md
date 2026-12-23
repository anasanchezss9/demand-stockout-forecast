# Farol Preditivo: ruptura e estoque por país e categoria

Demo de Databricks App (React + Vite, servida por um servidor Node sem dependências) que mostra onde a
demanda vai passar do plano (ruptura), ficar abaixo dele (estoque parado e validade) ou ser travada por
atraso de fornecedor, por país e categoria. Inclui simulador de plano, gráfico de previsão com faixa de
confiança, página de aprendizados de pós-mortem e um chat simulado do Genie.

**Todos os dados são fictícios.** A marca (Velora), os produtos, os países, os fornecedores e os números
são inventados e gerados no navegador com semente fixa. O chat é simulado: não consulta dado nenhum.

Idiomas: inglês (padrão) e português. Use o seletor **EN | PT** no topo, ou abra o app com `?lang=pt`.
A escolha fica salva no navegador. English version: [README.md](README.md).

## Telas

| Página | O que mostra |
|---|---|
| Farol LATAM | Grade vermelho/amarelo/verde por país e categoria, receita em risco, ranking de países, alertas proativos |
| Previsão de demanda | Plano x previsão do modelo com faixa de confiança, peso dos fatores e simulador de plano (chance de ruptura, venda perdida, estoque parado) |
| Ruptura e estoque | Linha do tempo do ciclo por SKU, saúde dos fornecedores, tendência da TDNA |
| Aprendizados | Padrões de pós-mortem viram sinais monitorados |
| Pergunte ao Genie | Chat simulado com respostas prontas e o SQL que um Genie space executaria |
| Como funciona | Arquitetura: fontes de dados, Unity Catalog, modelos de previsão, quem consome |

O botão **Roteiro** conduz 17 passos e destaca cada elemento. Também é possível abrir `?roteiro=1`
(com `&passo=N` para começar em um passo).

## Rodar localmente

```bash
cd src/frontend
npm install
npm run dev          # http://localhost:5173
```

## Deploy no Databricks Apps

A pasta de deploy `src/app` tem `app.yaml` e `server.cjs` (sem npm install no deploy), mais o `dist/`
gerado:

```bash
cd src/frontend && npm run build
rm -rf ../app/dist && cp -R dist ../app/dist
databricks workspace import-dir ../app /Workspace/Users/<voce>/apps/demand-beacon --overwrite -p <perfil>
databricks apps deploy <nome-do-app> --source-code-path /Workspace/Users/<voce>/apps/demand-beacon -p <perfil>
```

## Adaptar para o seu cliente

Troque o conteúdo fictício em `src/frontend/src/data/model.ts` (países, categorias, SKUs, histórias de
previsão, alertas e aprendizados) e as respostas simuladas em `src/frontend/src/pages/Genie.tsx`. As
traduções ficam junto do conteúdo, como objetos `{ en, pt }`. A estrutura das telas e o padrão de deploy
continuam iguais.

## Stack

React 19, TypeScript, Vite, Tailwind CSS 4, Recharts, Node.js (servidor).
