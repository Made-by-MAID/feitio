import svgpath from 'svgpath';
import type { FrameNode, Paint, PathNode } from '../../design/data/node.ts';
import { pathBounds } from '../../penpot/calculations/path-bounds.ts';
import type { Icon } from '../data/icon.ts';

/**
 * An icon as a board of paths at `size` px: lines keep Feitio's width scaled with the icon, with round
 * ends. As an instance (`instance: true`) it copies the icon's main component, which is drawn at 24px in
 * the text colour; a copy at another size or colour marks its paths as changed from the main.
 */
export function iconDesign(
  icon: Icon,
  size: number,
  paint: Paint,
  options: { key?: string; instance?: boolean } = {},
): FrameNode {
  const scale = size / 24;
  const overridden = options.instance === true && (scale !== 1 || paint.token !== 'color.text');
  const children: PathNode[] = icon.paths.map((path, i) => {
    const scaled = svgpath(path.d).abs().scale(scale).toString();
    const box = pathBounds(scaled);
    const d = svgpath(scaled).translate(-box.x, -box.y).round(3).toString();
    return {
      kind: 'path',
      key: `p${i}`,
      name: path.filled ? 'dot' : 'line',
      d,
      h: 'fix',
      v: 'fix',
      width: Math.max(box.w, 0.01),
      height: Math.max(box.h, 0.01),
      at: { x: box.x, y: box.y },
      ...(path.filled
        ? { fill: paint }
        : {
            stroke: {
              paint,
              width: { value: icon.strokeWidth * scale },
              style: 'solid' as const,
              align: 'center' as const,
              cap: 'round' as const,
            },
          }),
      ...(overridden ? { touched: [path.filled ? 'fill-group' : 'stroke-group'] } : {}),
    };
  });
  return {
    kind: 'frame',
    key: options.key ?? 'icon',
    name: options.instance ? `Icon / ${icon.name}` : icon.name,
    h: 'fix',
    v: 'fix',
    width: size,
    height: size,
    children,
    ...(options.instance ? { instanceOf: `icon/${icon.name}` } : {}),
  };
}
