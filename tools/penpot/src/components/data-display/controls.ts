import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { buttonSet } from '../actions-inputs/button.ts';
import { tagSet } from '../feedback-status/tag.ts';
import { lineRoom } from './parts.ts';

/** A drawn component with its words changed, its outer line given its room in the flow. */
function reworded(theme: Theme, design: FrameNode, word: string): FrameNode {
  return {
    ...design,
    children: design.children.map(
      (c): DesignNode => (c.kind === 'text' ? { ...c, text: word } : c),
    ),
    margin: lineRoom(theme.num('border.width').value),
  };
}

/** Feitio's Button, default and small unless said, with its own word. */
export function smallButton(
  theme: Theme,
  check: Icon,
  word: string,
  size = 'small',
  variant = 'default',
): FrameNode {
  const button = buttonSet(theme, check).variants.find(
    (v) => v.props.join() === `${variant},${size},no,default`,
  )?.design as FrameNode;
  return reworded(theme, button, word);
}

/** Feitio's medium Tag of a status (info, ok, warn, error) with its own word. */
export function statusTag(
  theme: Theme,
  icons: ReadonlyMap<string, Icon>,
  status: string,
  word: string,
): FrameNode {
  const tag = tagSet(theme, icons).variants.find(
    (v) => v.props.join() === `${status},medium,no,default`,
  )?.design as FrameNode;
  return reworded(theme, tag, word);
}
