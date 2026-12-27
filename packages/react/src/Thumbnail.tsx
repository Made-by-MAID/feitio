import { fileTypeLabel } from '@feitio/vanilla/files/source';
import type { ReactElement } from 'react';

export interface ThumbnailProps {
  /** The file's name: its type when there is no picture, and the name of a link or button. */
  name: string;
  src?: string;
  /** What the picture shows. The name when not given. */
  alt?: string;
  type?: string;
  size?: 'small' | 'large';
  /** A link to the file. */
  href?: string;
  /** The id of a Dialog it opens (data-open-dialog). */
  opens?: string;
  /** Next to the file's name: hidden from screen readers. */
  decorative?: boolean;
  /** For a button (opens): what a click does besides opening the Dialog. */
  onClick?: () => void;
}

/** Thumbnail: a small look at a file, the picture cropped to its box, or its type. */
export function Thumbnail({
  name,
  src,
  alt,
  type,
  size,
  href,
  opens,
  decorative = false,
  onClick,
}: ThumbnailProps): ReactElement {
  const Tag = href ? 'a' : opens ? 'button' : 'span';
  const named = Boolean(href || opens) && !(src && alt);
  return (
    <Tag
      className="feitio-thumbnail"
      href={href}
      type={Tag === 'button' ? 'button' : undefined}
      data-open-dialog={opens}
      data-size={size}
      aria-hidden={decorative ? 'true' : undefined}
      onClick={Tag === 'button' ? onClick : undefined}
    >
      {src ? (
        <img src={src} alt={decorative ? '' : (alt ?? name)} loading="lazy" decoding="async" />
      ) : (
        <span className="type" aria-hidden={named ? 'true' : undefined}>
          {fileTypeLabel(name, type)}
        </span>
      )}
      {named && <span className="feitio-visually-hidden">{name}</span>}
    </Tag>
  );
}
