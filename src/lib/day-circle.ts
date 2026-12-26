/**
 * iOS Calendar–style day number circle class names.
 *
 * - Selected + Today → red filled circle, white text
 * - Selected + not Today → inverted circle (black↔white by theme)
 * - Today (unselected) → red text, no fill
 * - Neither → default text, no circle
 */
export function dayCircleClass(isSelected: boolean, isToday: boolean): string {
  if (isSelected && isToday) return "day-circle-selected-today";
  if (isSelected) return "day-circle-selected";
  if (isToday) return "day-today-text";
  return "";
}

/** True when both lunar + Gregorian lines should use the circle's inherited color. */
export function dayCircleInheritsContrast(isSelected: boolean): boolean {
  return isSelected;
}
