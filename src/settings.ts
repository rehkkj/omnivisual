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
  ];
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
  slices = [this.barWidth, this.barSpacing, this.horizontalScroll];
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
  slices = [this.enabled, this.loop, this.duration];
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
  pie = new PieCard();
  layout = new LayoutCard();
  animation = new AnimationCard();
  table = new TableCard();
  visualStyle = new VisualStyleCard();
  cards = [
    this.general,
    this.display,
    this.axes,
    this.dataLabels,
    this.pie,
    this.layout,
    this.animation,
    this.table,
    this.visualStyle,
  ];
}
