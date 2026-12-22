// Zahlen für die Pixel Art der Joker (Kachelmaße, Rahmen, Farben je Seltenheit).
// Die Kachel ist ein Hochformat Kartenbild in niedriger Auflösung, es wird ohne Glättung vergrößert.

/** Größe der ganzen Kachel in Einheiten des Motivs */
export const TILE_W = 54;
export const TILE_H = 72;
/** Vergrößerung auf die Spielgröße (Einheiten des Spielfelds je Einheit des Motivs) */
export const TILE_SCALE = 2.3;
/** Zeichenfläche des Motivs innerhalb der Kachel */
export const ART_X = 4;
export const ART_Y = 4;
export const ART_W = 46;
export const ART_H = 52;
/** Namensfeld auf dem Papier unter dem Motiv: erste Zeile und Höhe */
export const BAND_Y = 57;
export const BAND_H = 12;
/** Radius der abgerundeten Kachelecken */
export const TILE_CORNER = 5;

/**
 * Feine Zeichenfläche der Motive: Bildpunkte je Einheit, Zwischentöne der Kugeln, Farbbahnen je Verlaufsfarbe,
 * Wellenhöhe der Bahnen (Anteil der Höhe), Schatten der Figuren (Versatz in Bildpunkten, Stärke), Leuchtringe.
 */
export const FINE = {
  k: 2,
  tones: 2,
  bands: 3,
  wave: 0.045,
  shadow: [2, 3] as const,
  shadowAlpha: 0.38,
  /** Linie um das Motiv und Eckenradius des Motivs in Bildpunkten */
  line: 3,
  artR: 5,
  glowRings: 5,
  glowAlpha: 0.75,
};
/** Papier, Außenkante und Tinte der Joker Karte, wie bei den Spielkarten */
export const JOKER_PAPER = { face: 0xfcfcfa, edge: 0x8f95aa, ink: 0x1b1730 };

/** Linie um das Motiv je Seltenheit */
export const RARITY_FRAME: Record<string, { base: number }> = {
  common: { base: 0x4f8fd9 },
  uncommon: { base: 0x2fae62 },
  rare: { base: 0xe0475b },
  legendary: { base: 0xa35af0 },
};
