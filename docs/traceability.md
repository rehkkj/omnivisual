# Matriz de rastreabilidade

| Recurso original | Estado atual | Implementação nova | Validação |
|---|---|---|---|
| Seletor integrado entre 21 tipos | Preservado no pacote legado | Mantido apenas no `OmniVisualBIStudio0a9f3c7d`; novos pacotes não usam seletor | Manifesto e arquivos independentes |
| Barras e colunas | Melhorado | `visuals/bar-column` com orientação, séries, rótulos, rolagem, seleção e tooltips | Teste de domínio e amostragem; `npm test` no CI |
| Linhas e áreas | Reconstruído no pacote independente | `visuals/line-area` | Teste pt-BR e CI de pacote |
| Pizza e rosca | Reconstruído no pacote independente | `visuals/pie-donut` | Teste pt-BR e CI de pacote |
| Mapas de pontos | Reconstruído localmente com latitude/longitude | `visuals/maps`; sem serviços externos | Teste de dados inválidos e CI |
| Tabela, matriz e ranking | Agrupados em pacote independente | `visuals/table-matrix` | CI de pacote; hierarquia avançada limitada ao contratual recebido |
| Dispersão | Reconstruído no pacote independente | `visuals/scatter` com Eixo X/Y | CI de pacote |
| KPI, medidor e bullet | Agrupados em pacote independente | `visuals/kpi-gauge` | CI de pacote |
| Funil e cascata | Agrupados em pacote independente | `visuals/funnel-waterfall` | CI de pacote |
| Pareto e histograma | Agrupados em pacote independente | `visuals/statistical` | CI de pacote |
| Treemap, radar e mapa de calor | Agrupados em pacote independente | `visuals/treemap-radar-heatmap` | CI de pacote |
| Realce cruzado | Preservado onde há categoria | `supportsHighlight` e `SelectionManager` nos pacotes | Não validado no Power BI por este ambiente |
| Tooltips | Implementado em barras e pacotes independentes por Canvas | Host tooltip service | Não validado no Power BI real |
| Internacionalização pt-BR | Melhorado | `Intl.NumberFormat("pt-BR")`, textos do painel em português | Testes unitários |
| Acessibilidade | Melhorada | Canvas com foco, role e aria-label, navegação por teclado | Revisão manual/CI |
| Segurança | Melhorada | Sem rede externa, credenciais, rastreamento ou `eval` | Auditoria estática e `npm audit` no CI |

## Limites honestos

- Formatação condicional baseada em DAX/medidas auxiliares não é apresentada como concluída sem suporte implementado no modelo.
- APIs de mapa externas não são incluídas. Coordenadas reais são utilizadas em Canvas sem tiles pagos ou rede.
- Validação visual dentro de um relatório do Power BI exige ambiente Desktop/Service e não pode ser substituída por testes do repositório.
