import { expect, test } from 'bun:test';
import { join } from 'node:path';
import base from '../../tokens/base.tokens.json';
import { readTextFile } from '../tokens/actions/read-text-file.ts';
import { flattenTokens } from '../tokens/calculations/flatten-tokens.ts';
import type { TokenGroup } from '../tokens/data/token.ts';
import { definedVariables, usedVariables } from './calculations/css-variables.ts';
import { hiddenOpenStates } from './calculations/hidden-open-states.ts';

const cssFolder = join(import.meta.dir, '..', '..', 'css');

test('the base reads no Feitio variable that the tokens or the base do not declare', async () => {
  const tokens = (await readTextFile(join(cssFolder, 'tokens.css'))) ?? '';
  const base = (await readTextFile(join(cssFolder, 'base.css'))) ?? '';
  const declared = new Set([...definedVariables(tokens), ...definedVariables(base)]);
  const unknown = [...usedVariables(base)].filter((name) => !declared.has(name));
  expect(unknown).toEqual([]);
});

test('the components read no Feitio variable that the tokens or the base do not declare', async () => {
  const tokens = (await readTextFile(join(cssFolder, 'tokens.css'))) ?? '';
  const base = (await readTextFile(join(cssFolder, 'base.css'))) ?? '';
  const components = (await readTextFile(join(cssFolder, 'components.css'))) ?? '';
  const declared = new Set([
    ...definedVariables(tokens),
    ...definedVariables(base),
    '--notice-p',
    '--feitio-gap',
    '--feitio-grid-min',
    '--feitio-masonry-min',
    '--feitio-masonry-max',
    '--feitio-kanban-col',
    '--feitio-kanban-col-empty',
    '--feitio-kanban-tab',
    '--feitio-schedule-weekend',
    '--feitio-filter-debounce',
    '--feitio-scroll-fade-bleed',
    '--feitio-scroll-fade-to',
    // Set by the page for a Skeleton in a box narrower than its minimum.
    '--feitio-skeleton-min',
    // Set by the page for an AppShell under a banner or inside a page.
    '--feitio-app-min',
    // The time a Toast has run, set by its behavior.
    '--toast-p',
    // Set by the page for a ToastStack under a taller header.
    '--feitio-toasts-top',
    // A Tree row's depth, from its aria-level.
    '--tree-level',
    // An InfoTip bubble's point: its height, and where it sits (set by its behavior).
    '--tip-gap',
    '--tip-arrow',
  ]);
  const unknown = [...usedVariables(components)].filter((name) => !declared.has(name));
  expect(unknown).toEqual([]);
});

test('no open state of a component is left invisible: opacity 0 only where an entry starts', async () => {
  const components = (await readTextFile(join(cssFolder, 'components.css'))) ?? '';
  expect(hiddenOpenStates(components)).toEqual([]);
});

test('every text style has its class in the base, and every class in the base is a text style', async () => {
  const css = (await readTextFile(join(cssFolder, 'base.css'))) ?? '';
  const styles = flattenTokens(base as unknown as TokenGroup)
    .filter((token) => token.type === 'typography')
    .map((token) => token.path.slice(1).join('-'));
  const classes = [
    ...css.matchAll(
      /\.feitio-typography-([a-z0-9-]+) \{\n\s+font: var\(--feitio-typography-([a-z0-9-]+)\);/g,
    ),
  ]
    .filter((match) => match[1] === match[2])
    .map((match) => match[1]);
  const named = [...css.matchAll(/\.feitio-typography-([a-z0-9-]+)/g)].map((match) => match[1]);
  expect(classes).toEqual(styles);
  expect(named).toEqual(styles);
});
