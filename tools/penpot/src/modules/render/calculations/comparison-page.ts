export type ComparisonRow = {
  readonly name: string;
  readonly penpot: string;
  readonly feitio: string;
  readonly penpotSize: { readonly width: number; readonly height: number };
  readonly feitioSize: { readonly width: number; readonly height: number };
};

function size({ width, height }: { width: number; height: number }): string {
  return `${Math.round(width * 10) / 10} × ${Math.round(height * 10) / 10}`;
}

/** A page that puts each variant drawn by Penpot beside the same one drawn by Feitio's CSS, with both sizes. */
export function comparisonPage(title: string, rows: readonly ComparisonRow[]): string {
  const body = rows
    .map((row) => {
      const dw = row.penpotSize.width - row.feitioSize.width;
      const dh = row.penpotSize.height - row.feitioSize.height;
      const off = Math.abs(dw) > 1.5 || Math.abs(dh) > 1.5;
      return `<tr${off ? ' class="off"' : ''}><th>${row.name}</th>
<td><img src="file://${row.penpot}"><small>${size(row.penpotSize)}</small></td>
<td><img src="file://${row.feitio}"><small>${size(row.feitioSize)}</small></td>
<td class="delta">${dw >= 0 ? '+' : ''}${Math.round(dw * 10) / 10}, ${dh >= 0 ? '+' : ''}${Math.round(dh * 10) / 10}</td></tr>`;
    })
    .join('\n');
  return `<!doctype html><html><head><meta charset="utf-8"><style>
body { font: 13px system-ui, sans-serif; margin: 16px; background: #fff; color: #222; }
h1 { font-size: 18px; } table { border-collapse: collapse; }
th, td { border-bottom: 1px solid #ddd; padding: 6px 10px; text-align: left; vertical-align: middle; }
th { font-weight: 600; white-space: nowrap; } img { display: block; max-width: 520px; zoom: 0.5; }
small { color: #777; } tr.off .delta { color: #b00; font-weight: 700; } thead th { background: #f4f4f4; }
</style></head><body><h1>${title}</h1><table><thead><tr><th>Variant</th><th>Penpot (render.html)</th><th>Feitio CSS</th><th>Δ px (w, h)</th></tr></thead>
<tbody>${body}</tbody></table></body></html>`;
}
