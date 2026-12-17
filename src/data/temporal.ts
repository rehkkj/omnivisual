export interface TemporalComparison {
  current: number;
  previous: number | null;
  absoluteDifference: number | null;
  percentDifference: number | null;
  direction: "up" | "down" | "stable" | "unknown";
}

export function compareTemporal(
  values: Float64Array,
  index: number,
  comparison: string,
): TemporalComparison {
  const current = values[index];
  if (!Number.isFinite(current)) {
    return { current: NaN, previous: null, absoluteDifference: null, percentDifference: null, direction: "unknown" };
  }
  let previousIndex = -1;
  if (comparison === "previous" || comparison === "day") previousIndex = index - 1;
  if (comparison === "week") previousIndex = index - 7;
  if (comparison === "month") previousIndex = index - 30;
  if (comparison === "quarter") previousIndex = index - 90;
  if (comparison === "year" || comparison === "yearAgo") previousIndex = index - 365;
  if (previousIndex < 0 || !Number.isFinite(values[previousIndex])) {
    return { current, previous: null, absoluteDifference: null, percentDifference: null, direction: "unknown" };
  }
  const previous = values[previousIndex];
  const difference = current - previous;
  const percent = previous === 0 ? null : (difference / Math.abs(previous)) * 100;
  return {
    current,
    previous,
    absoluteDifference: difference,
    percentDifference: percent,
    direction: Math.abs(difference) < Number.EPSILON ? "stable" : difference > 0 ? "up" : "down",
  };
}
