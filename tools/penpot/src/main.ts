import { homedir } from 'node:os';
import { join } from 'node:path';
import { compareLibrary } from './flows/compare-library.ts';
import { syncLibrary } from './flows/sync-library.ts';
import { createHttpRpc } from './modules/rpc/actions/create-http-rpc.ts';

const config = {
  penpot: process.env.PENPOT_URL ?? 'http://127.0.0.1:9001',
  tokenFile: process.env.PENPOT_TOKEN_FILE ?? join(homedir(), '.config', 'penpot-claude-token'),
  feitioCore:
    process.env.FEITIO_CORE ??
    join(homedir(), 'Documents', 'dev', 'agentes', 'feitio', 'packages', 'core'),
  teamId: process.env.PENPOT_TEAM_ID ?? '08ad2161-b177-804a-8009-29bcc4c424b3',
  projectId: process.env.PENPOT_PROJECT_ID ?? '08ad2161-b177-804a-8009-29bcc4c762f5',
  fileName: process.env.PENPOT_FILE_NAME ?? 'Feitio',
  publicUrl: process.env.PENPOT_PUBLIC_URL ?? 'https://henriques-mac-mini.tail0d3645.ts.net:9001',
  chrome: process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  out: process.env.OUT ?? join(process.cwd(), 'out', 'compare'),
};

const rpc = createHttpRpc(config.penpot, config.tokenFile);
const [command] = process.argv.slice(2);

if (command === 'sync') {
  const { fileId } = await syncLibrary({ rpc, ...config, log: (line) => console.log(line) });
  console.log(`${config.publicUrl}/#/workspace?team-id=${config.teamId}&file-id=${fileId}`);
} else if (command === 'compare') {
  const files = (
    await rpc.call<{ id: string; name: string }[]>('get-project-files', {
      projectId: config.projectId,
    })
  ).filter((f) => f.name === config.fileName);
  if (files.length !== 1)
    throw new Error(`expected one file named ${config.fileName}, found ${files.length}`);
  const pages = await compareLibrary({
    rpc,
    ...config,
    fileId: (files[0] as { id: string }).id,
    log: (line) => console.log(line),
  });
  console.log(pages.join('\n'));
} else {
  console.error('usage: bun src/main.ts sync | compare');
  process.exit(1);
}
