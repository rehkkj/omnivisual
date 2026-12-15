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
    this.fontFamily,
    this.fontSize,
    this.animation,
  ];
}

export class VisualSettings extends formattingSettings.Model {
  general = new GeneralCard();
  visualStyle = new VisualStyleCard();
  cards = [this.general, this.visualStyle];
}
