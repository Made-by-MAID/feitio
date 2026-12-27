import { type ReactElement, useRef } from 'react';
import { useElementBehavior } from './actions/use-element-behavior.ts';
import { wireMenu } from './actions/wire.ts';
import { Icon } from './Icon.tsx';

export interface MenuItem {
  text: string;
  href?: string;
  current?: boolean;
  lang?: string;
  hreflang?: string;
  /** An icon's name, before the text (the current item shows the check instead). */
  icon?: string;
  /** What cannot be undone or leaves (delete, sign out): the error color, last, after a line. */
  danger?: boolean;
  /** For an item without href: what it does. */
  onSelect?: () => void;
}

export interface MenuProps {
  /** What the button says: the current choice, or what the menu is for. */
  label: string;
  /**
   * Words screen readers hear after the label, when it is short ("PT" + ", idioma: Português"). They
   * come after the visible text, never instead of it, so a voice command can still say "PT".
   */
  hint?: string;
  items: MenuItem[];
  id: string;
  size?: 'small';
  /**
   * An icon's name, alone on the button in place of the words and the chevron (a table row's "more"):
   * the label is then the button's name ("More for Pinned versions"), and hint is not used.
   */
  icon?: string;
  sprite?: string;
}

/**
 * Menu: a button that opens a short list of links or actions, moved through with the arrows. Words stay
 * on one line; a danger item goes last, in the error color, after a line. With icon, the button shows only
 * that icon and the label is its name.
 */
export function Menu({ label, hint, items, id, size, icon, sprite }: MenuProps): ReactElement {
  const ref = useRef<HTMLSpanElement>(null);
  useElementBehavior(ref, 'menu', wireMenu);
  return (
    <span className="feitio-menu" ref={ref}>
      {icon ? (
        <button
          type="button"
          className="feitio-button"
          data-size={size}
          data-icon-only=""
          aria-label={label}
          popoverTarget={`${id}-list`}
          aria-haspopup="true"
          aria-expanded="false"
        >
          <Icon name={icon} sprite={sprite} />
        </button>
      ) : (
        <button
          type="button"
          className="feitio-button"
          data-size={size}
          popoverTarget={`${id}-list`}
          aria-haspopup="true"
          aria-expanded="false"
        >
          {label}
          {hint && <span className="feitio-visually-hidden">{hint}</span>}
          <Icon name="chevron-down" sprite={sprite} />
        </button>
      )}
      <ul className="feitio-menu-list" id={`${id}-list`} popover="">
        {items.map((item) =>
          item.href ? (
            <li key={item.text}>
              <a
                href={item.href}
                lang={item.lang}
                hrefLang={item.hreflang}
                aria-current={item.current ? 'true' : undefined}
                data-variant={item.danger ? 'danger' : undefined}
              >
                {item.current ? (
                  <Icon name="check" sprite={sprite} />
                ) : (
                  item.icon && <Icon name={item.icon} sprite={sprite} />
                )}
                <span>{item.text}</span>
              </a>
            </li>
          ) : (
            <li key={item.text}>
              <button
                type="button"
                data-variant={item.danger ? 'danger' : undefined}
                onClick={item.onSelect}
              >
                {item.icon && <Icon name={item.icon} sprite={sprite} />}
                <span>{item.text}</span>
              </button>
            </li>
          ),
        )}
      </ul>
    </span>
  );
}
