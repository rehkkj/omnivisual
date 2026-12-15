import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";

class GeneralCard extends formattingSettings.SimpleCard {
  name = "general";
  displayName = "Geral";
  debug = new formattingSettings.ToggleSwitch({
    name: "debug",
    displayName: "Modo debug",
    value: false,
  });
  slices = [this.debug];
}

class BarStyleCard extends formattingSettings.SimpleCard {
  name = "barStyle";
  displayName = "Barras";
  fill = new formattingSettings.ColorPicker({
    name: "fill",
    displayName: "Cor",
    value: { value: "#2f6fed" },
  });
  slices = [this.fill];
}

export class VisualSettings extends formattingSettings.Model {
  general = new GeneralCard();
  barStyle = new BarStyleCard();
  cards = [this.general, this.barStyle];
}
