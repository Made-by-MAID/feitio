import { expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { countLimit } from './count-limit.ts';

function field(html: string): { area: HTMLTextAreaElement; count: HTMLElement } {
  const window = new Window();
  window.document.body.innerHTML = html;
  return {
    area: window.document.querySelector('textarea') as unknown as HTMLTextAreaElement,
    count: window.document.querySelector('.feitio-textarea-count') as unknown as HTMLElement,
  };
}

test('the counter follows the text and, past the limit, marks the field invalid, then clears it', () => {
  const { area, count } = field(
    '<textarea id="t" data-limit="5" data-over-label="too many" aria-describedby="t-count"></textarea><span class="feitio-textarea-count" id="t-count" aria-live="polite">0 / 5</span>',
  );
  area.value = 'Hello';
  countLimit(area);
  expect(count.textContent).toBe('5 / 5');
  expect(area.getAttribute('aria-invalid')).toBeNull();
  area.value = 'Hello, world';
  countLimit(area);
  expect(count.textContent).toBe('7 too many');
  expect(count.dataset.over).toBe('');
  expect(area.getAttribute('aria-invalid')).toBe('true');
  expect(area.value).toBe('Hello, world');
  area.value = 'Hi';
  countLimit(area);
  expect(count.textContent).toBe('2 / 5');
  expect(count.dataset.over).toBeUndefined();
  expect(area.getAttribute('aria-invalid')).toBeNull();
});

test('a field invalid for another reason stays invalid under the limit', () => {
  const { area } = field(
    '<textarea id="t" data-limit="5" data-invalid aria-invalid="true"></textarea><span class="feitio-textarea-count" id="t-count">0 / 5</span>',
  );
  area.value = 'Hi';
  countLimit(area);
  expect(area.getAttribute('aria-invalid')).toBe('true');
});

test('the Portuguese words by default, and nothing to do without a counter or a limit', () => {
  const { area, count } = field(
    '<textarea id="t" data-limit="1"></textarea><span class="feitio-textarea-count" id="t-count"></span>',
  );
  area.value = 'abc';
  countLimit(area);
  expect(count.textContent).toBe('2 a mais');
  const alone = field('<textarea id="u" data-limit="1"></textarea>');
  alone.area.value = 'abc';
  countLimit(alone.area);
  expect(alone.area.getAttribute('aria-invalid')).toBeNull();
  const free = field(
    '<textarea id="v"></textarea><span class="feitio-textarea-count" id="v-count">x</span>',
  );
  countLimit(free.area);
  expect(free.count.textContent).toBe('x');
});
