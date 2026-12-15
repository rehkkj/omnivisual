import powerbi from "powerbi-visuals-api";
import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";
import { VISUAL_OPTIONS } from "./render/VisualCatalog";

const visualItems = VISUAL_OPTIONS.map((option) => ({
  displayName: option.label,
  value: option.key,
}));
const fontItems = [
  { displayName: "Segoe UI", value: "Segoe UI, sans-serif" },
  { displayName: "Arial", value: "Arial, sans-serif" },
  { displayName: "Georgia", value: "Georgia, serif" },
  { displayName: "Consolas", value: "Consolas, monospace" },
];
const fontSizeItems = [10, 12, 14, 16, 18].map((size) => ({
  displayName: `${size}px`,
  value: size,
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
  title = new formattingSettings.TextInput({
    name: "title",
    displayName: "Título",
    value: "",
    placeholder: "Título do visual",
  });
  dataLabels = new formattingSettings.ToggleSwitch({
    name: "dataLabels",
    displayName: "Rótulos de dados",
    value: false,
  });
  showGrid = new formattingSettings.ToggleSwitch({
    name: "showGrid",
    displayName: "Linhas de grade",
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
    this.title,
    this.dataLabels,
    this.showGrid,
    this.showBorder,
    this.gaugeMin,
    this.gaugeMax,
  ];
}

class VisualStyleCard extends formattingSettings.SimpleCard {
  name = "visualStyle";
  displayName = "Aparência";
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
  animation = new formattingSettings.ToggleSwitch({
    name: "animation",
    displayName: "Animação suave",
    value: false,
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
    this.fill,
    this.gradient,
    this.gradientEnd,
    this.background,
    this.textColor,
    this.borderColor,
    this.borderWidth,
    this.fontFamily,
    this.fontSize,
    this.animation,
  ];
}

export class VisualSettings extends formattingSettings.Model {
  general = new GeneralCard();
  display = new DisplayCard();
  visualStyle = new VisualStyleCard();
  cards = [this.general, this.display, this.visualStyle];
}
