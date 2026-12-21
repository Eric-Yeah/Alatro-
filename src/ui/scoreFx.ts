import { Container, Graphics, Ticker } from 'pixi.js';
import { FLAMES } from '../data/juice';
import { HAND_TILE } from '../data/tableSurface';
import { C, shade } from './theme';
import { easeOutBack, easeOutCubic, tween, wait } from './tween';
import { label } from './widgets';

// Effekte der Wertung: Schilder über den Karten, Flammen auf Chips und Mult. Zahlen in data/juice.ts.

/** Schild eines Zählschritts: Chips als gedrehte Raute, alles andere als schräges Schild */
export function scorePop(parent: Container, x: number, y: number, text: string, color: number, diamond = false) {
  const box = new Container();
  const t = label(text, diamond ? 32 : 30, C.text);
  const plate = new Graphics();
  if (diamond) {
    const s = Math.max(70, t.width + 14);
    plate.rect(-s / 2, -s / 2 + 6, s, s).fill(shade(color, 0.6)).rect(-s / 2, -s / 2, s, s).fill(color);
    plate.rotation = -1.4;
    void tween(plate, { rotation: 0.66 }, 380, easeOutBack);
  } else {
    const w = t.width + 26, h = t.height + 12;
    plate.roundRect(-w / 2, -h / 2 + 5, w, h, 7).fill(shade(color, 0.6)).roundRect(-w / 2, -h / 2, w, h, 7).fill(color);
    box.rotation = (Math.random() - 0.5) * 0.14;
  }
  box.addChild(plate, t);
  box.position.set(x, y);
  box.scale.set(0.2);
  parent.addChild(box);
  void tween(box, { 'scale.x': 1, 'scale.y': 1 }, 190, easeOutBack);
  void wait(430)
    .then(() => Promise.all([tween(box, { alpha: 0, y: y - 34 }, 220, easeOutCubic)]))
    .then(() => { if (!box.destroyed) box.destroy({ children: true }); });
}

/** Große Endzahl: Kontur und Füllung liegen getrennt, damit die Kontur nicht in die Ziffern läuft */
export class TotalNumber extends Container {
  private readonly line = label('', 64, C.panelLine, { stroke: { color: C.panelLine, width: 18, join: 'round' } });
  private readonly face = label('', 64, C.text, { dropShadow: false });

  constructor() {
    super();
    this.addChild(this.line, this.face);
  }

  show(text: string, size: number, color: number) {
    for (const t of [this.line, this.face]) { t.text = text; t.style.fontSize = size; }
    this.face.style.fill = color;
  }
}

/** Pixel Flammen über einer Kachel. Ursprung ist die Mitte der Oberkante. */
export class BoxFlames extends Graphics {
  private want = 0;
  private level = 0;
  private acc = 0;

  constructor(private readonly colors: readonly number[]) {
    super();
    this.eventMode = 'none';
    const tick = (t: Ticker) => {
      if (this.destroyed) { Ticker.shared.remove(tick); return; }
      this.update(t.deltaMS);
    };
    Ticker.shared.add(tick);
  }

  /** Stärke 0 bis 1, 0 lässt die Flammen ausgehen */
  setLevel(v: number) { this.want = v; }

  private update(ms: number) {
    if (this.want === 0 && this.level === 0) return;
    this.level += (this.want - this.level) * Math.min(1, ms / 140);
    if (this.want === 0 && this.level < 0.03) { this.level = 0; this.clear(); return; }
    this.acc += ms;
    if (this.acc < FLAMES.stepMs) return;
    this.acc = 0;
    this.clear();
    const n = Math.floor((HAND_TILE.w - 8) / FLAMES.cell), top = (FLAMES.minH + (FLAMES.maxH - FLAMES.minH) * this.level) * Math.min(1, this.level * 3);
    for (let i = 0; i < n; i++) {
      const edge = Math.sin(((i + 0.5) / n) * Math.PI);
      const rows = Math.round(((0.25 + 0.75 * Math.random()) * (0.35 + 0.65 * edge) * top) / FLAMES.cell);
      for (let j = 0; j < rows; j++) {
        // nach oben lückenhaft, unten geschlossen und heller
        if (j > 1 && Math.random() < (j / rows) * 0.6) continue;
        const c = this.colors[Math.min(this.colors.length - 1, Math.floor((1 - j / rows) * this.colors.length * (0.6 + Math.random() * 0.4)))];
        this.rect((i - n / 2) * FLAMES.cell, -(j + 1) * FLAMES.cell + 5, FLAMES.cell, FLAMES.cell).fill(c);
      }
    }
  }
}
