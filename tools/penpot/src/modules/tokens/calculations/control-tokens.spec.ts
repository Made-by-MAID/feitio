import { describe, expect, test } from 'bun:test';
import { controlTokens } from './control-tokens.ts';

const css = `
@layer feitio.base {
  :root {
    --feitio-radius: var(--feitio-radius-top-left);
    /* comfortable */
    --feitio-control-padding-block: 0.75rem;
    --feitio-control-min-size: 44px;
  }
  [data-density="compact"] {
    --feitio-control-padding-block: 0.45rem;
  }
}`;

describe('controlTokens', () => {
  test("reads the controls' sizes of the default density from base.css", () => {
    expect(controlTokens(css)).toEqual([
      {
        name: 'control.padding-block',
        type: 'spacing',
        value: '0.75rem',
        description: 'From --feitio-control-padding-block in base.css (comfortable density).',
      },
      {
        name: 'control.min-size',
        type: 'sizing',
        value: '44px',
        description: 'From --feitio-control-min-size in base.css (comfortable density).',
      },
    ]);
  });

  test('nothing when base.css has no such block', () => {
    expect(controlTokens('a { color: red }')).toEqual([]);
  });
});
