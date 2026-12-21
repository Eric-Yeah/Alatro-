import type { Suit } from '../../core/types';

// Zwölf eigene Figuren der Bildkarten im Thema Sternwarte der Alchemisten.
// Jede Farbe steht für ein Element: Spades Nacht, Hearts Feuer, Clubs Wald, Diamonds Gold.
// Gezeichnet werden sie als Doppelfiguren aus Formen in ui/cardArt/portrait.ts, hier stehen nur die Merkmale.

export type Court = 'J' | 'Q' | 'K';
export type CourtId = `${Suit}${Court}`;

/** Hauttöne der Figuren: Haut und Schatten */
export const SKIN_TONES = {
  pale: { skin: 0xffdcc0, shade: 0xe59c80 },
  tan: { skin: 0xeeb27c, shade: 0xbf774c },
  brown: { skin: 0xa9683f, shade: 0x74402a },
} as const;

export type HatKind = 'spitzhut' | 'mondkrone' | 'sternkrone' | 'flammenhaar' | 'flammenkrone' | 'glutkrone' | 'kapuze' | 'bluetenkranz' | 'geweih' | 'stirnlampe' | 'sonnenkranz' | 'zinnenkrone';

export interface Figure {
  name: string;
  skin: keyof typeof SKIN_TONES;
  hat: HatKind;
  /** Haarfarbe, dunkle Haarfarbe */
  hair: readonly [number, number];
  /** langes Haar (Queens), Bart (Kings) */
  long?: boolean;
  beard?: boolean;
}

export const FIGURES: Record<CourtId, Figure> = {
  SJ: { name: 'Nachtlehrling', skin: 'pale', hat: 'spitzhut', hair: [0x6f7fb8, 0x46548a] },
  SQ: { name: 'Mondpriesterin', skin: 'tan', hat: 'mondkrone', hair: [0x8a90c0, 0x565c90], long: true },
  SK: { name: 'Sternwächter', skin: 'pale', hat: 'sternkrone', hair: [0xf0f2fa, 0xaab4d0], beard: true },
  HJ: { name: 'Glasbläser', skin: 'tan', hat: 'flammenhaar', hair: [0xf6a03a, 0xc86a1c] },
  HQ: { name: 'Feuermeisterin', skin: 'pale', hat: 'flammenkrone', hair: [0xf6a03a, 0xc86a1c], long: true },
  HK: { name: 'Hüter der Glut', skin: 'brown', hat: 'glutkrone', hair: [0x8fa4b8, 0x5c7088], beard: true },
  CJ: { name: 'Kräutersammler', skin: 'brown', hat: 'kapuze', hair: [0xb87a3a, 0x7a4a1c] },
  CQ: { name: 'Blütenkundige', skin: 'brown', hat: 'bluetenkranz', hair: [0xe0a040, 0xa86a1c], long: true },
  CK: { name: 'Hirschkönig', skin: 'tan', hat: 'geweih', hair: [0xb87a3a, 0x7a4a1c], beard: true },
  DJ: { name: 'Goldsucher', skin: 'tan', hat: 'stirnlampe', hair: [0x8fa4b8, 0x5c7088] },
  DQ: { name: 'Sonnenbotin', skin: 'pale', hat: 'sonnenkranz', hair: [0xffd45a, 0xd8922a], long: true },
  DK: { name: 'Münzherr', skin: 'pale', hat: 'zinnenkrone', hair: [0x8fa4b8, 0x5c7088], beard: true },
};
