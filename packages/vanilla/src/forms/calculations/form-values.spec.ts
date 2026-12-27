import { expect, test } from 'bun:test';
import { limitCount, matchesFilter, plainText, togglePeriod } from './form-values.ts';

test('AM and PM swap', () => {
  expect(togglePeriod('AM')).toBe('PM');
  expect(togglePeriod(' pm ')).toBe('AM');
});

test('the filter ignores accents, case and the order of the words', () => {
  expect(plainText('Ação')).toBe('acao');
  expect(matchesFilter('Regar as plantas', 'plantas regar')).toBe(true);
  expect(matchesFilter('Relatório do mês', 'relatorio')).toBe(true);
  expect(matchesFilter('Backup semanal', 'mensal')).toBe(false);
  expect(matchesFilter('Backup', '   ')).toBe(true);
});

test('a limit counts what is written, and past it how many are too many, never cutting', () => {
  expect(limitCount('', 10, 'a mais')).toEqual({ text: '0 / 10', over: false });
  expect(limitCount('Olá', 3, 'a mais')).toEqual({ text: '3 / 3', over: false });
  expect(limitCount('Olá, mundo', 3, 'too many')).toEqual({ text: '7 too many', over: true });
  // A character is a code point: an emoji counts once.
  expect(limitCount('🙂🙂', 2, 'a mais')).toEqual({ text: '2 / 2', over: false });
});
