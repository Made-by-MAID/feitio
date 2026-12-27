import {
  fillWords,
  TREE_WORDS,
  type TreeChangeDetail,
  type TreeWords,
} from '@feitio/vanilla/tree/source';
import { type ReactElement, useRef, useState } from 'react';
import { useElementBehavior } from './actions/use-element-behavior.ts';
import { useElementEvent } from './actions/use-element-event.ts';
import { wireTree } from './actions/wire.ts';
import { Icon } from './Icon.tsx';

export type { TreeWords };

export interface CheckboxTreeItem {
  value: string;
  text: string;
}

export interface CheckboxTreeGroup {
  id: string;
  text: string;
  items: CheckboxTreeItem[];
  /** Starts open. */
  open?: boolean;
}

export interface CheckboxTreeProps {
  id: string;
  /** The whole set's name (the legend, for screen readers). */
  label: string;
  groups: CheckboxTreeGroup[];
  /** The values checked at first, of every group. */
  value?: string[];
  /** The form field's name, for every item. */
  name?: string;
  words?: Partial<TreeWords>;
  disabled?: boolean;
  sprite?: string;
  /** Every value checked, after each change. */
  onChange?: (values: string[]) => void;
}

/**
 * CheckboxTree: grouped choices. A group's checkbox checks or clears all of it; partly on, it shows a
 * dash and says how many. Groups open and close, and a closed one still says its count. The value is
 * where it starts: the behavior keeps the checks, and says them through onChange.
 */
export function CheckboxTree({
  id,
  label,
  groups,
  value = [],
  name,
  words,
  disabled,
  sprite,
  onChange,
}: CheckboxTreeProps): ReactElement {
  const ref = useRef<HTMLFieldSetElement>(null);
  useElementBehavior(ref, 'tree', wireTree);
  useElementEvent<TreeChangeDetail>(ref, 'feitio-tree-change', (detail) =>
    onChange?.(detail.values),
  );
  const [start] = useState(value);
  const said = { ...TREE_WORDS, ...words };
  return (
    <fieldset className="feitio-tree" id={id} data-count={said.count} disabled={disabled} ref={ref}>
      <legend className="feitio-visually-hidden">{label}</legend>
      {groups.map((g) => {
        const n = g.items.filter((i) => start.includes(i.value)).length;
        const key = `${id}-${g.id}`;
        return (
          <div className="group" key={g.id}>
            <div className="head">
              <label className="feitio-choice">
                <input
                  type="checkbox"
                  data-group=""
                  aria-controls={`${key}-items`}
                  aria-describedby={`${key}-count`}
                  defaultChecked={n > 0 && n === g.items.length}
                  data-mixed={n > 0 && n < g.items.length ? '' : undefined}
                />
                <strong>{g.text}</strong>
              </label>
              <span className="count" id={`${key}-count`}>
                {fillWords(said.count, { n, total: g.items.length })}
              </span>
              <button
                type="button"
                className="toggle"
                aria-expanded={g.open ? 'true' : 'false'}
                aria-controls={`${key}-items`}
              >
                <Icon name="chevron-right" sprite={sprite} />
                <span className="feitio-visually-hidden">
                  {fillWords(said.toggle, { group: g.text })}
                </span>
              </button>
            </div>
            {/* biome-ignore lint/a11y/useSemanticElements: the group's items under its own checkbox; a nested fieldset would need a second legend. */}
            <div
              className="items"
              id={`${key}-items`}
              role="group"
              aria-label={g.text}
              hidden={!g.open}
            >
              {g.items.map((i) => (
                <label className="feitio-choice" key={i.value}>
                  <input
                    type="checkbox"
                    name={name}
                    value={i.value}
                    defaultChecked={start.includes(i.value)}
                  />
                  {i.text}
                </label>
              ))}
            </div>
          </div>
        );
      })}
    </fieldset>
  );
}
