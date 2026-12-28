import { describe, expect, test } from 'bun:test';
import { wrapText } from './wrap-text.ts';

// Every character is 10px wide.
function measure(text: string): number {
  return text.length * 10;
}

describe('wrapText', () => {
  test('one line when it fits', () => {
    expect(wrapText('ab cd', 100, measure)).toEqual(['ab cd']);
  });

  test('breaks between words, greedily, keeping the space out of the measure', () => {
    expect(wrapText('ab cd ef', 50, measure)).toEqual(['ab cd', 'ef']);
    expect(wrapText('ab cd ef', 40, measure)).toEqual(['ab', 'cd', 'ef']);
  });

  test('a word longer than the width stays whole on its own line', () => {
    expect(wrapText('abcdefgh ij', 30, measure)).toEqual(['abcdefgh', 'ij']);
  });

  test('keeps the line breaks of the text', () => {
    expect(wrapText('ab\ncd', 100, measure)).toEqual(['ab', 'cd']);
  });
});
