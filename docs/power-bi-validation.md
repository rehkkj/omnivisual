# Validação no Power BI Desktop

1. Baixe o artefato `OmniVisualBIStudio-pbiviz` do GitHub Actions.
2. Extraia todos os arquivos `.pbiviz`.
3. Em Power BI Desktop: **Inserir > Mais visuais > Importar um visual de um arquivo**.
4. Use uma folha separada para cada `.pbiviz`.
5. Mapeie a Categoria e o Valor conforme os rótulos do campo.
6. Teste seleção simples, Ctrl/Shift quando suportado pelo host, limpeza e realce cruzado.
7. Teste Desktop em pelo menos 320 x 180, 800 x 600 e tela ampla.
8. Teste dados vazios, negativos, nulos, datas, muitos pontos e largura alta.

Os pacotes foram preparados para API 5.11.0. A validação no host Power BI não é automátizada por GitHub Actions.
