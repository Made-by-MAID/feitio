import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactElement } from 'react';
import { usePageBehavior } from './actions/use-page-behavior.ts';
import { wireCopies } from './actions/wire.ts';
import { classNames } from './calculations/text.ts';
import { Icon } from './Icon.tsx';

interface Common {
  /** primary is the screen's main action (orange, at most one); danger destroys something. */
  variant?: 'primary' | 'danger';
  size?: 'small' | 'large';
  /** Makes it a copy button: the value it copies. */
  copy?: string;
  /** Makes it a copy button: the id of the element whose text it copies, or selects when it cannot. */
  copyFrom?: string;
  /** What it says once it copied: "Copiado" by default. */
  copiedLabel?: string;
  sprite?: string;
}

export type ButtonProps = Common &
  (
    | (Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> & {
        type?: 'button' | 'submit' | 'reset';
        href?: undefined;
      })
    | (AnchorHTMLAttributes<HTMLAnchorElement> & {
        /** Makes it a link that looks like a button. */
        href: string;
      })
  );

/**
 * Button: an action. With href, a link that looks like one. With copy or copyFrom, it copies a value
 * and says copiedLabel for two seconds (heard too), or selects copyFrom's text when it cannot copy.
 */
export function Button(props: ButtonProps): ReactElement {
  const { variant, size, className, children } = props;
  const classes = classNames('feitio-button', className);
  const copies = props.copy !== undefined || props.copyFrom !== undefined;
  usePageBehavior('feitioCopies', wireCopies);
  if (props.href !== undefined) {
    const {
      variant: _v,
      size: _s,
      className: _c,
      children: _ch,
      copy: _cp,
      copyFrom: _cf,
      copiedLabel: _cl,
      sprite: _sp,
      ...rest
    } = props;
    return (
      <a {...rest} className={classes} data-variant={variant} data-size={size}>
        {children}
      </a>
    );
  }
  const {
    variant: _v,
    size: _s,
    className: _c,
    children: _ch,
    type = 'button',
    copy,
    copyFrom,
    copiedLabel = 'Copiado',
    sprite,
    ...rest
  } = props;
  if (copies)
    return (
      <>
        <button
          {...rest}
          className={classes}
          type={type}
          data-variant={variant}
          data-size={size}
          data-copy={copy}
          data-copy-from={copyFrom}
        >
          <span className="idle">{children}</span>
          <span className="done" hidden>
            <Icon name="check" sprite={sprite} />
            {copiedLabel}
          </span>
        </button>
        <span className="feitio-visually-hidden" role="status" data-copy-status="" />
      </>
    );
  return (
    <button {...rest} className={classes} type={type} data-variant={variant} data-size={size}>
      {children}
    </button>
  );
}
