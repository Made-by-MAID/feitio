import { markdownHtml } from '@feitio/vanilla/text/source';
import type { ReactElement } from 'react';

export interface RichTextViewProps {
  /** The text, as Markdown. */
  value: string;
  /** plain: no paper of its own, for text inside a block or a message. */
  variant?: 'plain';
}

/**
 * RichTextView: Markdown shown for reading, the same text a RichTextEditor writes, and nothing more:
 * HTML stays text, and no script or picture from another site gets in.
 */
export function RichTextView({ value, variant }: RichTextViewProps): ReactElement {
  return (
    <div
      className="feitio-rich-text feitio-rich-text-view"
      data-variant={variant}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: markdownHtml escapes every text and keeps only safe links.
      dangerouslySetInnerHTML={{ __html: markdownHtml(value) }}
    />
  );
}
