// Zahlen für den Spieltisch im Tiefen Look (Version 0.13.0, Teil A): Seitenleiste, Wert Felder, Filzfläche, Plätze, Fenster.
// Farben als 0xRRGGBB oder 'rgba(...)', Strecken in Spielfeld Einheiten (1440 mal 1000), Alpha 0 bis 1.

/** Punktesäule links: volle Höhe, bis über den Bildschirmrand, rechts ein Streifen in der Farbe des Blinds */
export const SIDEBAR = {
  x: 10,
  w: 350,
  color: 0x1b2429,
  alpha: 0.97,
  strip: 6,
  /** weicher Schatten neben den Farbstreifen */
  shadowW: 10,
  shadowAlpha: 0.18,
};

/** Vertiefte Wert Felder (Round Score, Hands, Geld ...) und Hand Feld */
export const FIELD = {
  color: 0x1a252b,
  radius: 10,
  outline: 2,
  /** Seed Plakette unten in der Seitenleiste */
  seed: { y: 952, h: 28 },
};

/** Chips und Mult Kacheln im Hand Feld: erhabene farbige Kacheln */
export const HAND_TILE = {
  w: 140,
  h: 80,
  radius: 8,
  edge: 7,
  outline: 0,
  /** weicher Schatten der Kachel im Feld */
  shadow: { blur: 1, dy: 6, alpha: 0.3 },
};

/** Blind Platte oben links (Farbe kommt vom Blind) */
export const BLIND_PLATE = {
  w: 330,
  h: 196,
  radius: 10,
  edge: 6,
  /** Titelstreifen in der Blindfarbe, Körper darunter dunkler */
  headH: 48,
  bodyShade: 0.42,
  /** Emblem (Mitte) und dunkles Zielfeld */
  emblem: { x: 60, y: 122, size: 88 },
  well: { x: 114, y: 58, w: 206, h: 128 },
};

/** Joker und Consumable Fach: vertieft, mit Platzumrissen */
export const TRAY = {
  color: 0x000000,
  alpha: 0.14,
  radius: 14,
  h: 180,
  y: 24,
};

/** Umriss eines Platzes (Joker Fach, Kartenplätze): feine gestrichelte Linie in einer leicht dunklen Mulde */
export const SLOT = {
  fill: 0x000000,
  fillAlpha: 0,
  line: 0xaac4e6,
  lineAlpha: 0,
  width: 2,
  dash: 9,
  gap: 8,
  radius: 10,
  /** Platz im Fach: Kachel plus Rand */
  pad: 2,
  /** Ablagezone im Fach: Abstand um die Karten und Eckenradius */
  zonePad: 10,
  zoneRadius: 14,
};

/** Spielzone in der Mitte: so viele Kartenplätze, wie höchstens gespielt werden, mit dem Abstand der gespielten Karten */
export const PLAY_ZONE = {
  slots: 5,
  spacing: 152,
  /** Zone etwas größer als die Karten und Eckenradius */
  pad: 12,
  radius: 16,
};

/** Kartenstapel: mehrere versetzte Rückseiten mit Dicke */
export const DECK_STACK = {
  layers: 5,
  dx: -1.2,
  dy: -1.6,
  /** Schatten unter dem ganzen Stapel */
  shadow: { blur: 4, dy: 8, dx: 3, alpha: 0.5 },
};

/** Fenster (Platten über dem abgedunkelten Spiel) */
export const WINDOW = {
  radius: 20,
  alpha: 0.97,
};

/** Hinweisfeld und Zeiger der Einführung */
export const GUIDE_LOOK = {
  glowWidth: 14,
  glowAlpha: 0.16,
};

/** Tooltip (helle Karte für Jokers und Consumables) */
export const TIP = {
  radius: 14,
  edge: 4,
};

/** Auszahlungs Bild: Gesamtbetrag als dunkle Plakette mit Goldrand */
export const PAYOUT = {
  rowH: 58,
  totalH: 60,
  totalGap: 14,
  color: 0x4d3410,
};

/** Abhebung der Karten (0 liegt flach, 1 schwebt wie eine gewählte Karte) */
export const CARD_LIFT = {
  /** gespielte Karten liegen in der Spielzone */
  played: 0.15,
};

/** Blind Kacheln in der Blind Auswahl */
export const BLIND_TILE = {
  radius: 12,
  /** die aktive Kachel steht so viele Punkte höher */
  lift: 8,
};

/** Handfach und Platz des Kartenstapels: flache dunkle Flächen wie bei den Jokers */
export const HAND_TRAY = { x: 380, y: 656, w: 896, h: 226 };
export const DECK_TRAY = { x: 1288, y: 656, w: 144, h: 226 };

/** Leiste unter dem Round Score */
export const SCORE_BAR = { x: 16, y: 62, w: 298, h: 14 };
