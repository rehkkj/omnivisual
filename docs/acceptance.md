# Matriz de aceitação

Os 21 tipos abaixo possuem diretórios, manifestos, capabilities, ícones, renderizadores especializados e testes separados em `visuals/individual/<tipo>`.

| Tipo | GUID | Pacote | Mapeamento específico | Renderização | Estado |
|---|---|---|---|---|---|
| Colunas | OmniColumnC1a7e42bd | OmniColumnC1a7e42bd.pbiviz | Categoria + Valor | Barras verticais com escala | Não validado no Power BI |
| Barras | OmniBarB2d8f53ce | OmniBarB2d8f53ce.pbiviz | Categoria + Valor | Barras horizontais | Não validado no Power BI |
| Linhas | OmniLineL3e9a64df | OmniLineL3e9a64df.pbiviz | Categoria + Séries + Valor | Linha em Canvas | Não validado no Power BI |
| Áreas | OmniAreaA4f0b75ea | OmniAreaA4f0b75ea.pbiviz | Categoria + Séries + Valor | Preenchimento de área | Não validado no Power BI |
| Dispersão | OmniScatterS5a1c86fb | OmniScatterS5a1c86fb.pbiviz | Eixo X + Eixo Y + Categoria | Pontos X/Y independentes | Não validado no Power BI |
| KPI | OmniKpiK6b2d97gc | OmniKpiK6b2d97gc.pbiviz | Valor + Meta + Comparação | Indicador animado | Não validado no Power BI |
| Tabela | OmniTableT7c3e08hd | OmniTableT7c3e08hd.pbiviz | Linhas + Colunas + Valores | Grade tabular | Não validado no Power BI |
| Matriz | OmniMatrixM8d4f19ie | OmniMatrixM8d4f19ie.pbiviz | Linhas + Colunas + Valores | Matriz hierárquica básica | Não validado no Power BI |
| Funil | OmniFunnelF9e5a20jf | OmniFunnelF9e5a20jf.pbiviz | Categoria + Valor | Funil progressivo | Não validado no Power BI |
| Cascata | OmniWaterfallW0f6b31kg | OmniWaterfallW0f6b31kg.pbiviz | Categoria + Valor | Acumulado positivo/negativo | Não validado no Power BI |
| Pareto | OmniParetoP1a7c42lh | OmniParetoP1a7c42lh.pbiviz | Categoria + Valor | Barras ordenadas + acumulado | Não validado no Power BI |
| Pizza | OmniPieP2b8d53mi | OmniPieP2b8d53mi.pbiviz | Categoria + Valor | Setores proporcionais | Não validado no Power BI |
| Rosca | OmniDonutD3c9e64nj | OmniDonutD3c9e64nj.pbiviz | Categoria + Valor | Setores com furo central | Não validado no Power BI |
| Histograma | OmniHistogramH4d0f75ok | OmniHistogramH4d0f75ok.pbiviz | Variável numérica | Cálculo automático de bins | Não validado no Power BI |
| Treemap | OmniTreemapT5e1a86pl | OmniTreemapT5e1a86pl.pbiviz | Categoria + Valor | Retângulos proporcionais | Não validado no Power BI |
| Medidor | OmniGaugeG6f2b97qm | OmniGaugeG6f2b97qm.pbiviz | Valor + Meta | Arco gauge | Não validado no Power BI |
| Bullet | OmniBulletB7a3c08rn | OmniBulletB7a3c08rn.pbiviz | Categoria + Realizado + Meta | Barra comparativa | Não validado no Power BI |
| Mapa de pontos | OmniMapPointsM8b4d19so | OmniMapPointsM8b4d19so.pbiviz | Latitude + Longitude + Valor | Coordenadas Canvas locais | Não validado no Power BI |
| Mapa de calor | OmniHeatmapH9c5e20tp | OmniHeatmapH9c5e20tp.pbiviz | Latitude + Longitude + Peso | Intensidade local por pontos | Não validado no Power BI |
| Ranking | OmniRankingR0d6f31uq | OmniRankingR0d6f31uq.pbiviz | Categoria + Valor | Top N ordenado | Não validado no Power BI |
| Radar | OmniRadarR1e7a42vr | OmniRadarR1e7a42vr.pbiviz | Categoria + Séries + Valor | Polígono radial | Não validado no Power BI |

| Nome | Família | GUID | Pacote | Dados | Recursos principais | Validação |
|---|---|---|---|---|---|---|
| OmniVisual BI Studio legado | legado | OmniVisualBIStudio0a9f3c7d | OmniVisualBIStudio0a9f3c7d.pbiviz | categoria, subcategoria, medidas auxiliares | 21 tipos no seletor legado | não validado no Power BI real |
| Colunas e barras | bar-column | OmniBarColumn7c4e1a92f5 | OmniBarColumn7c4e1a92f5.pbiviz | categoria, série, valor, realce | vertical/horizontal, múltiplas séries, rolagem, rótulos, tooltips | diagnóstico automático; não validado no Power BI real |
| Linhas e áreas | line-area | OmniLineArea41bd8e67 | OmniLineArea41bd8e67.pbiviz | categoria, valor, série | linha/área Canvas, animação, seleção | não validado no Power BI real |
| Pizza e rosca | pie-donut | OmniPieDonut63af2c91 | OmniPieDonut63af2c91.pbiviz | categoria, valor | setores, percentual/total, legenda, seleção | não validado no Power BI real |
| Mapas | maps | OmniMaps92d7b4a65 | OmniMaps92d7b4a65.pbiviz | latitude, longitude, valor | pontos, escala por tamanho, grade local | sem tiles externos; não validado no Power BI real |
| Tabela e matriz | table-matrix | OmniTableMatrix85c3f9a2 | OmniTableMatrix85c3f9a2.pbiviz | categoria, subcategoria, valor | tabela/matriz/ranking básico, rolagem | não validado no Power BI real |
| Dispersão | scatter | OmniScatter75e6c1d48 | OmniScatter75e6c1d48.pbiviz | categoria, X, Y | escala X/Y, seleção, animação | não validado no Power BI real |
| KPI e medidores | kpi-gauge | OmniKpiGauge28b5d7a31 | OmniKpiGauge28b5d7a31.pbiviz | valor, meta | KPI, gauge/bullet básico | não validado no Power BI real |
| Funil e cascata | funnel-waterfall | OmniFunnelWaterfall3a7d | OmniFunnelWaterfall3a7d.pbiviz | categoria, valor | funil/cascata básico | não validado no Power BI real |
| Pareto e histograma | statistical | OmniStatistical61c8e5b74 | OmniStatistical61c8e5b74.pbiviz | categoria, valor | barras acumuladas/bins básicos | não validado no Power BI real |
| Treemap, radar e calor | treemap-radar-heatmap | OmniTreemapRadar39f6c2 | OmniTreemapRadar39f6c2.pbiviz | categoria, valor | treemap/radar/calor básico por família | não validado no Power BI real |
