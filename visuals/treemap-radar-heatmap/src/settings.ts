import powerbi from "powerbi-visuals-api";
import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";

class ChartCard extends formattingSettings.SimpleCard {
  name = "chart";
  displayName = "Treemap, radar e calor";
  title = new formattingSettings.TextInput({ name: "title", displayName: "Título", value: "", placeholder: "Título opcional" });
  showLabels = new formattingSettings.ToggleSwitch({ name: "showLabels", displayName: "Mostrar rótulos", value: true });
  showLegend = new formattingSettings.ToggleSwitch({ name: "showLegend", displayName: "Mostrar legenda", value: true });
  foreground = new formattingSettings.ColorPicker({ name: "foreground", displayName: "Cor principal", value: { value: "#075a8f" } });
  background = new formattingSettings.ColorPicker({ name: "background", displayName: "Fundo", value: { value: "#ffffff" } });
  fontFamily = new formattingSettings.ItemDropdown({ name: "fontFamily", displayName: "Fonte", items: [{ displayName: "Segoe UI", value: "Segoe UI" },{ displayName: "DIN", value: "DIN" },{ displayName: "Aptos", value: "Aptos" },{ displayName: "Arial", value: "Arial" }], value: { displayName: "Segoe UI", value: "Segoe UI" } });
  animate = new formattingSettings.ToggleSwitch({ name: "animate", displayName: "Animar entrada", value: true });
  slices = [this.title,this.showLabels,this.showLegend,this.foreground,this.background,this.fontFamily,this.animate];
}
export class FamilySettings extends formattingSettings.Model { chart = new ChartCard(); cards = [this.chart]; }
