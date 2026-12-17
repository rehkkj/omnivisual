import powerbi from "powerbi-visuals-api";
import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";

class ChartCard extends formattingSettings.SimpleCard {
  name = "chart";
  displayName = "Barras horizontais";
  title = new formattingSettings.TextInput({ name: "title", displayName: "Titulo", value: "", placeholder: "Titulo opcional" });
  showLabels = new formattingSettings.ToggleSwitch({ name: "showLabels", displayName: "Rotulos", value: true });
  foreground = new formattingSettings.ColorPicker({ name: "foreground", displayName: "Cor principal", value: { value: "#075a8f" } });
  background = new formattingSettings.ColorPicker({ name: "background", displayName: "Fundo", value: { value: "#ffffff" } });
  animate = new formattingSettings.ToggleSwitch({ name: "animate", displayName: "Animar entrada", value: true });
  duration = new formattingSettings.NumUpDown({ name: "duration", displayName: "Duracao (ms)", value: 700, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 100 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 5000 } } });
  showTitle = new formattingSettings.ToggleSwitch({ name: "showTitle", displayName: "Mostrar titulo", value: true });
  titleText = new formattingSettings.TextInput({ name: "titleText", displayName: "Texto do titulo", value: "", placeholder: "Titulo automatico" });
  subtitle = new formattingSettings.TextInput({ name: "subtitle", displayName: "Subtitulo", value: "", placeholder: "Subtitulo opcional" });
  titleAlignment = new formattingSettings.ItemDropdown({ name: "titleAlignment", displayName: "Alinhamento do titulo", items: [{ displayName: "Esquerda", value: "left" }, { displayName: "Centro", value: "center" }, { displayName: "Direita", value: "right" }], value: { displayName: "Esquerda", value: "left" } });
  titleSize = new formattingSettings.NumUpDown({ name: "titleSize", displayName: "Tamanho do titulo", value: 15, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 8 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 40 } } });
  titleColor = new formattingSettings.ColorPicker({ name: "titleColor", displayName: "Cor do titulo", value: { value: "#17365d" } });
  titleBold = new formattingSettings.ToggleSwitch({ name: "titleBold", displayName: "Titulo em negrito", value: true });
  titleItalic = new formattingSettings.ToggleSwitch({ name: "titleItalic", displayName: "Titulo em italico", value: false });
  titleUnderline = new formattingSettings.ToggleSwitch({ name: "titleUnderline", displayName: "Titulo sublinhado", value: false });
  titleBackground = new formattingSettings.ToggleSwitch({ name: "titleBackground", displayName: "Fundo do titulo", value: false });
  titleBackgroundColor = new formattingSettings.ColorPicker({ name: "titleBackgroundColor", displayName: "Cor do fundo do titulo", value: { value: "#e8eef5" } });
  subtitleSize = new formattingSettings.NumUpDown({ name: "subtitleSize", displayName: "Tamanho do subtitulo", value: 11, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 8 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 28 } } });
  showLegend = new formattingSettings.ToggleSwitch({ name: "showLegend", displayName: "Mostrar legenda", value: true });
  showGrid = new formattingSettings.ToggleSwitch({ name: "showGrid", displayName: "Mostrar linhas de grade", value: true });
  horizontalGrid = new formattingSettings.ToggleSwitch({ name: "horizontalGrid", displayName: "Linhas de grade horizontais", value: true });
  verticalGrid = new formattingSettings.ToggleSwitch({ name: "verticalGrid", displayName: "Linhas de grade verticais", value: true });
  showCategoryLabels = new formattingSettings.ToggleSwitch({ name: "showCategoryLabels", displayName: "Rotulos das categorias", value: true });
  showValueLabels = new formattingSettings.ToggleSwitch({ name: "showValueLabels", displayName: "Rotulos dos eixos", value: true });
  showMarkers = new formattingSettings.ToggleSwitch({ name: "showMarkers", displayName: "Mostrar marcadores", value: true });
  xAxisTitle = new formattingSettings.TextInput({ name: "xAxisTitle", displayName: "Titulo do eixo X", value: "", placeholder: "Eixo X" });
  yAxisTitle = new formattingSettings.TextInput({ name: "yAxisTitle", displayName: "Titulo do eixo Y", value: "", placeholder: "Eixo Y" });
  axisLabelColor = new formattingSettings.ColorPicker({ name: "axisLabelColor", displayName: "Cor dos rotulos dos eixos", value: { value: "#526579" } });
  axisLabelSize = new formattingSettings.NumUpDown({ name: "axisLabelSize", displayName: "Tamanho dos rotulos dos eixos", value: 11, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 8 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 24 } } });
  axisTitleSize = new formattingSettings.NumUpDown({ name: "axisTitleSize", displayName: "Tamanho dos titulos dos eixos", value: 12, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 8 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 24 } } });
  dataLabelEnabled = new formattingSettings.ToggleSwitch({ name: "dataLabelEnabled", displayName: "Mostrar rotulos de dados", value: false });
  dataLabelColor = new formattingSettings.ColorPicker({ name: "dataLabelColor", displayName: "Cor dos rotulos", value: { value: "#26384a" } });
  dataLabelPosition = new formattingSettings.ItemDropdown({ name: "dataLabelPosition", displayName: "Posicao dos rotulos", items: [{ displayName: "Externo", value: "outsideEnd" }, { displayName: "Interno", value: "insideEnd" }, { displayName: "Centro", value: "center" }], value: { displayName: "Externo", value: "outsideEnd" } });
  dataLabelUnits = new formattingSettings.ItemDropdown({ name: "dataLabelUnits", displayName: "Unidades de exibicao", items: [{ displayName: "Automatico", value: "auto" }, { displayName: "Nenhum", value: "none" }, { displayName: "Milhares", value: "thousands" }, { displayName: "Milhoes", value: "millions" }, { displayName: "Bilhoes", value: "billions" }], value: { displayName: "Automatico", value: "auto" } });
  dataLabelDecimals = new formattingSettings.NumUpDown({ name: "dataLabelDecimals", displayName: "Casas decimais", value: 2, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 0 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 10 } } });
  dataLabelBackground = new formattingSettings.ToggleSwitch({ name: "dataLabelBackground", displayName: "Fundo dos rotulos", value: false });
  dataLabelBackgroundColor = new formattingSettings.ColorPicker({ name: "dataLabelBackgroundColor", displayName: "Cor do fundo dos rotulos", value: { value: "#ffffff" } });
  dataLabelSize = new formattingSettings.NumUpDown({ name: "dataLabelSize", displayName: "Tamanho dos rotulos", value: 11, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 8 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 32 } } });
  dataLabelBold = new formattingSettings.ToggleSwitch({ name: "dataLabelBold", displayName: "Rotulos em negrito", value: false });
  dataLabelItalic = new formattingSettings.ToggleSwitch({ name: "dataLabelItalic", displayName: "Rotulos em italico", value: false });
  borderWidth = new formattingSettings.NumUpDown({ name: "borderWidth", displayName: "Espessura da borda", value: 0, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 0 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 8 } } });
  borderColor = new formattingSettings.ColorPicker({ name: "borderColor", displayName: "Cor da borda", value: { value: "#cbd5e1" } });
  fontFamily = new formattingSettings.ItemDropdown({ name: "fontFamily", displayName: "Familia da fonte", items: [{ displayName: "Segoe UI", value: "Segoe UI" }, { displayName: "DIN", value: "DIN" }, { displayName: "Aptos", value: "Aptos" }, { displayName: "Arial", value: "Arial" }, { displayName: "Calibri", value: "Calibri" }, { displayName: "Verdana", value: "Verdana" }, { displayName: "Times New Roman", value: "Times New Roman" }], value: { displayName: "Segoe UI", value: "Segoe UI" } });
  fontSize = new formattingSettings.NumUpDown({ name: "fontSize", displayName: "Tamanho da fonte", value: 12, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 8 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 32 } } });
  transparentBackground = new formattingSettings.ToggleSwitch({ name: "transparentBackground", displayName: "Fundo transparente", value: false });
  useThemeColors = new formattingSettings.ToggleSwitch({ name: "useThemeColors", displayName: "Usar cores do tema", value: true });
  quadrants = new formattingSettings.ToggleSwitch({ name: "quadrants", displayName: "Mostrar quadrantes", value: false });
  bubbleSize = new formattingSettings.NumUpDown({ name: "bubbleSize", displayName: "Tamanho das bolhas", value: 5, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 2 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 20 } } });
  showTrend = new formattingSettings.ToggleSwitch({ name: "showTrend", displayName: "Mostrar tendencia", value: true });
  showVariance = new formattingSettings.ToggleSwitch({ name: "showVariance", displayName: "Mostrar variacao", value: true });
  reference80 = new formattingSettings.ToggleSwitch({ name: "reference80", displayName: "Linha de referencia de 80%", value: true });
  holeSize = new formattingSettings.NumUpDown({ name: "holeSize", displayName: "Tamanho do furo", value: 58, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 0 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 80 } } });
  explode = new formattingSettings.NumUpDown({ name: "explode", displayName: "Separacao das fatias", value: 0, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 0 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 20 } } });
  binCount = new formattingSettings.NumUpDown({ name: "binCount", displayName: "Quantidade de intervalos", value: 10, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 1 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 100 } } });
  relativeFrequency = new formattingSettings.ToggleSwitch({ name: "relativeFrequency", displayName: "Frequencia relativa", value: false });
  minimum = new formattingSettings.NumUpDown({ name: "minimum", displayName: "Minimo", value: 0, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: -100000000 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 100000000 } } });
  maximum = new formattingSettings.NumUpDown({ name: "maximum", displayName: "Maximo", value: 100, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: -100000000 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 100000000 } } });
  bottomN = new formattingSettings.ToggleSwitch({ name: "bottomN", displayName: "Bottom N", value: false });
  topN = new formattingSettings.NumUpDown({ name: "topN", displayName: "Top N", value: 10, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 1 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 100 } } });
  radarFill = new formattingSettings.ToggleSwitch({ name: "radarFill", displayName: "Preenchimento radial", value: true });
  lineWidth = new formattingSettings.NumUpDown({ name: "lineWidth", displayName: "Espessura da linha", value: 2, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 1 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 8 } } });
  markers = new formattingSettings.ToggleSwitch({ name: "markers", displayName: "Marcadores", value: true });
  curve = new formattingSettings.ToggleSwitch({ name: "curve", displayName: "Curva suave", value: false });

  grouped = new formattingSettings.ToggleSwitch({ name: "grouped", displayName: "Agrupar series", value: true });
  stacked = new formattingSettings.ToggleSwitch({ name: "stacked", displayName: "Empilhar series", value: false });
  percentStack = new formattingSettings.ToggleSwitch({ name: "percentStack", displayName: "Empilhamento 100%", value: false });
  barWidth = new formattingSettings.NumUpDown({ name: "barWidth", displayName: "Largura", value: 76, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 20 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 100 } } });

  slices = [this.showTitle, this.titleText, this.subtitle, this.titleAlignment, this.titleSize, this.titleColor, this.titleBold, this.titleItalic, this.titleUnderline, this.titleBackground, this.titleBackgroundColor, this.subtitleSize, this.showLegend, this.showGrid, this.horizontalGrid, this.verticalGrid, this.showCategoryLabels, this.showValueLabels, this.showMarkers, this.xAxisTitle, this.yAxisTitle, this.axisLabelColor, this.axisLabelSize, this.axisTitleSize, this.dataLabelEnabled, this.dataLabelColor, this.dataLabelPosition, this.dataLabelUnits, this.dataLabelDecimals, this.dataLabelBackground, this.dataLabelBackgroundColor, this.dataLabelSize, this.dataLabelBold, this.dataLabelItalic, this.borderWidth, this.borderColor, this.fontFamily, this.fontSize, this.transparentBackground, this.useThemeColors, this.animate, this.duration, this.grouped, this.stacked, this.percentStack, this.barWidth];
}

export class VisualSettings extends formattingSettings.Model {
  chart = new ChartCard();
  cards = [this.chart];
}
