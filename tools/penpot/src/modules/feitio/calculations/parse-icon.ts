import type { Icon } from '../data/icon.ts';

/** An icon file of Feitio (`icons/<name>.svg`): its paths, which are filled, and the width of its lines. */
export function parseIcon(name: string, svg: string): Icon {
  if (!svg.includes('viewBox="0 0 24 24"'))
    throw new Error(`icon ${name} is not drawn on the 24×24 grid`);
  const strokeWidth = Number(svg.match(/<svg[^>]*stroke-width="([\d.]+)"/)?.[1] ?? 2);
  const paths = [...svg.matchAll(/<path([^>]*)\/?>/g)].map(([, attrs = '']) => ({
    d: attrs.match(/\sd="([^"]+)"/)?.[1] ?? '',
    filled: /fill="currentColor"/.test(attrs),
  }));
  return { name, strokeWidth, paths };
}
