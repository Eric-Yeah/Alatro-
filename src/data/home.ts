/** Layout und Bewegung des Hauptmenüs, Spielfeld 1440 mal 1000. Flächen als x, y (links oben), w, h. */
export const HOME = {
  /** Leiste mit den vier großen Knöpfen */
  bar: { y: 806, pad: 16, gap: 16, h: 104, size: 34, playSize: 48, widths: { play: 300, options: 200, daily: 210, collection: 220 } },
  /** kleine Felder links (Pokalpfad) und rechts (Hilfe) */
  corner: { w: 184, h: 116, y: 822, margin: 24, buttonH: 50, titleSize: 19, size: 18 },
  version: { x: 1408, y: 36 },
  titleLineY: 748,
  frame: { width: 5, pad: 5 },
  /** Auftritt der Leiste: Weg von unten, Dauer, Verzögerung */
  enter: { dy: 220, ms: 520, delayMs: 700 },
  pulse: { badge: 1.14, badgeMs: 800, frameMs: 900 },
  /** Fenster hinter den Knöpfen */
  play: { w: 760, h: 560 },
  collection: { w: 700, tileH: 118, icon: 86, gap: 14 },
  help: { w: 560, buttonH: 84, gap: 16 },
  backH: 60,
  radius: 14,
  padding: 28,
  /** Joker Miniaturen und Deck des gespeicherten Runs */
  mini: { scale: 0.62, step: 84, maxW: 440 },
  deckScale: 0.78,
} as const;

/**
 * Logo: fünf aus der eigenen Titelschrift gerasterte Buchstaben, dazwischen das Mond Ass vor dem Sternwarten Stab.
 * Maße in Bildpunkten des Rasters, ein Bildpunkt sind `px` Spielfeld Einheiten.
 */
export const LOGO = {
  x: 720,
  y: 392,
  px: 4,
  fontPx: 58,
  /** Buchstaben links und rechts der Karte mit Breite und senkrechtem Versatz */
  left: [{ ch: 'A', stretch: 1.12, dy: 2 }, { ch: 'L', stretch: 1.2, dy: -2 }],
  right: [{ ch: 'T', stretch: 0.98, dy: -2 }, { ch: 'R', stretch: 0.98, dy: 3 }, { ch: 'O', stretch: 0.98, dy: -1 }],
  tall: 1.36,
  gap: -5,
  cardGap: -3,
  /** Verformung der Ränder, damit nichts wie gedruckt aussieht */
  warp: 1.3,
  outline: 3,
  extrude: 5,
  glow: 7,
  glowAlpha: 0.5,
  card: { w: 50, h: 70, r: 4, stretch: 0.76, tall: 1 },
  staff: { w: 58, h: 158 },
  color: { face: 0xfcfcfa, bevel: 0xd8cdb2, sky: 0x9cc4f4, gold: 0xf7c65a, body: 0x43545e, line: 0x18222a, ink: 0xc41f3c, inkLight: 0xf0465e, star: 0xf0a81c },
  enter: { dy: -520, ms: 620, staggerMs: 90, cardDelayMs: 620, cardFrom: 2.4, cardMs: 320 },
  sway: { y: 5, ms: 1900, cardRot: 0.035, cardMs: 2600 },
  flipMs: 130,
} as const;

/** Farben des Hauptmenüs */
export const HOME_COLOR = {
  well: 0x10171b,
  play: 0x1267d6,
  options: 0xff9a1f,
  daily: 0xff4a3d,
  collection: 0x2fae62,
  frame: 0xffffff,
  wardrobe: 0xb26bff,
  atlas: 0x5fb0ff,
  achievements: 0xffb52e,
  ready: 0xffd45e,
} as const;

/** So viel bleibt vom Hauptmenü hinter einem offenen Fenster zu sehen */
export const HOME_BEHIND = 0.3;
