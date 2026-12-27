/** What an InfoTip says, in Portuguese unless the page gives its own words. */
export interface InfoTipWords {
  /** The "i" button's name ({heading}: what it explains). */
  about: string;
}

export const INFOTIP_WORDS: InfoTipWords = {
  about: 'Sobre {heading}',
};

/** How long the pointer rests on the "i" before it opens, in milliseconds: passing by opens nothing. */
export const INFOTIP_REST = 300;

/** How long it stays after the pointer leaves the "i" and the bubble, in milliseconds. */
export const INFOTIP_LINGER = 1000;

/** The room kept between the bubble and the window's edge, in pixels. */
export const INFOTIP_MARGIN = 8;
