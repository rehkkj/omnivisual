import powerbi from "powerbi-visuals-api";
import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";

class ChartCard extends formattingSettings.SimpleCard {
  name = "chart";
  displayName = "Mapa de pontos";
  title = new formattingSettings.TextInput({ name: "title", displayName: "Titulo", value: "", placeholder: "Titulo opcional" });
  showLabels = new formattingSettings.ToggleSwitch({ name: "showLabels", displayName: "Rotulos", value: true });
  showLegend = new formattingSettings.ToggleSwitch({ name: "showLegend", displayName: "Legenda", value: true });
  foreground = new formattingSettings.ColorPicker({ name: "foreground", displayName: "Cor principal", value: { value: "#075a8f" } });
  background = new formattingSettings.ColorPicker({ name: "background", displayName: "Fundo", value: { value: "#ffffff" } });
  animate = new formattingSettings.ToggleSwitch({ name: "animate", displayName: "Animar entrada", value: true });
  duration = new formattingSettings.NumUpDown({ name: "duration", displayName: "Duracao (ms)", value: 700, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 100 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 5000 } } });
  binCount = new formattingSettings.NumUpDown({ name: "binCount", displayName: "Quantidade de intervalos", value: 10, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 1 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 100 } } });
  topN = new formattingSettings.NumUpDown({ name: "topN", displayName: "Top N", value: 10, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 1 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 100 } } });


  zoom = new formattingSettings.ToggleSwitch({ name: "zoom", displayName: "Permitir zoom", value: true });
  pan = new formattingSettings.ToggleSwitch({ name: "pan", displayName: "Permitir navegacao", value: true });
  cluster = new formattingSettings.ToggleSwitch({ name: "cluster", displayName: "Agrupar pontos", value: false });

  slices = [this.title, this.showLabels, this.showLegend, this.foreground, this.background, this.animate, this.duration, this.zoom, this.pan, this.cluster];
}

export class VisualSettings extends formattingSettings.Model {
  chart = new ChartCard();
  cards = [this.chart];
}
