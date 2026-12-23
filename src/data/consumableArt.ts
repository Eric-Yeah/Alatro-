// Zahlen für die Pixel Art der Consumables (Tarot artige Karten): Kachelmaße, Rahmen und Farben je Art.
// Die Kachel ist ein Hochformat Kartenbild in niedriger Auflösung und wird ohne Glättung vergrößert.
import type { ConsumableType } from './consumables';

/** Größe der ganzen Kachel in Bildpunkten, gleich groß wie die Joker Kachel */
export const CT_W = 52;
export const CT_H = 70;
/** Vergrößerung: 52 mal 70 wird zu 104 mal 140 */
export const CT_SCALE = 2;
/** Zeichenfläche des Motivs (quadratisch) im Fenster der Karte */
export const CART_X = 6;
export const CART_Y = 6;
export const CART_W = 40;
export const CART_H = 40;
/** Name auf dem Papier unter dem Motiv: erste Zeile und Höhe */
export const CBAND_Y = 51;
export const CBAND_H = 9;
/** Zeile mit dem Zuwachs eines Sternbilds: erste Zeile und Höhe */
export const CFOOT_Y = 59;
export const CFOOT_H = 7;
/** Marke der Art auf der Unterkante des Motivs: Mitte und Radius */
export const CMARK_Y = 47;
export const CMARK_R = 4.6;
/** Radius der abgerundeten Kachelecken */
export const CT_CORNER = 5;


/** Farbwelt je Art: Linie um das Motiv, feine Zierlinie am Kartenrand, Leuchtkante seltener Karten */
export interface ConsumableFrame {
  base: number;
  trim: number;
  light: number;
}

export const CONSUMABLE_FRAMES: Record<ConsumableType, ConsumableFrame> = {
  // Nachtblau
  sternbild: { base: 0x2f4fb8, trim: 0xb8c6ee, light: 0x5a78d8 },
  // Smaragd
  elixier: { base: 0x1f9468, trim: 0xa8dcc4, light: 0x6fe0a8 },
  // Violett
  omen: { base: 0x7a35c0, trim: 0xd0b4ee, light: 0xc09aff },
};

/** Seltene Consumables bekommen ein leichtes Funkeln und Glanzstreifen: alle Omen und einige besondere Karten. */
export const RARE_CONSUMABLE_IDS = new Set<string>([
  'sternbild_fiveKind', 'sternbild_flushHouse', 'sternbild_flushFive',
  'elixier_alchemistentisch', 'elixier_erntemond', 'elixier_flammenfirnis', 'elixier_bannwasser', 'elixier_leitstern',
]);
export const RARE_CONSUMABLE_TYPES = new Set<ConsumableType>(['omen']);

/**
 * Consumable Leiste (oben rechts, im Shop und im Kampf): ab compactFrom Karten werden sie verkleinert und bei mehr als
 * drei in zwei Reihen gelegt, damit alle Motive und (gekürzte) Namen erkennbar bleiben. Berührt man eine verkleinerte
 * Karte, springt sie nach vorn und zeigt sich fast in voller Größe mit ganzem Namen.
 */
export const CONS_TRAY = {
  compactFrom: 3,
  compactScale: 0.62,
  /** Abstand der Kartenmitten waagerecht und senkrecht (verkleinert) */
  colSpacing: 76,
  rowSpacing: 80,
  /** Höchster Abstand bei ein oder zwei Karten in voller Größe */
  fullSpacing: 124,
  /** Absolute Größe einer berührten verkleinerten Karte */
  hoverScale: 0.95,
  /** Schriftgröße des Namens in der verkleinerten Karte (scheinbar, in logischen Punkten) und kleinste erlaubte Größe, bevor gekürzt wird */
  nameSize: 9.5,
  nameSizeMin: 6.5,
  /** Breite des Fachs, das nicht beschrieben wird (Rand links und rechts) */
  margin: 40,
};

/** Pixel Art Kachel in den Zellen des Sternenatlas: größte Maße und Rand links */
export const COLLECTION_TILE = { maxW: 104, maxH: 140, pad: 8 };
