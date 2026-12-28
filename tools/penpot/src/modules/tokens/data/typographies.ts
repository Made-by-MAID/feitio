import type { PenpotToken } from './token.ts';

/**
 * The text styles Feitio's CSS combines (base.css and components.css), as Penpot typography tokens.
 * Feitio has no composite tokens of its own: these name the combinations its components use.
 * "normal" line height is Alegreya Sans' own (ascent + descent over the em: 1.2); weight 400 of
 * Alegreya Sans is drawn with 500, the lightest weight Feitio ships, as the browser does.
 */
export const typographies: readonly PenpotToken[] = [
  typography(
    'body',
    'text',
    'body',
    'regular',
    '{line-height.text}',
    'Reading text: body, paragraphs.',
  ),
  typography('h1', 'ui', 'h1', 'heavy', '{line-height.heading}', 'Page title (h1).', '-0.88'),
  typography('h2', 'ui', 'h2', 'bold', '{line-height.heading}', 'Section title (h2).'),
  typography(
    'h3',
    'ui',
    'h3',
    'bold',
    '{line-height.heading}',
    'Block title (h3, h4, a LinkCard title).',
  ),
  typography(
    'ui-body',
    'ui',
    'body',
    'medium',
    '1.2',
    'Text you type in: Input, Select; a Checkbox label.',
  ),
  typography('ui-body-bold', 'ui', 'body', 'bold', '1.2', 'Tabs.'),
  typography('ui-small', 'ui', 'small', 'medium', '1.2', 'Hints, Breadcrumbs.'),
  typography(
    'caption',
    'ui',
    'small',
    'medium',
    '{line-height.text}',
    'A LinkCard sentence, Details: small, with room between lines.',
  ),
  typography('ui-small-bold', 'ui', 'small', 'bold', '1.2', 'Buttons and labels.'),
  typography(
    'tag',
    'ui',
    'small',
    'bold',
    '{line-height.heading}',
    'Tags and Notice titles: the tight line.',
  ),
  typography(
    'tag-medium',
    'ui',
    'small',
    'medium',
    '{line-height.heading}',
    'Small and plain Tags, a Notice text.',
  ),
  typography('segmented', 'ui', '0.85rem', 'bold', '1.2', 'SegmentedControl: 0.85rem, bold.'),
];

function typography(
  name: string,
  family: string,
  size: string,
  weight: string,
  lineHeight: string,
  description: string,
  letterSpacing?: string,
): PenpotToken {
  return {
    name: `typography.${name}`,
    type: 'typography',
    value: {
      fontFamily: [`{font.${family}}`],
      fontSize: /^\d/.test(size) ? size : `{font-size.${size}}`,
      fontWeight: `{font-weight.${weight}}`,
      lineHeight,
      ...(letterSpacing === undefined ? {} : { letterSpacing }),
    },
    description,
  };
}
