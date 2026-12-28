import { homedir } from 'node:os';
import { join } from 'node:path';
import { compareLibraries } from './flows/compare-libraries.ts';
import { docImages } from './flows/doc-images.ts';
import { renderCovers } from './flows/render-covers.ts';
import { syncLibraries } from './flows/sync-libraries.ts';
import { createHttpRpc } from './modules/rpc/actions/create-http-rpc.ts';

const repo = join(import.meta.dir, '..', '..', '..');
const config = {
  penpot: process.env.PENPOT_URL ?? 'http://127.0.0.1:9001',
  tokenFile: process.env.PENPOT_TOKEN_FILE ?? join(homedir(), '.config', 'penpot-claude-token'),
  feitioCore: process.env.FEITIO_CORE ?? join(repo, 'packages', 'core'),
  docsContent: join(repo, 'apps', 'docs', 'src', 'content'),
  teamId: process.env.PENPOT_TEAM_ID ?? '08ad2161-b177-804a-8009-29bcc4c424b3',
  projectId: process.env.PENPOT_PROJECT_ID ?? '08ad2161-b177-804a-8009-29bcc4c762f5',
  publicUrl: process.env.PENPOT_PUBLIC_URL ?? 'https://henriques-mac-mini.tail0d3645.ts.net:9001',
  chrome: process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  out: process.env.OUT ?? join(process.cwd(), 'out', 'compare'),
};

const rpc = createHttpRpc(config.penpot, config.tokenFile);
const [command, ...only] = process.argv.slice(2);
const log = (line: string) => console.log(line);

if (command === 'sync') {
  const images = {
    rpc,
    chrome: config.chrome,
    feitioCore: config.feitioCore,
    docsStyles: join(repo, 'apps', 'docs', 'src', 'styles'),
    out: join(process.cwd(), 'out', 'doc-images'),
  };
  const ids = await syncLibraries({
    rpc,
    ...config,
    only,
    log,
    docImages: (fileId, doc) => docImages(images, fileId, doc),
  });
  for (const [slug, id] of ids) {
    if (only.length === 0 || only.includes(slug))
      console.log(
        `${slug}: ${config.publicUrl}/#/workspace?team-id=${config.teamId}&file-id=${id}`,
      );
  }
} else if (command === 'covers') {
  await syncLibraries({ rpc, ...config, only, log, coversOnly: true });
  const files = await renderCovers({
    rpc,
    ...config,
    only,
    out: process.env.OUT ?? join(process.cwd(), 'out', 'covers'),
  });
  console.log(files.join('\n'));
} else if (command === 'compare') {
  const pages = await compareLibraries({ rpc, ...config, only, log });
  console.log(pages.join('\n'));
} else {
  console.error('usage: bun src/main.ts sync | covers | compare [file-slug...]');
  process.exit(1);
}
