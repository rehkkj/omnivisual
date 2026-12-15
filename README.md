# OmniVisual BI Studio

Visual personalizado do Power BI com seletor dentro do próprio visual e renderização
em Canvas 2D. O seletor aparece ao passar o mouse ou focar o visual; depois da
escolha ele se recolhe e deixa a área do gráfico livre.

## Visuais disponíveis

Colunas, barras horizontais, linhas, áreas, mapa de calor, dispersão, mapa de
pontos, KPI, tabela, matriz, funil, cascata (waterfall), Pareto, pizza, rosca,
histograma, treemap, medidor (gauge), bullet com meta, radar e ranking.

Campos: categoria e valor na maioria dos visuais; dispersão usa medidas nos eixos
X e Y; mapa usa latitude/longitude numéricas (defina **Não resumir**) e valor;
bullet usa valor e meta; gauge usa valor e escala configurável.

O mapa desenha pontos por latitude/longitude sobre contornos simplificados; não
usa ruas, tiles externos ou geocodificação. A matriz atual mostra linhas
hierárquicas simples, sem subtotais ou pivôs de várias medidas.

## Personalização

O painel de formatação mostra opções relevantes ao tipo selecionado: títulos e
texto, rótulos/eixos para gráficos, legenda para pizza e rosca, linhas para tabelas
e escala para o medidor. O tamanho de texto aceita valor numérico exato em pixels;
a fonte aceita o nome instalado no computador. Cores do tema do relatório são
associadas aos nomes reais de categorias e medidas. Também é possível usar cores
personalizadas, fundo transparente, degradê, cantos arredondados e espessura de
linha. A animação suave vem ativada por padrão, respeita
`prefers-reduced-motion` e pode ser desligada. Também é possível ocultar o seletor,
as dicas de campos, as dicas de ferramenta e informações auxiliares para deixar o visual mais limpo.
Sem dados, cada tipo mostra uma prévia ilustrativa sem valores. Tabela, matriz,
ranking e bullet adaptam altura das linhas e permitem rolagem; gráficos densos
reduzem rótulos e pontos conforme o espaço disponível. Cliques em categorias suportadas fazem seleção para
cross-filter do Power BI; colunas e linhas também exibem valores destacados
quando outro visual faz cross-highlight.

Os visuais compartilham Canvas 2D, agendamento por frame e redução de pontos para
gráficos densos. Não executamos Python ou scripts arbitrários inseridos em
relatórios; isso não é suportado com segurança pelo sandbox de um visual do Power BI.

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
- `src/data/histogram.ts` — cálculo de classes para o histograma
- `src/data/reduce.ts` — redução O(n) que mantém o maior valor absoluto de cada grupo
- `src/core/Scheduler.ts` — um render por frame, o último pedido vence, cancelável
- `src/core/Diagnostics.ts` — métricas, zero overhead quando desligado

## Limitações atuais
- Matriz, mapas, filtros avançados, drill-down e zoom/pan ainda não têm todos os recursos de um produto final.
- O mapa de pontos precisa de latitude e longitude numéricas; não pesquisa locais por nome.
- As fontes dependem das fontes instaladas no computador; quando uma não estiver
  disponível, o sistema usa a fonte genérica de fallback. Os benchmarks medem a
  redução de dados, não a renderização completa. Para medir
  renderização/memória reais, ative **Modo debug** no painel e teste no Power BI.
