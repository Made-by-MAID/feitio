import { fileKind } from '@feitio/vanilla/files/source';
import type { ReactElement } from 'react';

export interface FilePreviewProps {
  src: string;
  name: string;
  type?: string;
  alt?: string;
  /** More about it, after the name: "1080 × 1350". */
  caption?: string;
  /** The size as read, in the download link: "84 KB". */
  size?: string;
  noPreviewLabel?: string;
  downloadLabel?: string;
}

/** FilePreview: the file in the page, a picture or a PDF; anything else offers the download. */
export function FilePreview({
  src,
  name,
  type,
  alt,
  caption,
  size,
  noPreviewLabel = 'não pode ser mostrado aqui',
  downloadLabel = 'Baixar',
}: FilePreviewProps): ReactElement {
  const kind = fileKind(name, type);
  if (kind === 'other')
    return (
      <div className="feitio-file-preview" data-kind="other">
        <strong>
          {name} {noPreviewLabel}
        </strong>
        <a className="feitio-link" href={src} download={name}>
          {downloadLabel} {name}
          {size && ` (${size})`}
        </a>
      </div>
    );
  return (
    <figure className="feitio-file-preview" data-kind={kind}>
      {kind === 'image' ? (
        <img src={src} alt={alt ?? name} loading="lazy" decoding="async" />
      ) : (
        <iframe src={src} title={name} loading="lazy" />
      )}
      <figcaption>{[name, caption].filter(Boolean).join(' · ')}</figcaption>
    </figure>
  );
}
