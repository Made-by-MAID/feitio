import type { ComponentDefinition } from '../../modules/catalog/data/component-definition.ts';
import { activityListComponent } from './activity-list.ts';
import { attachmentListComponent } from './attachment-list.ts';
import { avatarComponent } from './avatar.ts';
import { chatThreadComponent } from './chat-thread.ts';
import { dataTableComponent } from './data-table.ts';
import { diffViewComponent } from './diff-view.ts';
import { filePreviewComponent } from './file-preview.ts';
import { kanbanComponent } from './kanban.ts';
import { paginationComponent } from './pagination.ts';
import { scheduleCalendarComponent } from './schedule-calendar.ts';
import { statusDotComponent } from './status-dot.ts';
import { stepperComponent } from './stepper.ts';
import { summaryListComponent } from './summary-list.ts';
import { tableComponent } from './table.ts';
import { taskListComponent } from './task-list.ts';
import { thumbnailComponent } from './thumbnail.ts';
import { timestampComponent } from './timestamp.ts';

/** The components drawn so far for this file: one line per component, in any order (the file's list sets the order). */
export const definitions: readonly ComponentDefinition[] = [
  statusDotComponent,
  avatarComponent,
  timestampComponent,
  thumbnailComponent,
  paginationComponent,
  stepperComponent,
  summaryListComponent,
  taskListComponent,
  attachmentListComponent,
  filePreviewComponent,
  activityListComponent,
  tableComponent,
  dataTableComponent,
  diffViewComponent,
  chatThreadComponent,
  kanbanComponent,
  scheduleCalendarComponent,
];
