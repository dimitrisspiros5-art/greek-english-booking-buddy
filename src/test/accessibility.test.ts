import { describe, expect, it } from 'vitest';
import { changeTextSize, textScales } from '@/lib/accessibility';

describe('Text size controls', () => {
  it('increases and decreases text size within supported levels', () => {
    expect(textScales[changeTextSize(0, 1)]).toBe(1.125);
    expect(textScales[changeTextSize(2, -1)]).toBe(1.125);
  });
  it('keeps the default and largest sizes bounded', () => {
    expect(textScales[changeTextSize(0, -1)]).toBe(1);
    expect(textScales[changeTextSize(2, 1)]).toBe(1.25);
  });
});