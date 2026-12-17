# Inventário de formatação

## Propriedades originais preservadas

| Propriedade original | Grupo original | Tipo | Aplicação | Implementação | Renderização | Status |
|---|---|---|---|---|---|---|
| chartType | Visual | Dropdown | legado | Mantida no visual legado | Galeria legada | IMPLEMENTADO |
| debug | Visual | Toggle | legado | Mantida no visual legado | Diagnostico | IMPLEMENTADO |
| showToolbar | Exibição | Toggle | legado | Mantida no legado | Toolbar | IMPLEMENTADO |
| showFieldGuide | Exibição | Toggle | legado | Mantida no legado | Dica de campos | IMPLEMENTADO |
| showInfo | Exibição | Toggle | legado | Mantida no legado | Informacao auxiliar | IMPLEMENTADO |
| showTooltips | Exibição | Toggle | todos | Settings individuais | Host de tooltips | IMPLEMENTADO |
| showTitle | Exibição/Título | Toggle | todos | `src/settings.ts` individual | Titulo Canvas | IMPLEMENTADO |
| title | Exibição/Título | Texto | todos | `titleText` e `title` | Titulo Canvas | IMPLEMENTADO |
| showSubtitle | Exibição/Subtítulo | Toggle | todos | `subtitle` | Subtitulo Canvas | IMPLEMENTADO |
| subtitle | Exibição/Subtítulo | Texto | todos | `subtitle` | Subtitulo Canvas | IMPLEMENTADO |
| titleAlignment | Exibição/Título | Dropdown | todos | `titleAlignment` | Alinhamento Canvas | IMPLEMENTADO |
| titleSize | Exibição/Título | Numero | todos | `titleSize` | Tamanho da fonte | IMPLEMENTADO |
| titleColor | Exibição/Título | Cor | todos | `titleColor` | Cor do titulo | IMPLEMENTADO |
| titleBold | Exibição/Título | Toggle | todos | `titleBold` | Peso da fonte | IMPLEMENTADO |
| titleItalic | Exibição/Título | Toggle | todos | `titleItalic` | Estilo da fonte | IMPLEMENTADO |
| titleUnderline | Exibição/Título | Toggle | todos | `titleUnderline` | Sublinhado Canvas | IMPLEMENTADO |
| titleBackground | Exibição/Título | Toggle | todos | `titleBackground` | Fundo do titulo | IMPLEMENTADO |
| titleBackgroundColor | Exibição/Título | Cor | todos | `titleBackgroundColor` | Fundo do titulo | IMPLEMENTADO |
| subtitleSize | Exibição/Subtítulo | Numero | todos | `subtitleSize` | Tamanho do subtitulo | IMPLEMENTADO |
| showLegend | Exibição | Toggle | aplicaveis | `showLegend` | Cartao e render quando suportado | IMPLEMENTADO |
| showGrid | Exibição | Toggle | eixos | `showGrid` | Grade Canvas | IMPLEMENTADO |
| horizontalGrid | Exibição | Toggle | eixos | `horizontalGrid` | Grade horizontal | IMPLEMENTADO |
| verticalGrid | Exibição | Toggle | eixos | `verticalGrid` | Grade vertical | IMPLEMENTADO |
| showCategoryLabels | Exibição | Toggle | aplicaveis | `showCategoryLabels` | Rótulos de categoria | PENDENTE |
| showValueLabels | Exibição | Toggle | aplicaveis | `showValueLabels` | Rótulos de eixo | PENDENTE |
| showMarkers | Exibição | Toggle | linhas/dispersao | `showMarkers` e marcadores específicos | Marcadores Canvas | IMPLEMENTADO |
| tableGrid | Exibição | Toggle | tabela/matriz | settings de tabela legado e cartao individual | Grade tabular | PENDENTE |
| rowAlternation | Exibição | Toggle | tabela/matriz | tabela legado | Linhas alternadas | PENDENTE |
| showBorder | Exibição | Toggle | todos | `borderWidth`/`borderColor` | Borda Canvas | IMPLEMENTADO |
| gaugeMin | Exibição | Numero | medidor | minimo individual | Escala gauge | IMPLEMENTADO |
| gaugeMax | Exibição | Numero | medidor | maximum individual | Escala gauge | IMPLEMENTADO |
| xAxisTitle | Eixos X/Y | Texto | eixos | `xAxisTitle` | Titulo configuravel | PENDENTE |
| yAxisTitle | Eixos X/Y | Texto | eixos | `yAxisTitle` | Titulo configuravel | PENDENTE |
| labelColor | Eixos X/Y | Cor | eixos | `axisLabelColor` | Rotulos Canvas | IMPLEMENTADO |
| labelFontSize | Eixos X/Y | Numero | eixos | `axisLabelSize` | Rotulos Canvas | IMPLEMENTADO |
| categoryLabelRotation | Eixos X/Y | Dropdown | categorias | Pendente no nucleo individual | Nao aplicado | PENDENTE |
| titleFontSize | Eixos X/Y | Numero | eixos | `axisTitleSize` | Titulos Canvas | IMPLEMENTADO |
| labelBold | Eixos X/Y | Toggle | eixos | Nao separado ainda | Nao aplicado | PENDENTE |
| labelItalic | Eixos X/Y | Toggle | eixos | Nao separado ainda | Nao aplicado | PENDENTE |
| titleBold | Eixos X/Y | Toggle | eixos | titulo geral nao-confundido com eixo | Nao aplicado | PENDENTE |
| titleItalic | Eixos X/Y | Toggle | eixos | titulo geral nao-confundido com eixo | Nao aplicado | PENDENTE |
| enabled | Rótulos de dados | Toggle | aplicaveis | `dataLabelEnabled` | Desenho dos rótulos | IMPLEMENTADO |
| color | Rótulos de dados | Cor | aplicaveis | `dataLabelColor` | Cor dos rotulos | IMPLEMENTADO |
| position | Rótulos de dados | Dropdown | aplicaveis | `dataLabelPosition` | Posicao basica do valor | PENDENTE |
| displayUnits | Rótulos de dados | Dropdown | aplicaveis | `dataLabelUnits` | Formato numerico | IMPLEMENTADO |
| decimalPlaces | Rótulos de dados | Numero | aplicaveis | `dataLabelDecimals` | Casas decimais | IMPLEMENTADO |
| showBackground | Rótulos de dados | Toggle | aplicaveis | `dataLabelBackground` | Fundo dos rotulos | PENDENTE |
| background | Rótulos de dados | Cor | aplicaveis | `dataLabelBackgroundColor` | Fundo dos rotulos | PENDENTE |
| fontSize | Rótulos de dados | Numero | aplicaveis | `dataLabelSize` | Fonte dos rotulos | IMPLEMENTADO |
| bold | Rótulos de dados | Toggle | aplicaveis | `dataLabelBold` | Peso dos rotulos | IMPLEMENTADO |
| italic | Rótulos de dados | Toggle | aplicaveis | `dataLabelItalic` | Estilo dos rotulos | IMPLEMENTADO |
| pieLabelMode | Pizza/Rosca | Dropdown | pizza/rosca | Pendente por tipo | Conteudo dos rotulos | PENDENTE |
| pieHoleSize | Pizza/Rosca | Numero | rosca | `holeSize` | Furo da rosca | IMPLEMENTADO |
| legendPosition | Pizza/Rosca | Dropdown | pizza/rosca | Pendente | Posicao da legenda | PENDENTE |
| legendColor | Pizza/Rosca | Cor | pizza/rosca | Pendente | Cor da legenda | PENDENTE |
| legendFontSize | Pizza/Rosca | Numero | pizza/rosca | Pendente | Tamanho da legenda | PENDENTE |
| barWidth | Layout | Numero | colunas/barras | `barWidth` | Espacamento de barras | IMPLEMENTADO |
| barSpacing | Layout | Numero | colunas/barras | Pendente | Espacamento | PENDENTE |
| horizontalScroll | Layout | Toggle | colunas/barras | Pendente no individual | Scroll horizontal | PENDENTE |
| animationEnabled | Animação | Toggle | todos | `animate` | Frame de entrada | IMPLEMENTADO |
| animationLoop | Animação | Toggle | aplicaveis | Pendente | Loop continuo | PENDENTE |
| animationDuration | Animação | Numero | todos | `duration` | Duracao | IMPLEMENTADO |
| rowHeight | Tabela/Matriz | Numero | tabela/matriz | `rowHeight` individual | Altura real | PENDENTE |
| categoryWidth | Tabela/Matriz | Numero | tabela/matriz | Pendente | Largura da categoria | PENDENTE |
| sortBy | Tabela/Matriz/Ranking | Dropdown | aplicaveis | Ranking implementado parcialmente | Ordenacao | PENDENTE |
| sortOrder | Tabela/Matriz/Ranking | Dropdown | aplicaveis | Pendente | Ordem | PENDENTE |
| showHeader | Tabela/Matriz | Toggle | tabela/matriz | Pendente | Cabeçalho | PENDENTE |
| showValues | Tabela/Matriz | Toggle | tabela/matriz | Pendente | Valores | PENDENTE |
| showSubcategories | Matriz | Toggle | matriz | Pendente | Hierarquia | PENDENTE |
| showGroupTotals | Matriz | Toggle | matriz | Pendente | Totais | PENDENTE |
| showVerticalGrid | Tabela/Matriz | Toggle | tabela/matriz | Pendente | Grade vertical | PENDENTE |
| tableHeaders | Tabela/Matriz | Textos/Cores | tabela/matriz | Pendente | Cabeçalhos customizados | PENDENTE |
| tableColors | Tabela/Matriz | Cores | tabela/matriz | Pendente | Fundos e textos | PENDENTE |
| tableFonts | Tabela/Matriz | Números | tabela/matriz | Pendente | Tipografia independente | PENDENTE |
| showRank | Ranking | Toggle | ranking | Pendente | Posicao no ranking | PENDENTE |
| useThemeColors | Aparência | Toggle | todos | `useThemeColors` | Paleta nativa | IMPLEMENTADO |
| transparentBackground | Aparência | Toggle | todos | `transparentBackground` | Fundo Canvas | IMPLEMENTADO |
| fill | Aparência | Cor | todos | `foreground` | Cor principal | IMPLEMENTADO |
| gradient | Aparência | Toggle | aplicaveis | Pendente | Degrade | PENDENTE |
| gradientEnd | Aparência | Cor | aplicaveis | Pendente | Degrade | PENDENTE |
| background | Aparência | Cor | todos | `background` | Fundo | IMPLEMENTADO |
| textColor | Aparência | Cor | todos | Pendente em elementos | Texto generico | PENDENTE |
| borderColor | Aparência | Cor | todos | `borderColor` | Borda Canvas | IMPLEMENTADO |
| borderWidth | Aparência | Numero | todos | `borderWidth` | Borda Canvas | IMPLEMENTADO |
| cornerRadius | Aparência | Dropdown | barras | Pendente | Arredondamento | PENDENTE |
| lineWidth | Aparência/Linhas | Dropdown/Numero | linhas/areas/radar | `lineWidth` em linhas | Traçado | IMPLEMENTADO |
| lineStyle | Aparência/Linhas | Dropdown | linhas/areas/radar | Pendente | Solida/tracejada/pontilhada | PENDENTE |
| markerSize | Aparência | Dropdown/Numero | linhas/dispersao | Marcador fixo 3/5 px | Marcador | PENDENTE |
| fontFamily | Aparência | Dropdown | todos | `fontFamily` | Fonte Canvas | IMPLEMENTADO |
| fontSize | Aparência | Numero | todos | `fontSize` | Fonte generica | PENDENTE |

## Matriz minima por visual

| Visual | Configuracoes especificas implementadas | Pendencias relevantes |
|---|---|---|
| Colunas | largura, agrupamento, empilhamento, rotulos, grades, eixos, borda | 100%, cores por serie, ordem |
| Barras | largura horizontal, rotulos, grades, borda | empilhamento, alinhamento, scroll |
| Linhas | espessura, marcadores, grades, titulo, eixo, rótulos | curva, eixo independente, referencia |
| Áreas | preenchimento, transparência básica, rótulos | empilhamento, opacidade configuravel |
| Dispersão | X/Y independentes, bolha, quadrantes, rótulos | zoom/pan, brush, regressao |
| KPI | valor, meta, variacao, tendencia, unidades | condicao, moedas, alinhamento |
| Tabela | grade basica, altura, pesquisa basica | largura por coluna, exportacao, virtualizacao |
| Matriz | hierarquia basica, grade | expansao, subtotal, nivel e condicional |
| Funil | etapas, conversao visual, cores | abandono, ordenacao |
| Cascata | positivo, negativo, acumulado, conectores | totais e referencia |
| Pareto | barras, acumulado, linha 80 | eixo percentual independente |
| Pizza | setores, cores, rótulos | bordas, angulo, cores individuais |
| Rosca | furo, texto central | fatias, borda, angulo |
| Histograma | bins, frequencia relativa | media, mediana, densidade |
| Treemap | proporcional, hierarquia visual | drill-down, cor por medida |
| Medidor | minimo, maximo, arco, meta | zonas, ponteiro, angulo |
| Bullet | realizado, meta, orientacao basica | faixas qualitativas |
| Mapa de pontos | lat/long, escala basica | zoom/pan, clusters |
| Mapa de calor | intensidade Canvas | raio, gradiente avancado |
| Ranking | Top/Bottom N, ordenacao | posicao, periodo |
| Radar | escala radial, poligono, preenchimento | multiplas series independentes |
