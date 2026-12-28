import { join } from 'node:path';
import type { DraftComponent } from '../data/component-doc.ts';

/** Every component page of Feitio's docs: drafts.json, then each file of drafts/, in name order. */
export async function loadDrafts(contentDir: string): Promise<DraftComponent[]> {
  const first = (await Bun.file(join(contentDir, 'drafts.json')).json()) as DraftComponent[];
  const files = [...new Bun.Glob('*.json').scanSync(join(contentDir, 'drafts'))].sort();
  const more = await Promise.all(
    files.map((f) => Bun.file(join(contentDir, 'drafts', f)).json() as Promise<DraftComponent[]>),
  );
  return [...first, ...more.flat()];
}
