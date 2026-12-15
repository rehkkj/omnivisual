# OmniVisual BI Studio — Fase 1

Visual personalizado do Power BI com tipos selecionáveis e renderização em Canvas 2D.
O seletor fica em **Formatar visual → Visual → Tipo de visual**. O canvas mostra,
de forma resumida, os campos necessários; se algum estiver faltando, também indica
o que arrastar para os campos do Power BI.

## Visuais disponíveis

| Visual | Campos necessários |
| --- | --- |
| Colunas, barras horizontais, linhas, áreas e mapa de calor | Categoria + Valor |
| Dispersão | Eixo X + Eixo Y (medidas numéricas) |
| Mapa de pontos | Latitude + Longitude numéricas sem resumir + Valor |
| KPI | Valor (medida) |
| Tabela | Categoria + Valor |
| Matriz | Categoria + Valor; Subcategoria é opcional |

O mapa desenha pontos por latitude/longitude sobre contornos simplificados; não
usa ruas, tiles externos ou geocodificação. A matriz atual mostra linhas
hierárquicas simples, sem subtotais ou pivôs de várias medidas.

## Personalização

No cartão **Aparência**, configure cor principal, degradê, fundo, fonte, tamanho
da fonte e animação suave. A animação respeita `prefers-reduced-motion` e vem
desativada por padrão. Tabela e matriz exibem apenas as linhas visíveis; use a
roda do mouse sobre o visual para navegar.

Os visuais compartilham Canvas 2D, agendamento por frame e redução de pontos para
gráficos densos. Não carregamos dezenas de bibliotecas de gráficos no mesmo bundle.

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
- `capabilities.json` — papéis de dados, janela de 30.000 linhas, tooltips e objetos de formatação
- `src/visual.ts` — ciclo de vida (update/destroy), interação, orquestração
- `src/settings.ts` — seletor de visual e Formatting Model API
- `src/render/VisualCatalog.ts` — lista de visuais e campos exigidos
- `src/render/CanvasVisualRenderer.ts` — desenho em Canvas 2D e tabela/matriz visível
- `src/data/DataModel.ts` — DataView → Float64Array (sem copiar categorias)
- `src/data/reduce.ts` — redução O(n) que mantém o maior valor absoluto de cada grupo
- `src/core/Scheduler.ts` — um render por frame, o último pedido vence, cancelável
- `src/core/Diagnostics.ts` — métricas, zero overhead quando desligado

## Limitações atuais
- Matriz, mapas, filtros avançados, drill-down, zoom/pan e cross-highlighting ainda não têm todos os recursos de um produto final.
- O mapa de pontos precisa de latitude e longitude numéricas; não pesquisa locais por nome.
- Os benchmarks medem a redução de dados, não a renderização completa. Para medir
  renderização/memória reais, ative **Modo debug** no painel e teste no Power BI.
