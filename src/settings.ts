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
const markerSizeItems = [3, 5, 7, 9].map((value) => ({
  displayName: `${value}px`,
  value,
}));
const fontItems = [
  "Segoe UI",
  "Arial",
  "Arial Black",
  "Bahnschrift",
  "Calibri",
  "Cambria",
  "Candara",
  "Century Gothic",
  "Comic Sans MS",
  "Consolas",
  "Courier New",
  "DIN",
  "Georgia",
  "Impact",
  "Lucida Console",
  "Palatino Linotype",
  "Tahoma",
  "Times New Roman",
  "Trebuchet MS",
  "Verdana",
].map((name) => ({
  displayName: name,
  value: `'${name}', sans-serif`,
}));
const dataLabelPositionItems = [
  { displayName: "Automático", value: "auto" },
  { displayName: "Extremidade externa", value: "outside" },
  { displayName: "Extremidade interna", value: "inside" },
  { displayName: "Centro", value: "center" },
];
const displayUnitItems = [
  { displayName: "Automático", value: "auto" },
  { displayName: "Nenhuma", value: "none" },
  { displayName: "Milhares", value: "thousands" },
  { displayName: "Milhões", value: "millions" },
  { displayName: "Bilhões", value: "billions" },
  { displayName: "Trilhões", value: "trillions" },
];
const legendPositionItems = [
  { displayName: "Direita", value: "right" },
  { displayName: "Inferior", value: "bottom" },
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
    displayName: "Rótulos de dados",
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
    displayName: "Marcadores nas linhas",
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
    this.subtitleSize,
    this.dataLabels,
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
    value: { value: "#334155" },
  });
  borderColor = new formattingSettings.ColorPicker({
    name: "borderColor",
    displayName: "Cor da borda",
    value: { value: "#cbd5e1" },
  });
  showBorder = new formattingSettings.ToggleSwitch({
    name: "showBorder",
    displayName: "Mostrar borda",
    value: false,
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
  markerSize = new formattingSettings.ItemDropdown({
    name: "markerSize",
    displayName: "Tamanho dos marcadores",
    items: markerSizeItems,
    value: markerSizeItems[1],
  });
  animation = new formattingSettings.ToggleSwitch({
    name: "animation",
    displayName: "Animação suave",
    value: true,
  });
  fontFamily = new formattingSettings.TextInput({
    name: "fontFamily",
    displayName: "Fonte instalada",
    value: "Segoe UI, sans-serif",
    placeholder: "Ex.: Segoe UI",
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
    this.markerSize,
    this.animation,
  ];
}

class DataLabelsCard extends formattingSettings.SimpleCard {
  name = "dataLabels";
  displayName = "Rótulos de dados";
  enabled = new formattingSettings.ToggleSwitch({
    name: "enabled",
    displayName: "Mostrar rótulos",
    value: false,
  });
  color = new formattingSettings.ColorPicker({
    name: "color",
    displayName: "Cor do texto",
    value: { value: "#334155" },
  });
  fontSize = new formattingSettings.NumUpDown({
    name: "fontSize",
    displayName: "Tamanho da fonte (px)",
    value: 11,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 8 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 32 },
    },
  });
  position = new formattingSettings.ItemDropdown({
    name: "position",
    displayName: "Posição",
    items: dataLabelPositionItems,
    value: dataLabelPositionItems[0],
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
    value: 0,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 0 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 8 },
    },
  });
  showBackground = new formattingSettings.ToggleSwitch({
    name: "showBackground",
    displayName: "Plano de fundo do rótulo",
    value: false,
  });
  backgroundColor = new formattingSettings.ColorPicker({
    name: "backgroundColor",
    displayName: "Cor do plano de fundo",
    value: { value: "#ffffff" },
  });
  slices = [
    this.enabled,
    this.color,
    this.fontSize,
    this.position,
    this.displayUnits,
    this.decimalPlaces,
    this.showBackground,
    this.backgroundColor,
  ];
}

class AxesCard extends formattingSettings.SimpleCard {
  name = "axes";
  displayName = "Eixos";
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
    displayName: "Marcadores nas linhas",
    value: true,
  });
  color = new formattingSettings.ColorPicker({
    name: "color",
    displayName: "Cor dos rótulos",
    value: { value: "#64748b" },
  });
  fontSize = new formattingSettings.NumUpDown({
    name: "fontSize",
    displayName: "Tamanho da fonte (px)",
    value: 10,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 8 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 24 },
    },
  });
  slices = [this.showCategoryLabels, this.showValueLabels, this.showMarkers, this.color, this.fontSize];
}

class GridCard extends formattingSettings.SimpleCard {
  name = "grid";
  displayName = "Linhas de grade";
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
  color = new formattingSettings.ColorPicker({
    name: "color",
    displayName: "Cor da grade",
    value: { value: "#94a3b8" },
  });
  width = new formattingSettings.NumUpDown({
    name: "width",
    displayName: "Espessura (px)",
    value: 1,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 1 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 4 },
    },
  });
  slices = [this.showGrid, this.horizontalGrid, this.verticalGrid, this.color, this.width];
}

class LegendCard extends formattingSettings.SimpleCard {
  name = "legend";
  displayName = "Legenda";
  showLegend = new formattingSettings.ToggleSwitch({
    name: "showLegend",
    displayName: "Mostrar legenda",
    value: true,
  });
  position = new formattingSettings.ItemDropdown({
    name: "position",
    displayName: "Posição",
    items: legendPositionItems,
    value: legendPositionItems[0],
  });
  slices = [this.showLegend, this.position];
}

class LayoutCard extends formattingSettings.SimpleCard {
  name = "layout";
  displayName = "Barras e espaçamento";
  barWidth = new formattingSettings.NumUpDown({
    name: "barWidth",
    displayName: "Largura máxima da barra (px)",
    value: 36,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 2 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 120 },
    },
  });
  barSpacing = new formattingSettings.NumUpDown({
    name: "barSpacing",
    displayName: "Espaçamento mínimo (px)",
    value: 8,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 0 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 80 },
    },
  });
  horizontalScroll = new formattingSettings.ToggleSwitch({
    name: "horizontalScroll",
    displayName: "Rolagem horizontal",
    value: false,
  });
  slices = [this.barWidth, this.barSpacing, this.horizontalScroll];
}

class TypographyCard extends formattingSettings.SimpleCard {
  name = "typography";
  displayName = "Tipografia";
  fontFamily = new formattingSettings.ItemDropdown({
    name: "fontFamily",
    displayName: "Família da fonte",
    items: fontItems,
    value: fontItems[0],
  });
  fontSize = new formattingSettings.NumUpDown({
    name: "fontSize",
    displayName: "Tamanho geral (px)",
    value: 12,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 8 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 32 },
    },
  });
  slices = [this.fontFamily, this.fontSize];
}

class AnimationCard extends formattingSettings.SimpleCard {
  name = "animation";
  displayName = "Animação";
  enabled = new formattingSettings.ToggleSwitch({
    name: "enabled",
    displayName: "Animação de transição",
    value: true,
  });
  loop = new formattingSettings.ToggleSwitch({
    name: "loop",
    displayName: "Loop contínuo",
    value: false,
  });
  duration = new formattingSettings.NumUpDown({
    name: "duration",
    displayName: "Duração do ciclo (ms)",
    value: 1200,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 300 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 10000 },
    },
  });
  slices = [this.enabled, this.loop, this.duration];
}

class TableCard extends formattingSettings.SimpleCard {
  name = "table";
  displayName = "Tabela e matriz";
  grid = new formattingSettings.ToggleSwitch({
    name: "grid",
    displayName: "Linhas da tabela",
    value: true,
  });
  rowAlternation = new formattingSettings.ToggleSwitch({
    name: "rowAlternation",
    displayName: "Alternar fundo das linhas",
    value: true,
  });
  slices = [this.grid, this.rowAlternation];
}

class GaugeCard extends formattingSettings.SimpleCard {
  name = "gauge";
  displayName = "Escala do medidor";
  min = new formattingSettings.NumUpDown({
    name: "min",
    displayName: "Mínimo",
    value: 0,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: -1000000000 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 1000000000 },
    },
  });
  max = new formattingSettings.NumUpDown({
    name: "max",
    displayName: "Máximo",
    value: 100,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: -1000000000 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 1000000000 },
    },
  });
  slices = [this.min, this.max];
}

export class VisualSettings extends formattingSettings.Model {
  general = new GeneralCard();
  display = new DisplayCard();
  dataLabels = new DataLabelsCard();
  axes = new AxesCard();
  grid = new GridCard();
  legend = new LegendCard();
  layout = new LayoutCard();
  visualStyle = new VisualStyleCard();
  typography = new TypographyCard();
  animation = new AnimationCard();
  table = new TableCard();
  gauge = new GaugeCard();
  cards = [
    this.general,
    this.display,
    this.dataLabels,
    this.axes,
    this.grid,
    this.legend,
    this.layout,
    this.visualStyle,
    this.typography,
    this.animation,
    this.table,
    this.gauge,
  ];
}
