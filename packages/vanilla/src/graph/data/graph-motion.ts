/**
 * How a NetworkGraph moves, in milliseconds and in the graph's own units. The page's reduced motion
 * turns all of it off: every change lands at once.
 */
export const GRAPH_MOTION = {
  /** How quickly the view reaches where it is going: landing in about 200 ms (zoom, Fit, a node in sight). */
  viewLag: 35,
  /** The nodes settling into their places on the first paint, and moving to new ones. */
  settle: 600,
  /** How close to their places the nodes start on the first paint (1 is already there). */
  gather: 0.82,
  /** The highlight of a hover or a pick crossing over from the one before. */
  fade: 150,
  /** How far (in links) a dragged node pulls its neighbours along, and at most how many. */
  dragDepth: 2,
  dragMost: 160,
  /** How quickly a drag cools down after the node is let go: the share of heat kept each step. */
  cool: 0.93,
} as const;

/** The light simulation a drag runs on the dragged node's neighbourhood. */
export interface SpringTuning {
  /** How hard a stretched or squeezed link pulls back, per step. */
  spring: number;
  /** How hard two close nodes push apart, and within what distance. */
  repel: number;
  reach: number;
  /** The share of speed kept from one step to the next. */
  damping: number;
  /** The most a node moves in one step. */
  most: number;
}

export const SPRING_TUNING: SpringTuning = {
  spring: 0.06,
  repel: 300,
  reach: 60,
  damping: 0.72,
  most: 12,
};
