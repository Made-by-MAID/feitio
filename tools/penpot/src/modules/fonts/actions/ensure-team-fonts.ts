import { join } from 'node:path';
import { uuidFromName } from '../../../shared/uuid-from-name.ts';
import type { PenpotRpc } from '../../rpc/data/penpot-rpc.ts';
import type { FontFace } from '../data/font-face.ts';

type Variant = {
  fontId: string;
  fontFamily: string;
  fontWeight: number | string;
  fontStyle: string;
};

/**
 * Makes sure the team has every face as a team font, uploading the missing ones (one chunk each), and
 * answers Penpot's font id of each family (`custom-<uuid>`). Faces already there are left alone.
 */
export async function ensureTeamFonts(
  rpc: PenpotRpc,
  teamId: string,
  fontsDir: string,
  faces: readonly FontFace[],
): Promise<Map<string, string>> {
  const existing = await rpc.call<Variant[]>('get-font-variants', { teamId });
  const familyIds = new Map(existing.map((v) => [v.fontFamily, v.fontId]));
  for (const face of faces) {
    const fontId =
      familyIds.get(face.family) ?? uuidFromName(`feitio-penpot:font:${teamId}:${face.family}`);
    familyIds.set(face.family, fontId);
    const there = existing.some(
      (v) =>
        v.fontFamily === face.family &&
        Number(v.fontWeight) === face.weight &&
        v.fontStyle === face.style,
    );
    if (there) continue;
    const { sessionId } = await rpc.call<{ sessionId: string }>('create-upload-session', {
      totalChunks: 1,
    });
    const bytes = new Uint8Array(await Bun.file(join(fontsDir, face.file)).arrayBuffer());
    await rpc.upload(
      'upload-chunk',
      { 'session-id': sessionId, index: '0' },
      { name: face.file, type: 'font/woff2', bytes },
    );
    await rpc.call('create-font-variant', {
      teamId,
      fontId,
      fontFamily: face.family,
      fontWeight: face.weight,
      fontStyle: face.style,
      uploads: { 'font/woff2': sessionId },
    });
  }
  return new Map([...familyIds].map(([family, id]) => [family, `custom-${id}`]));
}
