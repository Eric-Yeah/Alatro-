import { Container, Sprite, Text, type NineSliceSprite, type Texture } from 'pixi.js';
import { CARD_BODY } from '../data/depth';
import { JOKER_PAPER } from '../data/jokerArt';
import { IDLE_FX } from '../data/artFx';
import { VOUCHER_ART as V, VOUCHER_SCALE } from '../data/voucherArt';
import { SHADOW_INSET, TILE_DEPTH, VOUCHER_GLOW } from '../data/tileDepth';
import { addShimmer, attachPop, pixTexture } from './artFx';
import { setShadowLift } from './depth';
import { FONT_BODY } from './theme';
import { liftTo, tileBody, tileBounds, tileGlow, tileShadow } from './tileDepth';
import { voucherTilePix } from './voucherTile';

export const VOUCHER_W = V.w * VOUCHER_SCALE;
export const VOUCHER_H = V.h * VOUCHER_SCALE;

let tex: Texture | null = null;
/** Eckenradius des Tickets in Spielfeld Einheiten (4 Bildpunkte) */
const VOUCHER_R = V.corner * VOUCHER_SCALE;

/** Voucher als Ticket mit Kristallkugel, Namen auf dem Abschnitt, Funkeln und Aufprall beim Berühren. */
export class VoucherView extends Container {
  readonly body = new Container();
  private readonly shadow: NineSliceSprite;
  private _lift = 0;

  /** Abhebung 0 bis 1: der Schatten wächst, wenn das Ticket steigt (Maus darüber) */
  get lift() { return this._lift; }
  set lift(v: number) {
    this._lift = v;
    if (!this.destroyed) setShadowLift(this.shadow, v);
  }

  constructor(name: string) {
    super();
    if (!tex) tex = pixTexture(voucherTilePix(), true);
    // Weicher Schatten und goldene Leuchtkante unter dem Ticket, außerhalb des Bodys
    this.shadow = tileShadow(VOUCHER_W, VOUCHER_H, { radius: VOUCHER_R, inset: SHADOW_INSET.voucher });
    this.addChild(tileGlow(VOUCHER_W, VOUCHER_H, VOUCHER_GLOW, VOUCHER_R), this.shadow);
    // Körper: dunkler Streifen unter dem Ticket
    const bodyStrip = tileBody(tex, VOUCHER_SCALE / V.k);
    bodyStrip.tint = CARD_BODY.color;
    const card = new Sprite(tex);
    card.anchor.set(0.5);
    card.setSize(VOUCHER_W, VOUCHER_H);
    const head = new Text({ text: 'Voucher', style: { fontFamily: FONT_BODY, fontSize: 17, fontWeight: '900', fill: V.headText } });
    head.anchor.set(0.5);
    head.y = -VOUCHER_H / 2 + (V.headY + V.headH / 2) * VOUCHER_SCALE;
    const t = new Text({
      text: name,
      style: { fontFamily: FONT_BODY, fontSize: 16, fontWeight: '800', fill: JOKER_PAPER.ink, align: 'center', wordWrap: true, wordWrapWidth: VOUCHER_W - 36, lineHeight: 17 },
    });
    t.anchor.set(0.5);
    t.y = -VOUCHER_H / 2 + (V.nameY + V.nameH / 2) * VOUCHER_SCALE;
    const maxH = (V.nameH - 3) * VOUCHER_SCALE;
    if (t.height > maxH) t.scale.set(maxH / t.height);
    if (t.width > VOUCHER_W - 30) t.scale.set(Math.min(t.scale.x, (VOUCHER_W - 30) / t.width));
    this.body.addChild(bodyStrip, card, head, t);
    addShimmer(this.body, VOUCHER_W - 16, VOUCHER_H - 16, IDLE_FX.sparksCard + 1, 77, true, 0xffffff, 8);
    this.addChild(this.body);
    this.boundsArea = tileBounds(VOUCHER_W, VOUCHER_H, TILE_DEPTH.bodyDy);
    this.eventMode = 'static';
    this.cursor = 'pointer';
    attachPop(this, this.body, { onHover: (on) => liftTo(this, on ? 1 : 0) });
  }
}
