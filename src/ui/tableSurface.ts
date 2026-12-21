import { Container, Graphics } from 'pixi.js';
import { CARD_BODY } from '../data/depth';
import { DECK_STACK, DECK_TRAY, HAND_TRAY, SLOT, TRAY } from '../data/tableSurface';
import { CARD_H, CARD_W, cardBack } from './CardView';
import { dropShadow } from './depth';

// Bausteine des Spieltisches: Fächer, Kartenplätze, Kartenstapel.
// Alles ist statisch gezeichnet (Graphics), keine Filter, nichts pro Bild.

/**
 * Gestrichelter Umriss eines Platzes (Rechteck mit runden Ecken) in ein Graphics: gerade Stücke in Strichen, Ecken als kurze Bögen.
 * Die Mulde dahinter ist leicht abgedunkelt.
 */
export function slotOutline(g: Graphics, x: number, y: number, w: number, h: number, radius = SLOT.radius): Graphics {
  if (SLOT.fillAlpha + SLOT.lineAlpha <= 0) return g;
  g.roundRect(x, y, w, h, radius).fill({ color: SLOT.fill, alpha: SLOT.fillAlpha });
  const r = radius;
  const { dash, gap } = SLOT;
  const dashes = (x0: number, y0: number, dx: number, dy: number, len: number) => {
    const n = Math.max(1, Math.round(len / (dash + gap)));
    const step = len / n;
    const d = Math.min(dash, step * 0.6);
    for (let i = 0; i < n; i++) {
      const a = i * step + (step - d) / 2;
      g.moveTo(x0 + dx * a, y0 + dy * a).lineTo(x0 + dx * (a + d), y0 + dy * (a + d));
    }
  };
  dashes(x + r, y, 1, 0, w - 2 * r);
  dashes(x + r, y + h, 1, 0, w - 2 * r);
  dashes(x, y + r, 0, 1, h - 2 * r);
  dashes(x + w, y + r, 0, 1, h - 2 * r);
  // Ecken als Viertelbögen, damit der Umriss rund bleibt
  g.moveTo(x, y + r).arc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  g.moveTo(x + w - r, y).arc(x + w - r, y + r, r, Math.PI * 1.5, Math.PI * 2);
  g.moveTo(x + w, y + h - r).arc(x + w - r, y + h - r, r, 0, Math.PI * 0.5);
  g.moveTo(x + r, y + h).arc(x + r, y + h - r, r, Math.PI * 0.5, Math.PI);
  g.stroke({ width: SLOT.width, color: SLOT.line, alpha: SLOT.lineAlpha, cap: 'round' });
  return g;
}

/** Handfach und Platz des Stapels. Liegt unter Karten und Punktesäule, der Tisch selbst ist der Hintergrund. */
export function buildTableSurface(): Container {
  const root = new Container();
  root.eventMode = 'none';
  const g = new Graphics();
  for (const f of [HAND_TRAY, DECK_TRAY]) g.roundRect(f.x, f.y, f.w, f.h, TRAY.radius).fill({ color: TRAY.color, alpha: TRAY.alpha });
  root.addChild(g);
  return root;
}

/** Kartenstapel aus mehreren versetzten Rückseiten mit weichem Schatten. Mitte der untersten Karte ist der Ursprung. */
export interface DeckStack {
  root: Container;
  /** Füllstand 0 bis 1: weniger Karten, niedrigerer Stapel */
  setFill(frac: number): void;
}

export function buildDeckStack(): DeckStack {
  const root = new Container();
  const { layers, dx, dy } = DECK_STACK;
  // ein Schatten für den ganzen Stapel (die Rückseiten bringen ihren eigenen mit, der hier entfällt)
  const w = CARD_W;
  const h = CARD_H + CARD_BODY.dy;
  const shadow = dropShadow(w, h, DECK_STACK.shadow, { radius: 8 });
  shadow.x -= w / 2;
  shadow.y -= CARD_H / 2;
  root.addChild(shadow);
  const cards: Container[] = [];
  for (let i = 0; i < layers; i++) {
    const c = cardBack();
    // die Rückseite bringt ihren eigenen Schatten als erstes Kind mit: hier nur der gemeinsame Schatten
    c.removeChildAt(0).destroy();
    c.position.set(i * dx, i * dy);
    root.addChild(c);
    cards.push(c);
  }
  let shown = -1;
  return {
    root,
    setFill(frac: number) {
      const n = frac <= 0 ? 0 : Math.max(1, Math.min(layers, Math.ceil(frac * layers)));
      if (n === shown) return;
      shown = n;
      cards.forEach((c, i) => { c.visible = i < n; });
      shadow.visible = n > 0;
    },
  };
}
