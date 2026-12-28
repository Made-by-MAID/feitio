/**
 * A page that draws samples with Feitio's stylesheets (linked from its core package) and its icon sprite
 * inlined, each sample in its own box with an id so it can be shot alone.
 */
export function referencePage(
  cssFiles: readonly string[],
  sprite: string,
  samples: readonly { id: string; html: string }[],
): string {
  const links = cssFiles.map((file) => `<link rel="stylesheet" href="file://${file}">`).join('\n');
  const boxes = samples
    .map(
      (s) =>
        `<div class="sample" id="${s.id}">${s.html.replace(' data-ref', ` data-ref="${s.id}"`)}</div>`,
    )
    .join('\n');
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
${links}
<style>
  body { margin: 0; padding: 24px; }
  .sample { padding: 24px; display: flow-root; }
  .sample > * { vertical-align: top; }
</style>
</head>
<body>
<div hidden>${sprite}</div>
${boxes}
</body>
</html>`;
}
