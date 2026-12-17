import powerbi from "powerbi-visuals-api";
import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";
import { VISUAL_OPTIONS } from "./render/VisualCatalog";

const visualItems = VISUAL_OPTIONS.map((option) => ({
  displayName: option.label,
  value: option.key,
}));
const titleAlignmentItems = [
  { displayName: "Esquerda", value: "left" },
  { displayName: "Centro", value: "center" },
  { displayName: "Direita", value: "right" },
];
const radiusItems = [0, 4, 8].map((value) => ({
  displayName: value === 0 ? "Reto" : `${value}px`,
  value,
}));
const lineWidthItems = [1, 2, 3, 4].map((value) => ({
  displayName: `${value}px`,
  value,
}));
const lineStyleItems = [
  { displayName: "Sólida", value: "solid" },
  { displayName: "Tracejada", value: "dashed" },
  { displayName: "Pontilhada", value: "dotted" },
];
const markerSizeItems = [3, 5, 7, 9].map((value) => ({
  displayName: `${value}px`,
  value,
}));
const labelPositionItems = [
  { displayName: "Extremidade externa", value: "outsideEnd" },
  { displayName: "Extremidade interna", value: "insideEnd" },
  { displayName: "Centro", value: "center" },
];
const displayUnitItems = [
  { displayName: "Automático", value: "auto" },
  { displayName: "Nenhum", value: "none" },
  { displayName: "Milhares", value: "thousands" },
  { displayName: "Milhões", value: "millions" },
  { displayName: "Bilhões", value: "billions" },
  { displayName: "Trilhões", value: "trillions" },
];
const axisRotationItems = [
  { displayName: "Automático", value: "auto" },
  { displayName: "Sem rotação", value: "0" },
  { displayName: "45°", value: "45" },
  { displayName: "90°", value: "90" },
];
const fontItems = [
  "Segoe UI", "Segoe UI Light", "Segoe UI Semibold", "Segoe UI Symbol",
  "DIN", "DIN Next LT Pro", "Aptos", "Aptos Display", "Arial", "Arial Black", "Arial Narrow", "Bahnschrift",
  "Calibri", "Cambria", "Candara", "Comic Sans MS", "Consolas", "Constantia",
  "Corbel", "Courier New", "Ebrima", "Franklin Gothic Medium", "Gabriola",
  "Gadugi", "Georgia", "Impact", "Javanese Text", "Leelawadee UI",
  "Lucida Console", "Lucida Sans Unicode", "Malgun Gothic", "Microsoft Himalaya",
  "Microsoft JhengHei", "Microsoft New Tai Lue", "Microsoft PhagsPa",
  "Microsoft Tai Le", "Microsoft YaHei", "Microsoft Yi Baiti", "MingLiU-ExtB",
  "Mongolian Baiti", "MS Gothic", "MV Boli", "Myanmar Text", "Nirmala UI",
  "Palatino Linotype", "Segoe MDL2 Assets", "Segoe Print", "Segoe Script",
  "Segoe UI Emoji", "Segoe UI Historic", "SimSun", "Sitka", "Sylfaen", "Symbol",
  "Tahoma", "Times New Roman", "Trebuchet MS", "Verdana", "Webdings", "Wingdings",
].map((font) => ({ displayName: font, value: font }));
const tableSortByItems = [
  { displayName: "Automático", value: "auto" },
  { displayName: "Categoria", value: "category" },
  { displayName: "Valor", value: "value" },
];
const tableSortOrderItems = [
  { displayName: "Automático", value: "auto" },
  { displayName: "Crescente", value: "ascending" },
  { displayName: "Decrescente", value: "descending" },
];
const legendPositionItems = [
  { displayName: "Superior", value: "top" },
  { displayName: "Inferior", value: "bottom" },
  { displayName: "Esquerda", value: "left" },
  { displayName: "Direita", value: "right" },
];
const markerShapeItems = [
  { displayName: "Círculo", value: "circle" },
  { displayName: "Quadrado", value: "square" },
  { displayName: "Losango", value: "diamond" },
  { displayName: "Triângulo", value: "triangle" },
  { displayName: "Cruz", value: "cross" },
];
const easingItems = [
  { displayName: "Suave", value: "easeOut" },
  { displayName: "Linear", value: "linear" },
  { displayName: "Entrada", value: "easeIn" },
];
const temporalItems = [
  { displayName: "Nenhuma", value: "none" },
  { displayName: "Período anterior", value: "previous" },
  { displayName: "Dia anterior", value: "day" },
  { displayName: "Semana anterior", value: "week" },
  { displayName: "Mês anterior", value: "month" },
  { displayName: "Trimestre anterior", value: "quarter" },
  { displayName: "Ano anterior", value: "year" },
  { displayName: "Mesmo período do ano anterior", value: "yearAgo" },
];

class GeneralCard extends formattingSettings.SimpleCard {
  name = "general";
  displayName = "Visual";
  chartType = new formattingSettings.ItemDropdown({
    name: "chartType",
    displayName: "Tipo de visual",
    items: visualItems,
    value: visualItems[0],
  });
  debug = new formattingSettings.ToggleSwitch({
    name: "debug",
    displayName: "Modo debug",
    value: false,
  });
  slices = [this.chartType, this.debug];
}

class DisplayCard extends formattingSettings.SimpleCard {
  name = "display";
  displayName = "Exibição";
  showToolbar = new formattingSettings.ToggleSwitch({
    name: "showToolbar",
    displayName: "Mostrar seletor de visual",
    value: true,
  });
  showFieldGuide = new formattingSettings.ToggleSwitch({
    name: "showFieldGuide",
    displayName: "Mostrar dicas de campos",
    value: true,
  });
  showInfo = new formattingSettings.ToggleSwitch({
    name: "showInfo",
    displayName: "Mostrar informações auxiliares",
    value: true,
  });
  showTooltips = new formattingSettings.ToggleSwitch({
    name: "showTooltips",
    displayName: "Mostrar dicas de ferramenta",
    value: true,
  });
  showTitle = new formattingSettings.ToggleSwitch({
    name: "showTitle",
    displayName: "Mostrar título",
    value: true,
  });
  title = new formattingSettings.TextInput({
    name: "title",
    displayName: "Título",
    value: "",
    placeholder: "Título do visual",
  });
  showSubtitle = new formattingSettings.ToggleSwitch({
    name: "showSubtitle",
    displayName: "Mostrar subtítulo",
    value: true,
  });
  subtitle = new formattingSettings.TextInput({
    name: "subtitle",
    displayName: "Subtítulo",
    value: "",
    placeholder: "Subtítulo opcional",
  });
  titleAlignment = new formattingSettings.ItemDropdown({
    name: "titleAlignment",
    displayName: "Alinhamento do título",
    items: titleAlignmentItems,
    value: titleAlignmentItems[0],
  });
  titleSize = new formattingSettings.NumUpDown({
    name: "titleSize",
    displayName: "Tamanho do título (px)",
    value: 18,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 10 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 40 },
    },
  });
  titleColor = new formattingSettings.ColorPicker({
    name: "titleColor",
    displayName: "Cor do título",
    value: { value: "#000000" },
  });
  titleBold = new formattingSettings.ToggleSwitch({
    name: "titleBold",
    displayName: "Negrito no título",
    value: true,
  });
  titleItalic = new formattingSettings.ToggleSwitch({
    name: "titleItalic",
    displayName: "Itálico no título",
    value: false,
  });
  titleUnderline = new formattingSettings.ToggleSwitch({
    name: "titleUnderline",
    displayName: "Sublinhado no título",
    value: false,
  });
  titleBackground = new formattingSettings.ToggleSwitch({
    name: "titleBackground",
    displayName: "Fundo do título",
    value: false,
  });
  titleBackgroundColor = new formattingSettings.ColorPicker({
    name: "titleBackgroundColor",
    displayName: "Cor do fundo do título",
    value: { value: "#e8eef5" },
  });
  subtitleSize = new formattingSettings.NumUpDown({
    name: "subtitleSize",
    displayName: "Tamanho do subtítulo (px)",
    value: 12,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 8 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 28 },
    },
  });
  dataLabels = new formattingSettings.ToggleSwitch({
    name: "dataLabels",
    displayName: "Mostrar rótulos de dados",
    value: false,
  });
  showLegend = new formattingSettings.ToggleSwitch({
    name: "showLegend",
    displayName: "Mostrar legenda",
    value: true,
  });
  showGrid = new formattingSettings.ToggleSwitch({
    name: "showGrid",
    displayName: "Mostrar linhas de grade",
    value: true,
  });
  horizontalGrid = new formattingSettings.ToggleSwitch({
    name: "horizontalGrid",
    displayName: "Linhas horizontais",
    value: true,
  });
  verticalGrid = new formattingSettings.ToggleSwitch({
    name: "verticalGrid",
    displayName: "Linhas verticais",
    value: true,
  });
  showCategoryLabels = new formattingSettings.ToggleSwitch({
    name: "showCategoryLabels",
    displayName: "Rótulos das categorias",
    value: true,
  });
  showValueLabels = new formattingSettings.ToggleSwitch({
    name: "showValueLabels",
    displayName: "Rótulos dos eixos",
    value: true,
  });
  showMarkers = new formattingSettings.ToggleSwitch({
    name: "showMarkers",
    displayName: "Mostrar marcadores (linha/dispersão)",
    value: true,
  });
  tableGrid = new formattingSettings.ToggleSwitch({
    name: "tableGrid",
    displayName: "Linhas da tabela",
    value: true,
  });
  rowAlternation = new formattingSettings.ToggleSwitch({
    name: "rowAlternation",
    displayName: "Alternar fundo das linhas",
    value: true,
  });
  showBorder = new formattingSettings.ToggleSwitch({
    name: "showBorder",
    displayName: "Borda",
    value: false,
  });
  gaugeMin = new formattingSettings.NumUpDown({
    name: "gaugeMin",
    displayName: "Mínimo do medidor",
    value: 0,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: -1000000000 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 1000000000 },
    },
  });
  gaugeMax = new formattingSettings.NumUpDown({
    name: "gaugeMax",
    displayName: "Máximo do medidor",
    value: 100,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: -1000000000 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 1000000000 },
    },
  });
  slices = [
    this.showToolbar,
    this.showFieldGuide,
    this.showInfo,
    this.showTooltips,
    this.showTitle,
    this.title,
    this.showSubtitle,
    this.subtitle,
    this.titleAlignment,
    this.titleSize,
    this.titleColor,
    this.titleBold,
    this.titleItalic,
    this.titleUnderline,
    this.titleBackground,
    this.titleBackgroundColor,
    this.subtitleSize,
    this.showLegend,
    this.showGrid,
    this.horizontalGrid,
    this.verticalGrid,
    this.showCategoryLabels,
    this.showValueLabels,
    this.showMarkers,
    this.tableGrid,
    this.rowAlternation,
    this.showBorder,
    this.gaugeMin,
    this.gaugeMax,
  ];
}

class AxisCard extends formattingSettings.SimpleCard {
  name = "axes";
  displayName = "Eixos X e Y";
  showXAxis = new formattingSettings.ToggleSwitch({
    name: "showXAxis",
    displayName: "Mostrar eixo X",
    value: true,
  });
  showXAxisValues = new formattingSettings.ToggleSwitch({
    name: "showXAxisValues",
    displayName: "Mostrar valores do eixo X",
    value: true,
  });
  showXAxisTitle = new formattingSettings.ToggleSwitch({
    name: "showXAxisTitle",
    displayName: "Mostrar título do eixo X",
    value: true,
  });
  xAxisTitle = new formattingSettings.TextInput({
    name: "xAxisTitle",
    displayName: "Título do eixo X",
    value: "",
    placeholder: "Automático",
  });
  yAxisTitle = new formattingSettings.TextInput({
    name: "yAxisTitle",
    displayName: "Título do eixo Y",
    value: "",
    placeholder: "Automático",
  });
  showYAxis = new formattingSettings.ToggleSwitch({
    name: "showYAxis",
    displayName: "Mostrar eixo Y",
    value: true,
  });
  showYAxisValues = new formattingSettings.ToggleSwitch({
    name: "showYAxisValues",
    displayName: "Mostrar valores do eixo Y",
    value: true,
  });
  showYAxisTitle = new formattingSettings.ToggleSwitch({
    name: "showYAxisTitle",
    displayName: "Mostrar título do eixo Y",
    value: true,
  });
  labelColor = new formattingSettings.ColorPicker({
    name: "labelColor",
    displayName: "Cor dos rótulos dos eixos",
    value: { value: "#000000" },
  });
  labelFontSize = new formattingSettings.NumUpDown({
    name: "labelFontSize",
    displayName: "Tamanho dos rótulos dos eixos (px)",
    value: 12,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 9 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 24 },
    },
  });
  categoryLabelRotation = new formattingSettings.ItemDropdown({
    name: "categoryLabelRotation",
    displayName: "Rotação dos rótulos de categoria",
    items: axisRotationItems,
    value: axisRotationItems[0],
  });
  titleFontSize = new formattingSettings.NumUpDown({
    name: "titleFontSize",
    displayName: "Tamanho dos títulos dos eixos (px)",
    value: 12,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 9 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 24 },
    },
  });
  labelBold = new formattingSettings.ToggleSwitch({
    name: "labelBold",
    displayName: "Negrito nos rótulos",
    value: false,
  });
  labelItalic = new formattingSettings.ToggleSwitch({
    name: "labelItalic",
    displayName: "Itálico nos rótulos",
    value: false,
  });
  titleBold = new formattingSettings.ToggleSwitch({
    name: "titleBold",
    displayName: "Negrito nos títulos dos eixos",
    value: true,
  });
  titleItalic = new formattingSettings.ToggleSwitch({
    name: "titleItalic",
    displayName: "Itálico nos títulos dos eixos",
    value: false,
  });
  xFontFamily = new formattingSettings.ItemDropdown({
    name: "xFontFamily",
    displayName: "Fonte do eixo X",
    items: fontItems,
    value: fontItems[0],
  });
  yFontFamily = new formattingSettings.ItemDropdown({
    name: "yFontFamily",
    displayName: "Fonte do eixo Y",
    items: fontItems,
    value: fontItems[0],
  });
  xAlignment = new formattingSettings.ItemDropdown({
    name: "xAlignment",
    displayName: "Alinhamento do eixo X",
    items: titleAlignmentItems,
    value: titleAlignmentItems[1],
  });
  yAlignment = new formattingSettings.ItemDropdown({
    name: "yAlignment",
    displayName: "Alinhamento do eixo Y",
    items: titleAlignmentItems,
    value: titleAlignmentItems[1],
  });
  xSpacing = new formattingSettings.NumUpDown({
    name: "xSpacing",
    displayName: "Espaçamento do eixo X (px)",
    value: 8,
    options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 0 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 40 } },
  });
  ySpacing = new formattingSettings.NumUpDown({
    name: "ySpacing",
    displayName: "Espaçamento do eixo Y (px)",
    value: 8,
    options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 0 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 40 } },
  });
  slices = [
    this.showXAxis,
    this.showXAxisValues,
    this.showXAxisTitle,
    this.xAxisTitle,
    this.showYAxis,
    this.showYAxisValues,
    this.showYAxisTitle,
    this.yAxisTitle,
    this.labelColor,
    this.labelFontSize,
    this.categoryLabelRotation,
    this.titleFontSize,
    this.labelBold,
    this.labelItalic,
    this.titleBold,
    this.titleItalic,
    this.xFontFamily,
    this.yFontFamily,
    this.xAlignment,
    this.yAlignment,
    this.xSpacing,
    this.ySpacing,
  ];
}

class DataLabelsCard extends formattingSettings.SimpleCard {
  name = "dataLabels";
  displayName = "Rótulos de dados";
  enabled = new formattingSettings.ToggleSwitch({
    name: "enabled",
    displayName: "Mostrar rótulos de dados",
    value: false,
  });
  color = new formattingSettings.ColorPicker({
    name: "color",
    displayName: "Cor do texto",
    value: { value: "#000000" },
  });
  position = new formattingSettings.ItemDropdown({
    name: "position",
    displayName: "Posição",
    items: labelPositionItems,
    value: labelPositionItems[0],
  });
  displayUnits = new formattingSettings.ItemDropdown({
    name: "displayUnits",
    displayName: "Unidades de exibição",
    items: displayUnitItems,
    value: displayUnitItems[0],
  });
  decimalPlaces = new formattingSettings.NumUpDown({
    name: "decimalPlaces",
    displayName: "Casas decimais",
    value: 2,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 0 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 10 },
    },
  });
  showBackground = new formattingSettings.ToggleSwitch({
    name: "showBackground",
    displayName: "Plano de fundo",
    value: false,
  });
  background = new formattingSettings.ColorPicker({
    name: "background",
    displayName: "Cor do plano de fundo",
    value: { value: "#ffffff" },
  });
  fontSize = new formattingSettings.NumUpDown({
    name: "fontSize",
    displayName: "Tamanho do texto (px)",
    value: 13,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 8 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 32 },
    },
  });
  bold = new formattingSettings.ToggleSwitch({
    name: "bold",
    displayName: "Negrito",
    value: false,
  });
  italic = new formattingSettings.ToggleSwitch({
    name: "italic",
    displayName: "Itálico",
    value: false,
  });
  underline = new formattingSettings.ToggleSwitch({
    name: "underline",
    displayName: "Sublinhado",
    value: false,
  });
  rotation = new formattingSettings.NumUpDown({
    name: "rotation",
    displayName: "Rotação (graus)",
    value: 0,
    options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: -90 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 90 } },
  });
  opacity = new formattingSettings.NumUpDown({
    name: "opacity",
    displayName: "Opacidade do texto (%)",
    value: 100,
    options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 10 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 100 } },
  });
  backgroundOpacity = new formattingSettings.NumUpDown({
    name: "backgroundOpacity",
    displayName: "Opacidade do fundo (%)",
    value: 100,
    options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 0 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 100 } },
  });
  slices = [
    this.enabled,
    this.color,
    this.position,
    this.displayUnits,
    this.decimalPlaces,
    this.showBackground,
    this.background,
    this.fontSize,
    this.bold,
    this.italic,
    this.underline,
    this.rotation,
    this.opacity,
    this.backgroundOpacity,
  ];
}

class LegendCard extends formattingSettings.SimpleCard {
  name = "legend";
  displayName = "Legenda";
  position = new formattingSettings.ItemDropdown({
    name: "position",
    displayName: "Posição",
    items: legendPositionItems,
    value: legendPositionItems[3],
  });
  alignment = new formattingSettings.ItemDropdown({
    name: "alignment",
    displayName: "Alinhamento",
    items: titleAlignmentItems,
    value: titleAlignmentItems[1],
  });
  fontSize = new formattingSettings.NumUpDown({
    name: "fontSize",
    displayName: "Tamanho do texto (px)",
    value: 12,
    options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 8 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 28 } },
  });
  textColor = new formattingSettings.ColorPicker({
    name: "textColor",
    displayName: "Cor do texto",
    value: { value: "#000000" },
  });
  background = new formattingSettings.ColorPicker({
    name: "background",
    displayName: "Fundo",
    value: { value: "#ffffff" },
  });
  backgroundOpacity = new formattingSettings.NumUpDown({
    name: "backgroundOpacity",
    displayName: "Opacidade do fundo (%)",
    value: 100,
    options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 0 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 100 } },
  });
  itemSize = new formattingSettings.NumUpDown({
    name: "itemSize",
    displayName: "Tamanho dos itens (px)",
    value: 12,
    options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 6 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 24 } },
  });
  columns = new formattingSettings.NumUpDown({
    name: "columns",
    displayName: "Quantidade de colunas",
    value: 1,
    options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 1 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 8 } },
  });
  slices = [this.position, this.alignment, this.fontSize, this.textColor, this.background, this.backgroundOpacity, this.itemSize, this.columns];
}

class TooltipCard extends formattingSettings.SimpleCard {
  name = "tooltips";
  displayName = "Dicas de ferramenta";
  title = new formattingSettings.TextInput({
    name: "title",
    displayName: "Título personalizado",
    value: "",
    placeholder: "Título opcional",
  });
  textColor = new formattingSettings.ColorPicker({
    name: "textColor",
    displayName: "Cor do texto",
    value: { value: "#000000" },
  });
  background = new formattingSettings.ColorPicker({
    name: "background",
    displayName: "Fundo",
    value: { value: "#ffffff" },
  });
  fontSize = new formattingSettings.NumUpDown({
    name: "fontSize",
    displayName: "Tamanho do texto (px)",
    value: 12,
    options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 8 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 24 } },
  });
  decimalPlaces = new formattingSettings.NumUpDown({
    name: "decimalPlaces",
    displayName: "Casas decimais",
    value: 2,
    options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 0 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 10 } },
  });
  slices = [this.title, this.textColor, this.background, this.fontSize, this.decimalPlaces];
}

class TemporalCard extends formattingSettings.SimpleCard {
  name = "temporal";
  displayName = "Comparações temporais";
  comparison = new formattingSettings.ItemDropdown({
    name: "comparison",
    displayName: "Comparar com",
    items: temporalItems,
    value: temporalItems[0],
  });
  showArrow = new formattingSettings.ToggleSwitch({
    name: "showArrow",
    displayName: "Exibir indicador de tendência",
    value: true,
  });
  showPercent = new formattingSettings.ToggleSwitch({
    name: "showPercent",
    displayName: "Exibir variação percentual",
    value: true,
  });
  positiveColor = new formattingSettings.ColorPicker({
    name: "positiveColor",
    displayName: "Cor positiva",
    value: { value: "#107c10" },
  });
  negativeColor = new formattingSettings.ColorPicker({
    name: "negativeColor",
    displayName: "Cor negativa",
    value: { value: "#d13438" },
  });
  slices = [this.comparison, this.showArrow, this.showPercent, this.positiveColor, this.negativeColor];
}

const pieLabelModeItems = [
  { displayName: "Categoria", value: "category" },
  { displayName: "Valor", value: "value" },
  { displayName: "Percentual", value: "percent" },
  { displayName: "Categoria e valor", value: "categoryValue" },
  { displayName: "Categoria e percentual", value: "categoryPercent" },
];

class PieCard extends formattingSettings.SimpleCard {
  name = "pie";
  displayName = "Pizza e rosca";
  labelMode = new formattingSettings.ItemDropdown({
    name: "labelMode",
    displayName: "Conteúdo dos rótulos",
    items: pieLabelModeItems,
    value: pieLabelModeItems[3],
  });
  holeSize = new formattingSettings.NumUpDown({
    name: "holeSize",
    displayName: "Tamanho do furo da rosca (%)",
    value: 56,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 30 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 80 },
    },
  });
  legendPosition = new formattingSettings.ItemDropdown({
    name: "legendPosition",
    displayName: "Posição da legenda",
    items: [
      { displayName: "Direita", value: "right" },
      { displayName: "Esquerda", value: "left" },
    ],
    value: { displayName: "Direita", value: "right" },
  });
  legendColor = new formattingSettings.ColorPicker({
    name: "legendColor",
    displayName: "Cor do texto da legenda",
    value: { value: "#000000" },
  });
  legendFontSize = new formattingSettings.NumUpDown({
    name: "legendFontSize",
    displayName: "Tamanho do texto da legenda (px)",
    value: 12,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 9 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 24 },
    },
  });
  slices = [
    this.labelMode,
    this.legendPosition,
    this.legendColor,
    this.legendFontSize,
    this.holeSize,
  ];
}

class LineCard extends formattingSettings.SimpleCard {
  name = "lines";
  displayName = "Linhas e marcadores";
  markerShape = new formattingSettings.ItemDropdown({
    name: "markerShape",
    displayName: "Formato do marcador",
    items: markerShapeItems,
    value: markerShapeItems[0],
  });
  markerBorderWidth = new formattingSettings.NumUpDown({
    name: "markerBorderWidth",
    displayName: "Espessura da borda do marcador",
    value: 1,
    options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 0 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 8 } },
  });
  markerOpacity = new formattingSettings.NumUpDown({
    name: "markerOpacity",
    displayName: "Opacidade do marcador (%)",
    value: 100,
    options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 10 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 100 } },
  });
  lineOpacity = new formattingSettings.NumUpDown({
    name: "lineOpacity",
    displayName: "Opacidade da linha (%)",
    value: 100,
    options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 10 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 100 } },
  });
  interpolation = new formattingSettings.ItemDropdown({
    name: "interpolation",
    displayName: "Interpolação",
    items: [
      { displayName: "Linear", value: "linear" },
      { displayName: "Suave", value: "smooth" },
      { displayName: "Degrau", value: "step" },
    ],
    value: { displayName: "Linear", value: "linear" },
  });
  slices = [this.markerShape, this.markerBorderWidth, this.markerOpacity, this.lineOpacity, this.interpolation];
}

class LayoutCard extends formattingSettings.SimpleCard {
  name = "layout";
  displayName = "Layout das barras";
  barWidth = new formattingSettings.NumUpDown({
    name: "barWidth",
    displayName: "Largura das barras (%)",
    value: 76,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 20 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 100 },
    },
  });
  barSpacing = new formattingSettings.NumUpDown({
    name: "barSpacing",
    displayName: "Espaçamento entre barras (px)",
    value: 4,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 0 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 32 },
    },
  });
  horizontalScroll = new formattingSettings.ToggleSwitch({
    name: "horizontalScroll",
    displayName: "Rolagem horizontal (colunas)",
    value: false,
  });
  categorySpacing = new formattingSettings.NumUpDown({
    name: "categorySpacing",
    displayName: "Espaçamento entre categorias (px)",
    value: 12,
    options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 0 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 64 } },
  });
  seriesSpacing = new formattingSettings.NumUpDown({
    name: "seriesSpacing",
    displayName: "Espaçamento entre séries (px)",
    value: 4,
    options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 0 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 32 } },
  });
  orientation = new formattingSettings.ItemDropdown({
    name: "orientation",
    displayName: "Orientação",
    items: [
      { displayName: "Vertical", value: "vertical" },
      { displayName: "Horizontal", value: "horizontal" },
    ],
    value: { displayName: "Vertical", value: "vertical" },
  });
  grouping = new formattingSettings.ItemDropdown({
    name: "grouping",
    displayName: "Agrupamento",
    items: [
      { displayName: "Agrupado", value: "clustered" },
      { displayName: "Empilhado", value: "stacked" },
      { displayName: "Empilhado em 100%", value: "100" },
    ],
    value: { displayName: "Agrupado", value: "clustered" },
  });
  slices = [this.barWidth, this.barSpacing, this.categorySpacing, this.seriesSpacing, this.orientation, this.grouping, this.horizontalScroll];
}

class AnimationCard extends formattingSettings.SimpleCard {
  name = "animation";
  displayName = "Animação";
  enabled = new formattingSettings.ToggleSwitch({
    name: "enabled",
    displayName: "Ativar animações",
    value: true,
  });
  loop = new formattingSettings.ToggleSwitch({
    name: "loop",
    displayName: "Animação contínua (loop)",
    value: false,
  });
  duration = new formattingSettings.NumUpDown({
    name: "duration",
    displayName: "Duração de cada fase (ms)",
    value: 1200,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 200 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 10000 },
    },
  });
  easing = new formattingSettings.ItemDropdown({
    name: "easing",
    displayName: "Curva de movimento",
    items: easingItems,
    value: easingItems[0],
  });
  stagger = new formattingSettings.NumUpDown({
    name: "stagger",
    displayName: "Intervalo entre séries (ms)",
    value: 80,
    options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 0 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 1000 } },
  });
  slices = [this.enabled, this.loop, this.duration, this.easing, this.stagger];
}

class TableCard extends formattingSettings.SimpleCard {
  name = "table";
  displayName = "Tabela, matriz e ranking";
  rowHeight = new formattingSettings.NumUpDown({
    name: "rowHeight",
    displayName: "Altura da linha (px)",
    value: 34,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 20 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 56 },
    },
  });
  categoryWidth = new formattingSettings.NumUpDown({
    name: "categoryWidth",
    displayName: "Largura da coluna de categoria (%)",
    value: 66,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 30 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 80 },
    },
  });
  sortBy = new formattingSettings.ItemDropdown({
    name: "sortBy",
    displayName: "Ordenar por",
    items: tableSortByItems,
    value: tableSortByItems[0],
  });
  sortOrder = new formattingSettings.ItemDropdown({
    name: "sortOrder",
    displayName: "Ordem",
    items: tableSortOrderItems,
    value: tableSortOrderItems[0],
  });
  showHeader = new formattingSettings.ToggleSwitch({
    name: "showHeader",
    displayName: "Mostrar cabeçalho",
    value: true,
  });
  showValues = new formattingSettings.ToggleSwitch({
    name: "showValues",
    displayName: "Mostrar valores",
    value: true,
  });
  showSubcategories = new formattingSettings.ToggleSwitch({
    name: "showSubcategories",
    displayName: "Mostrar subcategorias na matriz",
    value: true,
  });
  showGroupTotals = new formattingSettings.ToggleSwitch({
    name: "showGroupTotals",
    displayName: "Mostrar totais dos grupos",
    value: true,
  });
  showVerticalGrid = new formattingSettings.ToggleSwitch({
    name: "showVerticalGrid",
    displayName: "Divisão vertical entre colunas",
    value: false,
  });
  categoryHeader = new formattingSettings.TextInput({
    name: "categoryHeader",
    displayName: "Texto do cabeçalho de categoria",
    value: "Categoria",
    placeholder: "Categoria",
  });
  valueHeader = new formattingSettings.TextInput({
    name: "valueHeader",
    displayName: "Texto do cabeçalho de valor",
    value: "Valor",
    placeholder: "Valor",
  });
  headerBackground = new formattingSettings.ColorPicker({
    name: "headerBackground",
    displayName: "Fundo do cabeçalho",
    value: { value: "#e8eef5" },
  });
  headerTextColor = new formattingSettings.ColorPicker({
    name: "headerTextColor",
    displayName: "Texto do cabeçalho",
    value: { value: "#000000" },
  });
  rowBackground = new formattingSettings.ColorPicker({
    name: "rowBackground",
    displayName: "Fundo das linhas",
    value: { value: "#ffffff" },
  });
  alternateRowBackground = new formattingSettings.ColorPicker({
    name: "alternateRowBackground",
    displayName: "Fundo das linhas alternadas",
    value: { value: "#f4f7fa" },
  });
  groupBackground = new formattingSettings.ColorPicker({
    name: "groupBackground",
    displayName: "Fundo dos grupos da matriz",
    value: { value: "#eaf2f8" },
  });
  categoryTextColor = new formattingSettings.ColorPicker({
    name: "categoryTextColor",
    displayName: "Texto das categorias",
    value: { value: "#000000" },
  });
  subcategoryTextColor = new formattingSettings.ColorPicker({
    name: "subcategoryTextColor",
    displayName: "Texto das subcategorias",
    value: { value: "#000000" },
  });
  groupTextColor = new formattingSettings.ColorPicker({
    name: "groupTextColor",
    displayName: "Texto dos grupos",
    value: { value: "#000000" },
  });
  gridColor = new formattingSettings.ColorPicker({
    name: "gridColor",
    displayName: "Cor das linhas divisórias",
    value: { value: "#d5dee7" },
  });
  headerFontSize = new formattingSettings.NumUpDown({
    name: "headerFontSize",
    displayName: "Tamanho do cabeçalho (px)",
    value: 14,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 8 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 24 },
    },
  });
  categoryFontSize = new formattingSettings.NumUpDown({
    name: "categoryFontSize",
    displayName: "Tamanho das categorias (px)",
    value: 14,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 8 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 24 },
    },
  });
  subcategoryFontSize = new formattingSettings.NumUpDown({
    name: "subcategoryFontSize",
    displayName: "Tamanho das subcategorias (px)",
    value: 13,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 8 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 24 },
    },
  });
  showRank = new formattingSettings.ToggleSwitch({
    name: "showRank",
    displayName: "Mostrar posição no ranking",
    value: true,
  });
  showGrandTotals = new formattingSettings.ToggleSwitch({
    name: "showGrandTotals",
    displayName: "Mostrar totais gerais",
    value: true,
  });
  grandTotalText = new formattingSettings.TextInput({
    name: "grandTotalText",
    displayName: "Texto do total geral",
    value: "Total",
    placeholder: "Total",
  });
  subtotalText = new formattingSettings.TextInput({
    name: "subtotalText",
    displayName: "Texto dos subtotais",
    value: "Subtotal",
    placeholder: "Subtotal",
  });
  hierarchyIndent = new formattingSettings.NumUpDown({
    name: "hierarchyIndent",
    displayName: "Recuo da hierarquia (px)",
    value: 16,
    options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 0 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 48 } },
  });
  totalFontSize = new formattingSettings.NumUpDown({
    name: "totalFontSize",
    displayName: "Tamanho dos totais (px)",
    value: 14,
    options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 8 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 24 } },
  });
  slices = [
    this.rowHeight,
    this.categoryWidth,
    this.sortBy,
    this.sortOrder,
    this.showHeader,
    this.showValues,
    this.showSubcategories,
    this.showGroupTotals,
    this.showVerticalGrid,
    this.categoryHeader,
    this.valueHeader,
    this.headerBackground,
    this.headerTextColor,
    this.rowBackground,
    this.alternateRowBackground,
    this.groupBackground,
    this.categoryTextColor,
    this.subcategoryTextColor,
    this.groupTextColor,
    this.gridColor,
    this.headerFontSize,
    this.categoryFontSize,
    this.subcategoryFontSize,
    this.showRank,
    this.showGrandTotals,
    this.grandTotalText,
    this.subtotalText,
    this.hierarchyIndent,
    this.totalFontSize,
  ];
}

class VisualStyleCard extends formattingSettings.SimpleCard {
  name = "visualStyle";
  displayName = "Aparência";
  useThemeColors = new formattingSettings.ToggleSwitch({
    name: "useThemeColors",
    displayName: "Usar cores do tema do Power BI",
    value: true,
  });
  transparentBackground = new formattingSettings.ToggleSwitch({
    name: "transparentBackground",
    displayName: "Fundo transparente",
    value: false,
  });
  fill = new formattingSettings.ColorPicker({
    name: "fill",
    displayName: "Cor principal",
    value: { value: "#2f6fed" },
  });
  gradientEnd = new formattingSettings.ColorPicker({
    name: "gradientEnd",
    displayName: "Cor final do degradê",
    value: { value: "#56c2e8" },
  });
  background = new formattingSettings.ColorPicker({
    name: "background",
    displayName: "Fundo",
    value: { value: "#ffffff" },
  });
  textColor = new formattingSettings.ColorPicker({
    name: "textColor",
    displayName: "Cor do texto",
    value: { value: "#000000" },
  });
  borderColor = new formattingSettings.ColorPicker({
    name: "borderColor",
    displayName: "Cor da borda",
    value: { value: "#cbd5e1" },
  });
  borderWidth = new formattingSettings.ItemDropdown({
    name: "borderWidth",
    displayName: "Espessura da borda",
    items: [
      { displayName: "Fina", value: 1 },
      { displayName: "Média", value: 2 },
      { displayName: "Grossa", value: 3 },
    ],
    value: { displayName: "Fina", value: 1 },
  });
  gradient = new formattingSettings.ToggleSwitch({
    name: "gradient",
    displayName: "Usar degradê",
    value: false,
  });
  cornerRadius = new formattingSettings.ItemDropdown({
    name: "cornerRadius",
    displayName: "Arredondamento das barras",
    items: radiusItems,
    value: radiusItems[0],
  });
  lineWidth = new formattingSettings.ItemDropdown({
    name: "lineWidth",
    displayName: "Espessura das linhas",
    items: lineWidthItems,
    value: lineWidthItems[1],
  });
  lineStyle = new formattingSettings.ItemDropdown({
    name: "lineStyle",
    displayName: "Estilo da linha",
    items: lineStyleItems,
    value: lineStyleItems[0],
  });
  markerSize = new formattingSettings.ItemDropdown({
    name: "markerSize",
    displayName: "Tamanho dos marcadores",
    items: markerSizeItems,
    value: markerSizeItems[1],
  });
  fontFamily = new formattingSettings.ItemDropdown({
    name: "fontFamily",
    displayName: "Família da fonte",
    items: fontItems,
    value: fontItems[0],
  });
  fontSize = new formattingSettings.NumUpDown({
    name: "fontSize",
    displayName: "Tamanho do texto (px)",
    value: 12,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 8 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 32 },
    },
  });
  slices = [
    this.useThemeColors,
    this.transparentBackground,
    this.fill,
    this.gradient,
    this.gradientEnd,
    this.background,
    this.textColor,
    this.borderColor,
    this.borderWidth,
    this.cornerRadius,
    this.fontFamily,
    this.fontSize,
    this.lineWidth,
    this.lineStyle,
    this.markerSize,
  ];
}

export class VisualSettings extends formattingSettings.Model {
  general = new GeneralCard();
  display = new DisplayCard();
  axes = new AxisCard();
  dataLabels = new DataLabelsCard();
  legend = new LegendCard();
  tooltips = new TooltipCard();
  temporal = new TemporalCard();
  pie = new PieCard();
  lines = new LineCard();
  layout = new LayoutCard();
  animation = new AnimationCard();
  table = new TableCard();
  visualStyle = new VisualStyleCard();
  cards = [
    this.general,
    this.display,
    this.axes,
    this.dataLabels,
    this.legend,
    this.tooltips,
    this.temporal,
    this.pie,
    this.lines,
    this.layout,
    this.animation,
    this.table,
    this.visualStyle,
  ];
}
