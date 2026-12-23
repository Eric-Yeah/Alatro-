// Zahlen für das Ticket des Vouchers (Maße in Einheiten, Farben).
/** Vergrößerung: 44 mal 60 wird 132 mal 180 */
export const VOUCHER_SCALE = 3;

export const VOUCHER_ART = {
  w: 44,
  h: 60,
  /** Bildpunkte je Einheit der Zeichnung */
  k: 3,
  /** Kopfstreifen mit dem Wort Voucher */
  headY: 4,
  headH: 8,
  /** Fenster mit der Kristallkugel */
  artX: 4,
  artY: 13,
  artW: 36,
  artH: 27,
  ballR: 8,
  /** Abrisslinie mit den Kerben */
  tearY: 43,
  notchR: 2.4,
  /** Name auf dem Abschnitt darunter */
  nameY: 45,
  nameH: 12,
  corner: 4,
  base: 0x5b3fc0,
  sky: [0x1c1250, 0x3a2590, 0x5b3fc0],
  trim: 0xf2b92c,
  headText: 0xffffff,
};
