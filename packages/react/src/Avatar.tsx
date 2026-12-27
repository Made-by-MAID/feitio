import { initials } from '@feitio/vanilla/status/source';
import type { ReactElement } from 'react';

export interface AvatarProps {
  name: string;
  src?: string;
  size?: 'small' | 'large';
  /** ink: MAID's dark seal; system: a routine, with a dashed line. */
  variant?: 'ink' | 'system';
  /** The name is written beside it: the avatar says nothing to a screen reader. */
  decorative?: boolean;
}

/** Avatar: a photo or the initials; decorative next to a name, an image named by it alone. */
export function Avatar({
  name,
  src,
  size,
  variant,
  decorative = false,
}: AvatarProps): ReactElement {
  return (
    // biome-ignore lint/a11y/useAriaPropsSupportedByRole: aria-label goes only with role img; decorative, neither is set.
    <span
      className="feitio-avatar"
      data-size={size}
      data-variant={variant}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : name}
      aria-hidden={decorative ? 'true' : undefined}
    >
      <span className="initials">{variant === 'system' ? '·' : initials(name)}</span>
      {src && <img src={src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" />}
    </span>
  );
}
