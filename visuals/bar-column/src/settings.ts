import powerbi from "powerbi-visuals-api";
import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";

const orientationItems = [
  { displayName: "Colunas", value: "column" },
  { displayName: "Barras horizontais", value: "bar" },
];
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
];
const fontItems = [
  "Segoe UI",
  "Segoe UI Light",
  "Segoe UI Semibold",
  "Segoe UI Symbol",
  "DIN",
  "DIN Next LT Pro",
  "Aptos",
  "Aptos Display",
  "Arial",
  "Arial Black",
  "Arial Narrow",
  "Bahnschrift",
  "Calibri",
  "Cambria",
  "Candara",
  "Comic Sans MS",
  "Consolas",
  "Constantia",
  "Corbel",
  "Courier New",
  "Ebrima",
  "Franklin Gothic Medium",
  "Gabriola",
  "Gadugi",
  "Georgia",
  "Impact",
  "Javanese Text",
  "Leelawadee UI",
  "Lucida Console",
  "Lucida Sans Unicode",
  "Malgun Gothic",
  "Microsoft Himalaya",
  "Microsoft JhengHei",
  "Microsoft New Tai Lue",
  "Microsoft PhagsPa",
  "Microsoft Tai Le",
  "Microsoft YaHei",
  "Microsoft Yi Baiti",
  "MingLiU-ExtB",
  "Mongolian Baiti",
  "MS Gothic",
  "MV Boli",
  "Myanmar Text",
  "Nirmala UI",
  "Palatino Linotype",
  "Segoe MDL2 Assets",
  "Segoe Print",
  "Segoe Script",
  "Segoe UI Emoji",
  "Segoe UI Historic",
  "SimSun",
  "Sitka",
  "Sylfaen",
  "Symbol",
  "Tahoma",
  "Times New Roman",
  "Trebuchet MS",
  "Verdana",
  "Webdings",
  "Wingdings",
].map((font) => ({ displayName: font, value: font }));

class ChartCard extends formattingSettings.SimpleCard {
  name = "chart";
  displayName = "Gráfico";
  orientation = new formattingSettings.ItemDropdown({
    name: "orientation",
    displayName: "Orientação",
    items: orientationItems,
    value: orientationItems[0],
  });
  title = new formattingSettings.TextInput({
    name: "title",
    displayName: "Título",
    value: "",
    placeholder: "Título opcional",
  });
  showDataLabels = new formattingSettings.ToggleSwitch({
    name: "showDataLabels",
    displayName: "Rótulos de dados",
    value: false,
  });
  dataLabelColor = new formattingSettings.ColorPicker({
    name: "dataLabelColor",
    displayName: "Cor dos rótulos",
    value: { value: "#26384a" },
  });
  dataLabelPosition = new formattingSettings.ItemDropdown({
    name: "dataLabelPosition",
    displayName: "Posição dos rótulos",
    items: labelPositionItems,
    value: labelPositionItems[0],
  });
  dataLabelUnits = new formattingSettings.ItemDropdown({
    name: "dataLabelUnits",
    displayName: "Unidades de exibição",
    items: displayUnitItems,
    value: displayUnitItems[0],
  });
  dataLabelDecimals = new formattingSettings.NumUpDown({
    name: "dataLabelDecimals",
    displayName: "Casas decimais",
    value: 2,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 0 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 8 },
    },
  });
  dataLabelFontSize = new formattingSettings.NumUpDown({
    name: "dataLabelFontSize",
    displayName: "Tamanho dos rótulos (px)",
    value: 11,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 8 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 24 },
    },
  });
  dataLabelBackground = new formattingSettings.ToggleSwitch({
    name: "dataLabelBackground",
    displayName: "Fundo dos rótulos",
    value: false,
  });
  dataLabelBackgroundColor = new formattingSettings.ColorPicker({
    name: "dataLabelBackgroundColor",
    displayName: "Cor do fundo dos rótulos",
    value: { value: "#ffffff" },
  });
  fontFamily = new formattingSettings.ItemDropdown({
    name: "fontFamily",
    displayName: "Família da fonte",
    items: fontItems,
    value: fontItems[0],
  });
  showGrid = new formattingSettings.ToggleSwitch({
    name: "showGrid",
    displayName: "Linhas de grade",
    value: true,
  });
  showLegend = new formattingSettings.ToggleSwitch({
    name: "showLegend",
    displayName: "Legenda de séries",
    value: true,
  });
  scrollOverflow = new formattingSettings.ToggleSwitch({
    name: "scrollOverflow",
    displayName: "Rolar para ver categorias adicionais",
    value: true,
  });
  barWidth = new formattingSettings.NumUpDown({
    name: "barWidth",
    displayName: "Largura das barras (%)",
    value: 78,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 20 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 100 },
    },
  });
  barGap = new formattingSettings.NumUpDown({
    name: "barGap",
    displayName: "Espaçamento entre categorias (px)",
    value: 5,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 0 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 30 },
    },
  });
  animate = new formattingSettings.ToggleSwitch({
    name: "animate",
    displayName: "Animar entrada",
    value: true,
  });
  animationDuration = new formattingSettings.NumUpDown({
    name: "animationDuration",
    displayName: "Duração da animação (ms)",
    value: 800,
    options: {
      minValue: { type: powerbi.visuals.ValidatorType.Min, value: 100 },
      maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 5000 },
    },
  });
  seriesColor = new formattingSettings.ColorPicker({
    name: "seriesColor",
    displayName: "Cor principal das séries",
    value: { value: "#2f6fed" },
  });
  slices = [
    this.orientation,
    this.title,
    this.showDataLabels,
    this.dataLabelColor,
    this.dataLabelPosition,
    this.dataLabelUnits,
    this.dataLabelDecimals,
    this.dataLabelFontSize,
    this.dataLabelBackground,
    this.dataLabelBackgroundColor,
    this.fontFamily,
    this.showGrid,
    this.showLegend,
    this.scrollOverflow,
    this.barWidth,
    this.barGap,
    this.animate,
    this.animationDuration,
    this.seriesColor,
  ];
}

export class BarColumnSettings extends formattingSettings.Model {
  chart = new ChartCard();
  cards = [this.chart];
}
