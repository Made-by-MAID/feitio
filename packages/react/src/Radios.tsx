import type { ReactElement } from 'react';
import { usePageBehavior } from './actions/use-page-behavior.ts';
import { wireForms } from './actions/wire.ts';
import { Details } from './Details.tsx';
import { Tag } from './Tag.tsx';

export interface RadiosFollowUp {
  legend: string;
  name: string;
  options: string[];
  value?: string;
  /** In a row, the button that picks the card ("Escolher o texto B"). */
  pickLabel?: string;
  onChange?: (value: string) => void;
}

export interface RadiosCard {
  value: string;
  label: string;
  description?: string;
  /** A short fact on the right of the header, like "192 palavras". */
  meta?: string;
  tags?: { text: string; status?: 'ok' | 'warn' | 'error'; variant?: 'plain' }[];
  /** The text to read; a blank line starts a new paragraph. */
  text?: string;
  /** The whole text, opened by its summary ("Ler o texto todo"). */
  more?: { summary: string; text: string };
  disabled?: boolean;
  followUp?: RadiosFollowUp;
}

export interface RadiosProps {
  legend: string;
  name: string;
  options: (string | RadiosCard)[];
  value?: string;
  disabled?: boolean;
  /** "inline" puts short options (or cards) side by side; "row" lays cards as rows. */
  layout?: 'stack' | 'inline' | 'row';
  /** card: each option is a card to read before picking. */
  appearance?: 'card';
  sprite?: string;
  onChange?: (value: string) => void;
}

function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function Text({ text }: { text: string }): ReactElement {
  return (
    <div className="text">
      {paragraphs(text).map((p) => (
        <p key={p}>{p}</p>
      ))}
    </div>
  );
}

/**
 * Radios: one answer out of a few, all of them in sight. As cards, each option is something to read
 * before the pick; the picked card is lifted paper, and its follow-up question shows on it alone.
 */
export function Radios({
  legend,
  name,
  options,
  value,
  disabled,
  layout = 'stack',
  appearance,
  sprite,
  onChange,
}: RadiosProps): ReactElement {
  usePageBehavior('feitioForms', wireForms);
  const cards: RadiosCard[] = options.map((o) =>
    typeof o === 'string' ? { value: o, label: o } : o,
  );
  if (appearance !== 'card')
    return (
      <fieldset className="feitio-fieldset" disabled={disabled}>
        <legend className="feitio-label">{legend}</legend>
        <div className="feitio-choices" data-layout={layout === 'inline' ? 'inline' : undefined}>
          {cards.map((o) => (
            <label className="feitio-choice" key={o.value}>
              <input
                type="radio"
                name={name}
                value={o.value}
                defaultChecked={o.value === value}
                onChange={onChange && (() => onChange(o.value))}
              />
              {o.label}
            </label>
          ))}
        </div>
      </fieldset>
    );
  return (
    <fieldset className="feitio-fieldset" disabled={disabled}>
      <legend className="feitio-label">{legend}</legend>
      <div
        className="feitio-choices"
        data-appearance="card"
        data-layout={layout === 'stack' ? undefined : layout}
      >
        {cards.map((o) => (
          <div className="feitio-choice-card" key={o.value}>
            <label className="head">
              <input
                type="radio"
                name={name}
                value={o.value}
                defaultChecked={o.value === value}
                disabled={o.disabled}
                onChange={onChange && (() => onChange(o.value))}
              />
              <span>
                <span className="name">{o.label}</span>
                {o.description && <span className="description">{o.description}</span>}
              </span>
              {o.meta && <span className="meta">{o.meta}</span>}
            </label>
            {(o.tags?.length || o.text || o.more) && (
              <div className="body">
                {o.tags?.length ? (
                  <span className="tags">
                    {o.tags.map((t) => (
                      <Tag
                        key={t.text}
                        status={t.status}
                        variant={t.variant}
                        size="small"
                        sprite={sprite}
                      >
                        {t.text}
                      </Tag>
                    ))}
                  </span>
                ) : null}
                {o.text && <Text text={o.text} />}
                {o.more && (
                  <Details summary={o.more.summary} sprite={sprite}>
                    <Text text={o.more.text} />
                  </Details>
                )}
              </div>
            )}
            {o.followUp && (
              <div className="follow">
                <Radios
                  legend={o.followUp.legend}
                  name={o.followUp.name}
                  options={o.followUp.options}
                  value={o.followUp.value}
                  onChange={o.followUp.onChange}
                />
                {layout === 'row' && (
                  <div className="preview">
                    <p className="feitio-label">{o.followUp.legend}</p>
                    <ol>
                      {o.followUp.options.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ol>
                    {o.followUp.pickLabel && !o.disabled && (
                      <button
                        type="button"
                        className="feitio-button"
                        data-size="small"
                        data-pick=""
                      >
                        {o.followUp.pickLabel}
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </fieldset>
  );
}
