import { describe, expect, test } from 'bun:test';
import { inMemoryRpc } from '../../rpc/actions/in-memory-rpc.ts';
import { ensureTeamFonts, fullFontMark } from './ensure-team-fonts.ts';

const fontsDir = `${import.meta.dir}/../../../../fonts`;
const bold = {
  family: 'Alegreya Sans',
  weight: 700,
  style: 'normal' as const,
  file: 'alegreya-sans-700-normal.woff2',
};
const medium = { ...bold, weight: 500, file: 'alegreya-sans-500-normal.woff2' };

function rpcWith(variants: unknown[]) {
  return inMemoryRpc({
    'get-font-variants': () => variants,
    'delete-font-variant': () => ({}),
    'create-upload-session': () => ({ sessionId: 'session-1' }),
    'upload-chunk': () => ({}),
    'create-font-variant': () => ({}),
  });
}

describe('ensureTeamFonts', () => {
  test('keeps what it uploaded, replaces an older upload of a face in the same family', async () => {
    const rpc = rpcWith([
      {
        id: 'v1',
        fontId: 'fam-1',
        fontFamily: 'Alegreya Sans',
        fontWeight: 500,
        fontStyle: 'normal',
        variantName: fullFontMark,
      },
      {
        id: 'v2',
        fontId: 'fam-1',
        fontFamily: 'Alegreya Sans',
        fontWeight: 700,
        fontStyle: 'normal',
        variantName: null,
      },
    ]);
    const ids = await ensureTeamFonts(rpc, 'team', fontsDir, [medium, bold]);
    expect(ids).toEqual(new Map([['Alegreya Sans', 'custom-fam-1']]));
    expect(rpc.calls.map((c) => c.method)).toEqual([
      'get-font-variants',
      'delete-font-variant',
      'create-upload-session',
      'upload-chunk',
      'create-font-variant',
    ]);
    expect(rpc.calls[1]?.params).toEqual({ teamId: 'team', id: 'v2' });
    expect(rpc.calls[3]?.params).toEqual({
      'session-id': 'session-1',
      index: '0',
      file: bold.file,
    });
    expect(rpc.calls[4]?.params).toEqual({
      teamId: 'team',
      fontId: 'fam-1',
      fontFamily: 'Alegreya Sans',
      fontWeight: 700,
      fontStyle: 'normal',
      variantName: fullFontMark,
      uploads: { 'font/woff2': 'session-1' },
    });
  });

  test('a new family gets a stable id of its own', async () => {
    const first = await ensureTeamFonts(rpcWith([]), 'team', fontsDir, [bold]);
    expect(first.get('Alegreya Sans')).toMatch(/^custom-[0-9a-f-]{36}$/);
    expect(await ensureTeamFonts(rpcWith([]), 'team', fontsDir, [bold])).toEqual(first);
  });
});
