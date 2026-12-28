import type { ComponentDefinition } from '../../modules/catalog/data/component-definition.ts';
import { heatmapComponent } from './heatmap.ts';
import { networkGraphComponent } from './network-graph.ts';
import { progressBarComponent } from './progress-bar.ts';
import { segmentedBarComponent } from './segmented-bar.ts';
import { statCardComponent } from './stat-card.ts';

/** The components drawn so far for this file: one line per component, in any order (the file's list sets the order). */
export const definitions: readonly ComponentDefinition[] = [
  progressBarComponent,
  segmentedBarComponent,
  statCardComponent,
  heatmapComponent,
  networkGraphComponent,
];
