# OmniVisual BI Studio — versão 0.2.0

Visual personalizado para Power BI com foco em relatórios corporativos e executivos.

## Pacotes de visuais

O pacote original **OmniVisual BI Studio** continua disponível com seu GUID atual para
preservar relatórios existentes. A biblioteca agora possui uma pasta independente para
cada uma das dez famílias: o visual legado permanece compatível e nove novas famílias
receberam pacotes próprios. Os pacotes especializados são presentes no código e no
workflow, mas alguns continuam limitados a implementações básicas até que a compilação
e validação no Power BI sejam realizadas.

Divisão arquitetural planejada para os 21 tipos:

| Família de pacote | Tipos agrupados | Situação |
|---|---|---|
| `bar-column` | Colunas e barras | Pacote especializado implementado |
| `line-area` | Linhas e áreas | Pacote especializado básico criado |
| `pie-donut` | Pizza e rosca | Pacote especializado básico criado |
| `maps` | Mapa de pontos e mapas geográficos | Pacote especializado local criado |
| `table-matrix` | Tabela, matriz e ranking | Pacote especializado básico criado |
| `scatter` | Dispersão | Pacote especializado básico criado |
| `kpi-gauge` | KPI, medidor e bullet | Pacote especializado básico criado |
| `funnel-waterfall` | Funil e cascata | Pacote especializado básico criado |
| `statistical` | Pareto e histograma | Pacote especializado básico criado |
| `treemap-radar-heatmap` | Treemap, radar e mapa de calor | Pacote especializado básico criado |

Cada pacote novo usa identidade própria; o GUID do pacote legado não é reutilizado.

## O que mudou nesta reconstrução da experiência

- Galeria visual de tipos de gráfico, com nome, finalidade e campos necessários.
- Seleção de visual em poucos cliques, sem depender de uma lista suspensa escondida.
- Painel de formatação contextual: as opções exibidas variam conforme o tipo de visual.
- Formatação de rótulos, tipografia, layout, rolagem horizontal e animação configuráveis.
- Seleção destacada com Ctrl, expansão/recolhimento da matriz e opções de ordenação e layout para tabelas e rankings.
- Interface redesenhada com hierarquia, espaçamento, estados de seleção e adaptação a espaços estreitos.
- Mantém o GUID do visual para permitir atualização da mesma identidade no Power BI.
- Mantém a arquitetura de renderização Canvas, seleção de dados, tooltips, paginação e testes que já existiam no projeto.

## Biblioteca incluída

A galeria contém tipos de visual conhecidos em BI:

- Colunas e barras horizontais
- Linhas e áreas
- Dispersão
- Indicador KPI
- Tabela e matriz
- Funil
- Cascata (Waterfall)
- Pareto
- Pizza e rosca
- Histograma
- Treemap
- Medidor (Gauge)
- Bullet com meta
- Mapa de pontos
- Mapa de calor
- Ranking
- Radar

A lista foi mantida baseada em famílias de visualização reconhecidas; não foram adicionados gráficos fictícios. O visual combinado (colunas + linha) não foi anunciado como disponível porque a implementação atual ainda não oferece séries independentes suficientes para fazê-lo corretamente.

## Campos do Power BI

| Campo do visual | Uso |
|---|---|
| Categoria | Rótulos/categorias |
| Subcategoria | Segundo nível para matriz |
| Valor | Medida principal |
| Eixo X | Medida X, especialmente dispersão |
| Eixo Y | Medida Y, especialmente dispersão |
| Latitude | Coordenada geográfica |
| Longitude | Coordenada geográfica |
| Meta | Meta para bullet/indicadores |

Arraste os campos para os respectivos buckets do visual no painel de dados do Power BI. A dica da galeria informa os campos essenciais para cada tipo.

## Formatação

O painel nativo de formatação do Power BI apresenta cartões expansíveis e opções contextuais, incluindo título/subtítulo, rótulos de dados (cor, posição, unidades, casas decimais e fundo), legenda, grade, cores, bordas, tipografia, espessura de linhas, marcadores, espaçamento/largura das barras e rolagem horizontal. As animações podem ser desativadas globalmente, executam efeitos próprios por tipo de gráfico e oferecem duração e loop configuráveis; tabelas, matrizes e rankings não animam operações de seleção ou expansão.

O pacote independente `bar-column` aceita Categoria, uma ou mais medidas em Valores e uma dimensão opcional em Série/legenda. Usa mapeamento categórico agrupado, seleção do Power BI, tooltips, animação de entrada, orientações vertical/horizontal, layout rolável, rótulos configuráveis e redução representativa por intervalo para caber no canvas. Quando reduz pontos para exibição, informa a quantidade e preserva o maior valor absoluto de cada intervalo; há um limite explícito de 100.000 linhas buscadas por instância.

Tabela, matriz e ranking oferecem altura de linha, largura da categoria, ordenação, cabeçalhos customizados, cores de cabeçalho/linhas/grupos, tipografia independente, linhas divisórias, exibição de subtotais e controle de subcategorias. Os textos longos são truncados com reticências em vez de comprimir a fonte. Na matriz, os grupos podem ser expandidos ou recolhidos pelo próprio rótulo ou pelo botão global. Gráficos com eixos têm títulos X/Y editáveis e controles para cor e tamanho dos rótulos; pizza/rosca têm modo de conteúdo dos rótulos e a rosca permite ajustar o furo.

As opções exibidas são contextuais e limitadas ao que o renderer Canvas implementa. O Power BI controla dimensões e aparência dos controles do próprio painel de formatação; esse visual não consegue redimensionar os controles nativos do host. O modelo atual aceita uma medida principal (além dos papéis próprios de dispersão/mapa), portanto não oferece edição independente por série, regras DAX de formatação condicional ou os visuais nativos fora do catálogo. Os valores dos eixos vêm dos campos/medidas associados; os controles de eixo alteram apresentação e título, não os dados do modelo.

As opções seguem o modelo visual/documentado pela Microsoft para [o painel de formatação](https://learn.microsoft.com/power-bi/visuals/power-bi-visualization-format-pane-overview), [eixos X e Y](https://learn.microsoft.com/power-bi/visuals/power-bi-visualization-customize-x-axis-and-y-axis), [títulos, fundos e legendas](https://learn.microsoft.com/power-bi/visuals/power-bi-visualization-customize-title-background-and-legend) e [formatação condicional](https://learn.microsoft.com/power-bi/visuals/power-bi-visualization-conditional-formatting). Recursos que dependem de várias séries, medidas auxiliares ou regras DAX ainda precisam de suporte explícito no mapeamento de dados e no renderer antes de serem oferecidos como controles.

O visual usa o ícone vetorial SVG definido em `assets/icon.svg`. Para personalização detalhada, use **Formatar visual**.

## Gerar o `.pbiviz` sem instalar ferramentas no computador

O repositório já inclui GitHub Actions:

1. Envie o conteúdo desta pasta para a raiz do repositório GitHub.
2. Faça `push` para `main` ou `master` (ou execute a ação manualmente em **Actions**).
3. Abra a execução **Build OmniVisual BI Studio**.
4. Ao final, baixe o artefato `OmniVisualBIStudio-pbiviz`. Ele contém o pacote legado
   e os pacotes especializados já implementados.
5. Extraia o artefato e importe os `.pbiviz` desejados no Power BI Desktop em
   **Inserir > Mais visuais > Importar um visual de um arquivo**.

## Download único de todos os pacotes

Após o GitHub Actions concluir todos os jobs, baixe o artefato **`OmniVisual-Todos-os-Visuais`**.
Esse artefato reúne o visual legado, as famílias e os 21 visuais individuais em uma única pasta
para download. O arquivo original continua disponível em nome próprio apenas como artefato
intermediário de cada job.
O job agrupador usa `always()` e roda mesmo quando algum pacote individual falhar. Dessa forma,
os `.pbiviz` que forem compilados continuam disponíveis em um único artefato; o usuário não
precisa mesclar os downloads manualmente.

O workflow instala as dependências, executa os testes e empacota o visual legado e cada workspace de visual especializado com `pbiviz package`.

## Desenvolvimento local (opcional)

Requer Node.js 20+.

```bash
npm install
npm test
npm run package
```

O pacote será gerado em `dist/`.

## Coordenadas e hierarquias

- O mapa WKT utiliza longitude/latitude WGS84 (EPSG:4326) e uma projeção equiretangular básica para o canvas.
- São aceitas geometrias POINT, MULTIPOINT, LINESTRING, MULTILINESTRING, POLYGON, MULTIPOLYGON e GEOMETRYCOLLECTION.
- Geometrias inválidas são ignoradas individualmente e informadas no visual; não interrompem a renderização.
- Região sem geometria WKT ou latitude/longitude não recebe correspondência geográfica automática por nome neste visual.

## Compatibilidade e observações

- O projeto usa Power BI Visuals API 5.11.0.
- O visual preserva seleção e realce cruzado quando há categoria associada.
- Tooltips usam os dados e identidades fornecidos pelo Power BI.
- Os temas são configurações de aparência, não modelos de relatório completos.
- A galeria não substitui os buckets de dados do Power BI: o usuário ainda precisa associar as colunas/medidas corretas.
- O `.pbiviz` original enviado continha apenas o manifesto e não incluía o bundle JavaScript/CSS compilado. Por isso, ele não era uma base instalável completa; a fonte do ZIP foi usada como projeto de reconstrução.

## Estrutura

- `src/visual.ts`: ciclo de vida, galeria, interação e integração com o host Power BI.
- `src/render/`: catálogo e renderizadores.
- `src/data/`: transformação e redução de dados.
- `src/settings.ts`: propriedades de formatação.
- `capabilities.json`: papéis e mapeamento dos campos.
- `.github/workflows/build.yml`: empacotamento automatizado.
- `docs/traceability.md`: rastreabilidade dos recursos originais.
- `docs/acceptance.md`: matriz individual de pacotes e validação.
- `docs/power-bi-validation.md`: roteiro de validação no Power BI Desktop.
- `visuals/individual/`: 21 pacotes independentes, um diretório por tipo de visual.
- `scripts/generate_individual_visuals.py`: geração reproduzível dos pacotes individuais.
- `scripts/validate-packages.mjs`: validação de manifests, capacidades, GUIDs e arquivos essenciais.
- `docs/formatting-inventory.md`: auditoria propriedade por propriedade das formatações originais e específicas.

## 21 tipos independentes

Cada tipo tem GUID, ícone SVG, capabilities, mapeamento de dados, settings e renderizador próprios em `visuals/individual/<tipo>`.
O resultado deve ser confirmado pelo GitHub Actions: a validação local não substitui `tsc`, `pbiviz package` ou execução no Power BI.
