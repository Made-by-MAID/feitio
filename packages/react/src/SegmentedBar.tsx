import { barWidth, type SegmentPart, segmentShares } from '@feitio/vanilla/status/source';
import type { ReactElement } from 'react';

export type { SegmentPart } from '@feitio/vanilla/status/source';

export interface SegmentedBarProps {
  /** What the whole is: "Posts por etapa". */
  label: string;
  parts: SegmentPart[];
  /** The name of the parts past the fifth, added up. */
  otherLabel?: string;
  /** The title only for screen readers, when the section around it says it. */
  hideLabel?: boolean;
}

/** SegmentedBar: one whole split in up to five parts, with each part's name, number and share. */
export function SegmentedBar({
  label,
  parts,
  otherLabel = 'Outros',
  hideLabel = false,
}: SegmentedBarProps): ReactElement {
  const shares = segmentShares(parts, otherLabel);
  return (
    <figure className="feitio-segmented-bar">
      <figcaption className={hideLabel ? 'feitio-visually-hidden' : undefined}>{label}</figcaption>
      <span className="rail">
        <svg aria-hidden="true" focusable="false">
          {shares
            .filter((part) => part.share > 0)
            .map((part) => (
              <rect
                key={part.label}
                x={barWidth(part.start)}
                width={barWidth(part.share)}
                height="100%"
                data-tone={part.tone}
              />
            ))}
        </svg>
      </span>
      <ul className="legend">
        {shares.map((part) => (
          <li key={part.label}>
            <span className="key" data-tone={part.tone} />
            {part.label}{' '}
            <span className="number">
              {part.valueText ?? String(part.value)} · {part.percent}%
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
