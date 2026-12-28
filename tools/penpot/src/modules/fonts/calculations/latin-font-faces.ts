import type { FontFace } from '../data/font-face.ts';

/**
 * The @font-face rules of Feitio's fonts.css that load the Latin subset (U+0000-00FF and punctuation:
 * Portuguese, English, Spanish, French, German). Penpot takes one file per weight and style, so the
 * Latin Extended subset files are left out.
 */
export function latinFontFaces(fontsCss: string): FontFace[] {
  return [...fontsCss.matchAll(/@font-face\s*\{([^}]*)\}/g)]
    .map(([, body = '']) => ({
      family: body.match(/font-family:\s*"([^"]+)"/)?.[1] ?? '',
      style:
        body.match(/font-style:\s*(\w+)/)?.[1] === 'italic'
          ? ('italic' as const)
          : ('normal' as const),
      weight: Number(body.match(/font-weight:\s*(\d+)/)?.[1]),
      file: body.match(/url\("[^"]*\/([^"/]+)"\)/)?.[1] ?? '',
    }))
    .filter((face) => /-latin-\d/.test(face.file));
}
