import {
  BarColumnModel,
  formatCategoryValue,
  getValueDomain,
  selectRepresentativeIndices,
} from "./BarColumnModel";

export interface BarColumnRenderOptions {
  orientation: "column" | "bar";
  title: string;
  showDataLabels: boolean;
  showGrid: boolean;
  showLegend: boolean;
  dataLimited: boolean;
  barWidth: number;
  barGap: number;
  dataLabelColor: string;
  dataLabelPosition: string;
  dataLabelFontSize: number;
  dataLabelBackground: boolean;
  dataLabelBackgroundColor: string;
  fontFamily: string;
  colors: string[];
  foreground: string;
  highlightColor: string;
  selected: ReadonlySet<number>;
  hasHighlights: boolean;
  progress: number;
  formatValue: (value: number) => string;
}

export interface BarColumnLayout {
  orientation: "column" | "bar";
  plotLeft: number;
  plotTop: number;
  plotWidth: number;
  plotHeight: number;
  categoryCount: number;
  indices: Int32Array;
  slot: number;
}

const LEFT = 58;
const RIGHT = 14;
const TOP = 42;
const BOTTOM = 34;

function fitText(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string {
  if (maxWidth <= 0) return "";
  if (context.measureText(text).width <= maxWidth) return text;
  let shortened = text;
  while (shortened.length > 1 && context.measureText(`${shortened}…`).width > maxWidth) {
    shortened = shortened.slice(0, -1);
  }
  return `${shortened}…`;
}

function drawDataLabel(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  options: BarColumnRenderOptions,
  maxWidth: number,
  align: CanvasTextAlign,
): void {
  context.font = `${options.dataLabelFontSize}px ${options.fontFamily}`;
  context.textAlign = align;
  const label = fitText(context, text, maxWidth);
  if (options.dataLabelBackground) {
    const textWidth = context.measureText(label).width;
    const left = align === "center" ? x - textWidth / 2 : align === "right" ? x - textWidth : x;
    context.fillStyle = options.dataLabelBackgroundColor;
    context.fillRect(left - 3, y - options.dataLabelFontSize / 2 - 2, textWidth + 6, options.dataLabelFontSize + 4);
  }
  context.fillStyle = options.dataLabelColor;
  context.fillText(label, x, y);
}

export function drawBarColumn(
  context: CanvasRenderingContext2D,
  model: BarColumnModel | null,
  width: number,
  height: number,
  options: BarColumnRenderOptions,
): BarColumnLayout {
  const horizontal = options.orientation === "bar";
  const plotLeft = horizontal ? Math.min(150, Math.max(48, width * 0.3)) : LEFT;
  const plotTop = TOP;
  const plotWidth = Math.max(1, width - plotLeft - RIGHT);
  const plotHeight = Math.max(1, height - TOP - BOTTOM);
  const visibleAxisLength = horizontal ? plotHeight : plotWidth;
  const indices = model
    ? selectRepresentativeIndices(model, Math.max(1, Math.floor(visibleAxisLength / 3)))
    : new Int32Array(0);
  const slot = visibleAxisLength / Math.max(1, indices.length);
  const layout: BarColumnLayout = {
    orientation: options.orientation,
    plotLeft,
    plotTop,
    plotWidth,
    plotHeight,
    categoryCount: indices.length,
    indices,
    slot,
  };

  context.clearRect(0, 0, width, height);
  context.fillStyle = options.foreground;
  context.textBaseline = "middle";
  context.textAlign = "left";
  context.font = `600 15px ${options.fontFamily}`;
  if (options.title.trim()) context.fillText(fitText(context, options.title, width - 24), 12, 18);

  if (!model || model.rowCount === 0) {
    context.globalAlpha = 0.75;
    context.font = "13px Segoe UI, sans-serif";
    context.fillText("Adicione uma Categoria e pelo menos um campo em Valores.", 12, Math.max(54, height / 2));
    context.globalAlpha = 1;
    return layout;
  }
  if (indices.length < model.rowCount || options.dataLimited) {
    context.globalAlpha = 0.68;
    context.font = "10px Segoe UI, sans-serif";
    context.textAlign = "left";
    const messages = [
      indices.length < model.rowCount
        ? `Exibindo ${indices.length.toLocaleString("pt-BR")} de ${model.rowCount.toLocaleString("pt-BR")} categorias; maior valor absoluto por intervalo.`
        : "",
      options.dataLimited ? "Limite de 100.000 linhas atingido; filtre os dados para ver o restante." : "",
    ].filter(Boolean);
    const notice = messages.join(" ");
    context.fillText(fitText(context, notice, width - 24), 12, 36);
    context.globalAlpha = 1;
  }

  const { min, max } = getValueDomain(model.series);
  const valueAt = (ratio: number): number => min + (max - min) * ratio;
  const scale = (value: number): number => (value - min) / (max - min || 1);
  const tickCount = 4;
  context.font = `11px ${options.fontFamily}`;
  context.fillStyle = options.foreground;
  context.strokeStyle = options.foreground;
  context.globalAlpha = 0.18;
  context.lineWidth = 1;
  for (let tick = 0; tick <= tickCount; tick++) {
    const ratio = tick / tickCount;
    if (horizontal) {
      const x = plotLeft + plotWidth * ratio;
      if (options.showGrid) {
        context.beginPath();
        context.moveTo(x, plotTop);
        context.lineTo(x, plotTop + plotHeight);
        context.stroke();
      }
      context.globalAlpha = 0.8;
      context.textAlign = "center";
      context.fillText(options.formatValue(valueAt(ratio)), x, height - 15);
      context.globalAlpha = 0.18;
    } else {
      const y = plotTop + plotHeight * (1 - ratio);
      if (options.showGrid) {
        context.beginPath();
        context.moveTo(plotLeft, y);
        context.lineTo(plotLeft + plotWidth, y);
        context.stroke();
      }
      context.globalAlpha = 0.8;
      context.textAlign = "right";
      context.fillText(options.formatValue(valueAt(ratio)), plotLeft - 8, y);
      context.globalAlpha = 0.18;
    }
  }
  context.globalAlpha = 1;

  const count = indices.length;
  const seriesCount = model.series.length;
  const availableBarSlot = Math.max(1, slot - options.barGap);
  const perSeriesSlot = availableBarSlot / Math.max(1, seriesCount);
  const barThickness = Math.max(1, perSeriesSlot * Math.max(20, Math.min(100, options.barWidth)) / 100);
  const stagger = Math.min(0.45, 0.6 / Math.max(1, count * seriesCount));
  const growthSpan = Math.max(0.1, 1 - stagger * Math.max(0, count * seriesCount - 1));
  const zeroPosition = horizontal
    ? plotLeft + plotWidth * scale(0)
    : plotTop + plotHeight * (1 - scale(0));
  const labelsStep = Math.max(1, Math.ceil(62 / Math.max(1, slot)));

  for (let position = 0; position < count; position++) {
    const row = indices[position];
    const categoryLabel = formatCategoryValue(model.category, model.category.values[row]);
    if (position % labelsStep === 0) {
      context.globalAlpha = 0.85;
      context.fillStyle = options.foreground;
      if (horizontal) {
        context.textAlign = "right";
        context.fillText(
          fitText(context, categoryLabel, Math.max(1, plotLeft - 12)),
          plotLeft - 8,
          plotTop + position * slot + slot / 2,
        );
      } else {
        context.textAlign = "center";
        context.fillText(
          fitText(context, categoryLabel, Math.max(1, slot * labelsStep - 4)),
          plotLeft + position * slot + slot / 2,
          height - 15,
        );
      }
    }
    for (let seriesIndex = 0; seriesIndex < seriesCount; seriesIndex++) {
      const item = model.series[seriesIndex];
      const value = item.values[row];
      if (!Number.isFinite(value)) continue;
      const drawIndex = position * seriesCount + seriesIndex;
      const localProgress = Math.max(0, Math.min(
        1,
        (options.progress - drawIndex * stagger) / growthSpan,
      ));
      if (localProgress <= 0) continue;

      const base = horizontal ? zeroPosition : zeroPosition;
      const animatedValue = value * localProgress;
      const valuePosition = horizontal
        ? plotLeft + plotWidth * scale(animatedValue)
        : plotTop + plotHeight * (1 - scale(animatedValue));
      const slotStart = horizontal ? plotTop + position * slot : plotLeft + position * slot;
      const seriesStart = slotStart + seriesIndex * perSeriesSlot + (perSeriesSlot - barThickness) / 2;
      const selectedDim = options.selected.size > 0 && !options.selected.has(row);
      context.fillStyle = options.colors[seriesIndex % options.colors.length] ?? "#2f6fed";
      context.globalAlpha = (selectedDim ? 0.24 : 1) * (options.hasHighlights ? 0.24 : 1);
      if (horizontal) {
        context.fillRect(
          Math.min(base, valuePosition),
          seriesStart,
          Math.max(1, Math.abs(valuePosition - base)),
          barThickness,
        );
      } else {
        context.fillRect(
          seriesStart,
          Math.min(base, valuePosition),
          barThickness,
          Math.max(1, Math.abs(valuePosition - base)),
        );
      }
      context.globalAlpha = 1;

      const highlight = item.highlights?.[row];
      if (typeof highlight === "number" && Number.isFinite(highlight)) {
        const highlightPosition = horizontal
          ? plotLeft + plotWidth * scale(highlight)
          : plotTop + plotHeight * (1 - scale(highlight));
        context.fillStyle = options.highlightColor;
        if (horizontal) {
          context.fillRect(
            Math.min(base, highlightPosition),
            seriesStart,
            Math.max(1, Math.abs(highlightPosition - base)),
            barThickness,
          );
        } else {
          context.fillRect(
            seriesStart,
            Math.min(base, highlightPosition),
            barThickness,
            Math.max(1, Math.abs(highlightPosition - base)),
          );
        }
      }

      if (options.showDataLabels && slot >= 18) {
        context.fillStyle = options.foreground;
        const label = options.formatValue(value);
        if (horizontal) {
          const isInside = options.dataLabelPosition !== "outsideEnd";
          const labelX = isInside
            ? Math.min(valuePosition, base) + Math.abs(valuePosition - base) / 2
            : value >= 0 ? valuePosition + 4 : valuePosition - 4;
          const align: CanvasTextAlign = isInside
            ? "center"
            : value >= 0 ? "left" : "right";
          drawDataLabel(
            context,
            label,
            labelX,
            seriesStart + barThickness / 2,
            options,
            plotWidth,
            align,
          );
        } else {
          const isInside = options.dataLabelPosition !== "outsideEnd";
          const labelY = options.dataLabelPosition === "center"
            ? Math.min(valuePosition, base) + Math.abs(valuePosition - base) / 2
            : isInside
              ? value >= 0 ? valuePosition + options.dataLabelFontSize : valuePosition - options.dataLabelFontSize
              : value >= 0 ? valuePosition - options.dataLabelFontSize : valuePosition + options.dataLabelFontSize;
          drawDataLabel(
            context,
            label,
            seriesStart + barThickness / 2,
            labelY,
            options,
            Math.max(1, perSeriesSlot - 2),
            "center",
          );
        }
      }
    }
  }

  if (options.showLegend && seriesCount > 1) {
    let legendX = Math.max(12, width - RIGHT - 140);
    context.font = `11px ${options.fontFamily}`;
    context.textAlign = "left";
    for (let index = 0; index < seriesCount; index++) {
      context.fillStyle = options.colors[index % options.colors.length] ?? "#2f6fed";
      context.fillRect(legendX, 34, 9, 9);
      context.fillStyle = options.foreground;
      const label = fitText(context, model.series[index].name, Math.max(24, width - legendX - RIGHT - 16));
      context.fillText(label, legendX + 14, 39);
      legendX += 22 + context.measureText(label).width;
      if (legendX > width - 70) break;
    }
  }

  context.globalAlpha = 1;
  return layout;
}
