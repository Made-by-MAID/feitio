import type { ComponentDefinition } from '../../modules/catalog/data/component-definition.ts';
import { noticeComponent } from './notice.ts';
import { tagComponent } from './tag.ts';

/** The components drawn so far for this file: one line per component, in any order (the file's list sets the order). */
export const definitions: readonly ComponentDefinition[] = [noticeComponent, tagComponent];
