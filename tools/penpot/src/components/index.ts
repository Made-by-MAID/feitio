import type { ComponentDefinition } from '../modules/catalog/data/component-definition.ts';
import { definitions as actions_inputs } from './actions-inputs/index.ts';
import { definitions as content_text } from './content-text/index.ts';
import { definitions as data_display } from './data-display/index.ts';
import { definitions as feedback_status } from './feedback-status/index.ts';
import { definitions as foundations } from './foundations/index.ts';
import { definitions as navigation } from './navigation/index.ts';
import { definitions as overlays } from './overlays/index.ts';
import { definitions as visualization } from './visualization/index.ts';

/** Every component drawn for Penpot, by the slug of the library file it belongs to. */
export const definitionsByFile: Readonly<Record<string, readonly ComponentDefinition[]>> = {
  foundations: foundations,
  'actions-inputs': actions_inputs,
  navigation: navigation,
  'feedback-status': feedback_status,
  'data-display': data_display,
  'content-text': content_text,
  overlays: overlays,
  visualization: visualization,
};
