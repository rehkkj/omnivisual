# OmniVisual BI Studio — Fase 1

Visual personalizado do Power BI com arquitetura de alta performance.
Fase 1 entrega: integração com o SDK, painel de formatação, motor de renderização
(Canvas 2D + agendador por frame), redução de dados que preserva extremos,
tooltips, seleção (cross-filter), menu de contexto e diagnóstico opcional.
Gráfico incluído: barras verticais (valida toda a cadeia).

## Gerar o visual sem instalar Node.js no computador

O GitHub Actions instala o Node.js no runner e gera o pacote `.pbiviz`
automaticamente. Para usá-lo:

1. Envie estes arquivos para um repositório GitHub e confirme que Actions está habilitado.
2. Na aba **Actions**, abra **Build Power BI visual** e execute **Run workflow**
   (ou aguarde a execução após um push para `main`/`master`).
3. Abra a execução concluída e baixe o artefato **omnivisual-pbiviz**.
4. Extraia o `.pbiviz` e importe-o no Power BI Desktop: **Visualizações → ⋯ →
   Importar um visual de um arquivo**.

O workflow também executa os testes antes de empacotar. O GitHub compila o visual;
para visualizar relatórios, ainda é necessário usar o Power BI Desktop ou o Power BI Service.

## Desenvolvimento local (opcional)

Node.js 18+ (LTS) e npm são necessários somente para executar o projeto localmente.

## Instalação e build
```
npm install
npm test            # testes da lógica de redução
npm run bench       # benchmarks reproduzíveis (1k, 10k, 50k, 100k registros)
npm run start       # servidor de desenvolvimento (ative "Visual de desenvolvedor" no Power BI Service)
npm run package     # gera dist/omnivisualBIStudio.pbiviz
```
Se o `pbiviz package` reclamar da versão da API, ajuste `apiVersion` em `pbiviz.json`
para a mesma versão de `powerbi-visuals-api` instalada.

## Importar no Power BI Desktop
Visualizações → ⋯ → Obter mais visuais → Importar de um arquivo → escolha o `.pbiviz`.
Arraste um campo para **Categoria** e uma medida para **Valor**.

## Estrutura
- `capabilities.json` — papéis de dados, janela de 30.000 linhas, tooltips, objetos de formatação
- `src/visual.ts` — ciclo de vida (update/destroy), interação, orquestração
- `src/settings.ts` — Formatting Model API
- `src/data/DataModel.ts` — dataView → Float64Array (sem copiar categorias)
- `src/data/reduce.ts` — redução O(n) que mantém o maior valor absoluto de cada grupo
- `src/render/BarRenderer.ts` — Canvas 2D, 2 fills no total, buffer só realocado em resize
- `src/core/Scheduler.ts` — um render por frame, o último pedido vence, cancelável
- `src/core/Diagnostics.ts` — métricas, zero overhead quando desligado

## Limitações conhecidas da Fase 1
- A seleção visual é local; ela não reflete seleções feitas em outros visuais (vem na fase de interatividade).
- Sem cross-highlighting, drill, zoom/pan e busca ainda.
- Teto de 100.000 linhas acumuladas via `fetchMoreData`.
- Os benchmarks incluídos medem a redução de dados, não a renderização. Para medir
  renderização/memória reais, ative **Modo debug** no painel de formatação e teste no Power BI Desktop.
