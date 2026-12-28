import type { ComponentDefinition } from '../../modules/catalog/data/component-definition.ts';
import { emptyStateComponent } from './empty-state.ts';
import { errorMessageComponent } from './error-message.ts';
import { errorSummaryComponent } from './error-summary.ts';
import { noticeComponent } from './notice.ts';
import { skeletonComponent } from './skeleton.ts';
import { statusOverlayComponent } from './status-overlay.ts';
import { tagComponent } from './tag.ts';
import { toastComponent } from './toast.ts';

/** The components drawn so far for this file: one line per component, in any order (the file's list sets the order). */
export const definitions: readonly ComponentDefinition[] = [
  noticeComponent,
  tagComponent,
  errorMessageComponent,
  errorSummaryComponent,
  toastComponent,
  emptyStateComponent,
  skeletonComponent,
  statusOverlayComponent,
];
