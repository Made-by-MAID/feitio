import type { FaceKey, FontFace } from '../data/font-face.ts';

/** The face that draws a family at a weight and style: the exact one, or the nearest weight (same style first). */
export function closestFace(faces: readonly FontFace[], key: FaceKey): FontFace | undefined {
  return faces
    .filter((face) => face.family === key.family)
    .map((face) => ({
      face,
      cost: Math.abs(face.weight - key.weight) + (face.style === key.style ? 0 : 1000),
    }))
    .sort((a, b) => a.cost - b.cost)[0]?.face;
}
