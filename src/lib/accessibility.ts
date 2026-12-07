export const textScales = [1, 1.125, 1.25] as const;
export function changeTextSize(current: number, direction: -1 | 1) {
  return Math.max(0, Math.min(textScales.length - 1, current + direction));
}