import powerbi from "powerbi-visuals-api";
import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";

class ChartCard extends formattingSettings.SimpleCard {
  name = "chart";
  displayName = "Dispersao";
  title = new formattingSettings.TextInput({ name: "title", displayName: "Titulo", value: "", placeholder: "Titulo opcional" });
  showLabels = new formattingSettings.ToggleSwitch({ name: "showLabels", displayName: "Rotulos", value: true });
  showLegend = new formattingSettings.ToggleSwitch({ name: "showLegend", displayName: "Legenda", value: true });
  foreground = new formattingSettings.ColorPicker({ name: "foreground", displayName: "Cor principal", value: { value: "#075a8f" } });
  background = new formattingSettings.ColorPicker({ name: "background", displayName: "Fundo", value: { value: "#ffffff" } });
  animate = new formattingSettings.ToggleSwitch({ name: "animate", displayName: "Animar entrada", value: true });
  duration = new formattingSettings.NumUpDown({ name: "duration", displayName: "Duracao (ms)", value: 700, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 100 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 5000 } } });
  binCount = new formattingSettings.NumUpDown({ name: "binCount", displayName: "Quantidade de intervalos", value: 10, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 1 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 100 } } });
  topN = new formattingSettings.NumUpDown({ name: "topN", displayName: "Top N", value: 10, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 1 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 100 } } });


  bubbleSize = new formattingSettings.NumUpDown({ name: "bubbleSize", displayName: "Tamanho das bolhas", value: 5, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 2 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 20 } } });
  quadrants = new formattingSettings.ToggleSwitch({ name: "quadrants", displayName: "Mostrar quadrantes", value: false });
  xAxisTitle = new formattingSettings.TextInput({ name: "xAxisTitle", displayName: "Titulo do eixo X", value: "", placeholder: "Eixo X" });
  yAxisTitle = new formattingSettings.TextInput({ name: "yAxisTitle", displayName: "Titulo do eixo Y", value: "", placeholder: "Eixo Y" });

  slices = [this.title, this.showLabels, this.showLegend, this.foreground, this.background, this.animate, this.duration, this.bubbleSize, this.quadrants, this.xAxisTitle, this.yAxisTitle];
}

export class VisualSettings extends formattingSettings.Model {
  chart = new ChartCard();
  cards = [this.chart];
}
