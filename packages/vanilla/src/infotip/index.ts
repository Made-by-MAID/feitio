import { wireInfoTips } from './actions/wire-infotips.ts';

export { fillWords } from '../combobox/calculations/combobox-search.ts';
export { type Box, type TipPlace, tipPlace } from './calculations/infotip-place.ts';
export {
  type TipEvent,
  type TipState,
  type TipStep,
  tipOpen,
  tipStep,
} from './calculations/infotip-state.ts';
export {
  INFOTIP_LINGER,
  INFOTIP_MARGIN,
  INFOTIP_REST,
  INFOTIP_WORDS,
  type InfoTipWords,
} from './data/infotip.ts';

/** The InfoTips of a page, or of a part of it (or one, given as root). */
export function infoTips(window: Window, root: ParentNode = window.document): void {
  wireInfoTips(window, root);
}
