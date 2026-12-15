import powerbi from "powerbi-visuals-api";
import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";
import { VISUAL_OPTIONS } from "./render/VisualCatalog";

const visualItems = VISUAL_OPTIONS.map((option) => ({
  displayName: option.label,
  value: option.key,
}));
const fontItems = [
  { displayName: "Aptos", value: "Aptos, sans-serif" },
  { displayName: "Arial", value: "Arial, sans-serif" },
  { displayName: "Arial Black", value: "Arial Black, sans-serif" },
  { displayName: "Calibri", value: "Calibri, sans-serif" },
  { displayName: "Cambria", value: "Cambria, serif" },
  { displayName: "Candara", value: "Candara, sans-serif" },
  { displayName: "Century Gothic", value: "Century Gothic, sans-serif" },
  { displayName: "Consolas", value: "Consolas, monospace" },
  { displayName: "Courier New", value: "Courier New, monospace" },
  { displayName: "Franklin Gothic Medium", value: "Franklin Gothic Medium, sans-serif" },
  { displayName: "Garamond", value: "Garamond, serif" },
  { displayName: "Georgia", value: "Georgia, serif" },
  { displayName: "Impact", value: "Impact, sans-serif" },
  { displayName: "Lucida Console", value: "Lucida Console, monospace" },
  { displayName: "Palatino Linotype", value: "Palatino Linotype, serif" },
  { displayName: "Segoe UI", value: "Segoe UI, sans-serif" },
  { displayName: "Tahoma", value: "Tahoma, sans-serif" },
  { displayName: "Times New Roman", value: "Times New Roman, serif" },
  { displayName: "Trebuchet MS", value: "Trebuchet MS, sans-serif" },
  { displayName: "Verdana", value: "Verdana, sans-serif" },
];
const fontSizeItems = [10, 12, 14, 16, 18].map((size) => ({
  displayName: `${size}px`,
  value: size,
}));
const titleSizeItems = [12, 14, 16, 18, 20, 24, 28, 32].map((size) => ({
  displayName: `${size}px`,
  value: size,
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
  titleSize = new formattingSettings.ItemDropdown({
    name: "titleSize",
    displayName: "Tamanho do título",
    items: titleSizeItems,
    value: titleSizeItems[3],
  });
  subtitleSize = new formattingSettings.ItemDropdown({
    name: "subtitleSize",
    displayName: "Tamanho do subtítulo",
    items: titleSizeItems.slice(0, 5),
    value: titleSizeItems[1],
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
  shadow = new formattingSettings.ToggleSwitch({
    name: "shadow",
    displayName: "Sombra suave",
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
  fontFamily = new formattingSettings.ItemDropdown({
    name: "fontFamily",
    displayName: "Fonte",
    items: fontItems,
    value: fontItems[0],
  });
  fontSize = new formattingSettings.ItemDropdown({
    name: "fontSize",
    displayName: "Tamanho da fonte",
    items: fontSizeItems,
    value: fontSizeItems[1],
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
    this.shadow,
  ];
}

export class VisualSettings extends formattingSettings.Model {
  general = new GeneralCard();
  display = new DisplayCard();
  visualStyle = new VisualStyleCard();
  cards = [this.general, this.display, this.visualStyle];
}
