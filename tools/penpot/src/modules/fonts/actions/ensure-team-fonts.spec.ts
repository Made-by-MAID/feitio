import { describe, expect, test } from 'bun:test';
import { inMemoryRpc } from '../../rpc/actions/in-memory-rpc.ts';
import { ensureTeamFonts } from './ensure-team-fonts.ts';

const fontsDir = `${import.meta.dir}/../../../../../../packages/core/fonts`;
const bold = {
  family: 'Alegreya Sans',
  weight: 700,
  style: 'normal' as const,
  file: 'alegreya-sans-latin-700-normal.woff2',
};
const medium = { ...bold, weight: 500 };

describe('ensureTeamFonts', () => {
  test('uploads only the faces the team lacks, into the family it already has', async () => {
    const rpc = inMemoryRpc({
      'get-font-variants': () => [
        { fontId: 'fam-1', fontFamily: 'Alegreya Sans', fontWeight: 500, fontStyle: 'normal' },
      ],
      'create-upload-session': () => ({ sessionId: 'session-1' }),
      'upload-chunk': () => ({}),
      'create-font-variant': () => ({}),
    });
    const ids = await ensureTeamFonts(rpc, 'team', fontsDir, [medium, bold]);
    expect(ids).toEqual(new Map([['Alegreya Sans', 'custom-fam-1']]));
    expect(rpc.calls.map((c) => c.method)).toEqual([
      'get-font-variants',
      'create-upload-session',
      'upload-chunk',
      'create-font-variant',
    ]);
    expect(rpc.calls[2]?.params).toEqual({
      'session-id': 'session-1',
      index: '0',
      file: bold.file,
    });
    expect(rpc.calls[3]?.params).toEqual({
      teamId: 'team',
      fontId: 'fam-1',
      fontFamily: 'Alegreya Sans',
      fontWeight: 700,
      fontStyle: 'normal',
      uploads: { 'font/woff2': 'session-1' },
    });
  });

  test('a new family gets a stable id of its own', async () => {
    const rpc = inMemoryRpc({
      'get-font-variants': () => [],
      'create-upload-session': () => ({ sessionId: 's' }),
      'upload-chunk': () => ({}),
      'create-font-variant': () => ({}),
    });
    const first = await ensureTeamFonts(rpc, 'team', fontsDir, [bold]);
    expect(first.get('Alegreya Sans')).toMatch(/^custom-[0-9a-f-]{36}$/);
    expect(await ensureTeamFonts(rpc, 'team', fontsDir, [bold])).toEqual(first);
  });
});
