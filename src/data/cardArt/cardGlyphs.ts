import type { Rank, Suit } from '../../core/types';

// Pixel Raster der Karten: Maße, Index Schrift und Anordnung der Pips.
// Eine Karte ist 82 mal 114 Pixel groß und wird in der UI mit 1,5 vergrößert (123 mal 171 Punkte).
// Auf einem Retina Bildschirm (Faktor 2) sind das genau 3 Gerätepixel pro Kartenpixel.

export const CARD_PX_W = 82;
export const CARD_PX_H = 114;
/** Vergrößerung der Karten Textur auf dem Bildschirm (Karte bleibt 123 mal 171 Punkte groß) */
export const CARD_PX_SCALE = 1.5;

/** Rundung der Kartenecken und Breite des weißen Randes in Pixeln */
export const CARD_SHAPE = { radius: 6, border: 2 };

/** Index Schrift 8 mal 11 mit zwei Pixel dicken Strichen. Die Ziffern der Zehn (1t, 0t) sind schmaler. */
export const INDEX_FONT: Record<string, readonly string[]> = {
  '0': ['.######.', '##....##', '##....##', '##....##', '##....##', '##....##', '##....##', '##....##', '##....##', '##....##', '.######.'],
  '0t': ['.####.', '##..##', '##..##', '##..##', '##..##', '##..##', '##..##', '##..##', '##..##', '##..##', '.####.'],
  '1t': ['.##', '###', '.##', '.##', '.##', '.##', '.##', '.##', '.##', '.##', '###'],
  '2': ['.######.', '##....##', '##....##', '......##', '.....##.', '....##..', '...##...', '..##....', '.##.....', '##......', '########'],
  '3': ['.######.', '##....##', '......##', '......##', '......##', '..#####.', '......##', '......##', '......##', '##....##', '.######.'],
  '4': ['.....##.', '....###.', '...####.', '..##.##.', '.##..##.', '##...##.', '########', '.....##.', '.....##.', '.....##.', '.....##.'],
  '5': ['########', '##......', '##......', '##......', '#######.', '......##', '......##', '......##', '......##', '##....##', '.######.'],
  '6': ['.######.', '##....##', '##......', '##......', '#######.', '##....##', '##....##', '##....##', '##....##', '##....##', '.######.'],
  '7': ['########', '......##', '......##', '.....##.', '.....##.', '....##..', '....##..', '...##...', '...##...', '..##....', '..##....'],
  '8': ['.######.', '##....##', '##....##', '##....##', '##....##', '.######.', '##....##', '##....##', '##....##', '##....##', '.######.'],
  A: ['...##...', '..####..', '..####..', '.##..##.', '.##..##.', '##....##', '##....##', '########', '##....##', '##....##', '##....##'],
  J: ['..######', '....##..', '....##..', '....##..', '....##..', '....##..', '....##..', '##..##..', '##..##..', '##..##..', '.####...'],
  Q: ['.######.', '##....##', '##....##', '##....##', '##....##', '##....##', '##....##', '##.##.##', '##..####', '.######.', '......##'],
  K: ['##....##', '##...##.', '##..##..', '##.##...', '####....', '###.....', '####....', '##.##...', '##..##..', '##...##.', '##....##'],
  '9': ['.######.', '##....##', '##....##', '##....##', '##....##', '##....##', '.#######', '......##', '......##', '##....##', '.######.'],
};

/** Farbsymbole für Index und Brustzeichen (9 mal 9), halbe Zeilen mit 5 Zeichen (Mitte rechts), werden ungerade gespiegelt */
export const SUIT_SMALL: Record<Suit, readonly string[]> = {
  S: ['....#', '...##', '..###', '.####', '#####', '#####', '.##.#', '....#', '...##'],
  H: ['.##..', '#####', '#####', '#####', '.####', '..###', '...##', '....#', '.....'],
  D: ['....#', '...##', '..###', '.####', '#####', '.####', '..###', '...##', '....#'],
  C: ['...##', '..###', '..###', '.####', '#####', '#####', '.##.#', '....#', '...##'],
};

/** Farbsymbole für die Pips (16 mal 16), halbe Zeilen mit 8 Zeichen, werden gerade gespiegelt */
export const SUIT_PIP: Record<Suit, readonly string[]> = {
  S: [
    '.......#', '......##', '.....###', '....####', '...#####', '..######', '.#######', '########',
    '########', '########', '########', '.#######', '..###.##', '......##', '.....###', '....####',
  ],
  H: [
    '........', '..#####.', '.######.', '########', '########', '########', '########', '.#######',
    '..######', '...#####', '....####', '.....###', '......##', '.......#', '........', '........',
  ],
  D: [
    '.......#', '......##', '.....###', '....####', '...#####', '..######', '.#######', '########',
    '########', '.#######', '..######', '...#####', '....####', '.....###', '......##', '.......#',
  ],
  C: [
    '.....###', '....####', '....####', '....####', '..######', '.#######', '########', '########',
    '########', '.#######', '..###.##', '......##', '......##', '.....###', '....####', '...#####',
  ],
};

/** Lage des Index oben links: Rang (mittig über dem Farbsymbol, Zehn linksbündig), Farbsymbol 9 mal 9 */
export const INDEX_POS = { rankX: 5, rankX10: 4, rankY: 5, suitX: 5, suitY: 18, suitSize: 9 };

/** Pips sind 16 mal 16 Pixel groß. Spalten und Zeilen sind linke und obere Kante in Kartenpixeln. */
export const PIP_SIZE = 16;
export const PIP_COL = { L: 18, C: 33, R: 48 };
export const PIP_ROW = { top: 9, a: 22, b: 29, mid: 49, c: 36, d: 62, e: 69, f: 76, bottom: 89 };

export type PipSpot = readonly [col: 'L' | 'C' | 'R', row: number];

const both = (row: number): PipSpot[] => [['L', row], ['R', row]];

/** Pip Anordnung pro Rang (2 bis 10), klassisch */
export const PIP_LAYOUT: Partial<Record<Rank, readonly PipSpot[]>> = {
  2: [['C', PIP_ROW.top], ['C', PIP_ROW.bottom]],
  3: [['C', PIP_ROW.top], ['C', PIP_ROW.mid], ['C', PIP_ROW.bottom]],
  4: [...both(PIP_ROW.top), ...both(PIP_ROW.bottom)],
  5: [...both(PIP_ROW.top), ['C', PIP_ROW.mid], ...both(PIP_ROW.bottom)],
  6: [...both(PIP_ROW.top), ...both(PIP_ROW.mid), ...both(PIP_ROW.bottom)],
  7: [...both(PIP_ROW.top), ['C', PIP_ROW.b], ...both(PIP_ROW.mid), ...both(PIP_ROW.bottom)],
  8: [...both(PIP_ROW.top), ['C', PIP_ROW.b], ...both(PIP_ROW.mid), ['C', PIP_ROW.e], ...both(PIP_ROW.bottom)],
  9: [...both(PIP_ROW.top), ...both(PIP_ROW.c), ['C', PIP_ROW.mid], ...both(PIP_ROW.d), ...both(PIP_ROW.bottom)],
  10: [...both(PIP_ROW.top), ['C', PIP_ROW.a], ...both(PIP_ROW.c), ...both(PIP_ROW.d), ['C', PIP_ROW.f], ...both(PIP_ROW.bottom)],
};

/** Ass: Größe des einzelnen Symbols in der Mitte */
export const ACE = { w: 34, h: 36 };

/** Bildkarten: dünner Rahmen, über den die Figuren hinausragen dürfen */
export const COURT_WINDOW = { x: 17, y: 8, w: 48, h: 98 };
/** Figur: Mitte und obere Kante des Kopfes, Schulterhöhe, halbe Breite, Abstand des Gegenstands, Neigung der Teilung, letzte gezeichnete Zeile */
export const COURT_FIGURE = { x: 41, y: 9, shoulder: 31, half: 24, itemX: 18, slope: 0.36, bottom: 76 };

/** Kartenrücken: Rand um das Muster, Abstand der Rauten des Gitters, Größe des Medaillons */
export const BACK = { inset: 7, lattice: 8, medallion: 20 };
