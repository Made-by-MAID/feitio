/**
 * A Penpot shape as `add-obj` takes it over the JSON RPC API (camelCase keys; the server turns them into
 * its kebab-case keywords). Only the attributes this toolkit writes are typed.
 */
export type Shape = Record<string, unknown> & {
  readonly id: string;
  readonly name: string;
  readonly type: 'frame' | 'text' | 'path' | 'circle' | 'rect';
  readonly parentId: string;
  readonly frameId: string;
};

/** A change of the `update-file` RPC: `{ type: 'add-obj', ... }` and the rest. */
export type Change = Record<string, unknown> & { readonly type: string };

/** The id Penpot gives the root of every page. */
export const rootId = '00000000-0000-0000-0000-000000000000';

/** What turning a design into shapes needs to know about the library around it. */
import type { TextMetrics } from '../calculations/position-data.ts';

export type ShapeContext = {
  readonly fileId: string;
  /** How to measure texts, to write where their lines are drawn; without it Penpot measures them on open. */
  readonly text?: TextMetrics;
  /** Penpot's font id of each family (`custom-<uuid>` for a team font). */
  readonly fontIds: ReadonlyMap<string, string>;
  /** The id of a shape of this file, from the path of keys to it. */
  readonly shapeId: (path: readonly string[]) => string;
  /** The id of a shape of any file of the library (an instance's main may live in another file). */
  readonly shapeIdIn: (fileId: string, path: readonly string[]) => string;
  /** The component an instance points to: its id, the file it lives in and the path of its main instance. */
  readonly component: (key: string) => {
    readonly id: string;
    readonly fileId: string;
    readonly mainPath: readonly string[];
  };
};
