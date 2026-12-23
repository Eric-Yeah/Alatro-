import { Container, Graphics } from 'pixi.js';
import { CARD_PALETTES } from '../data/cardArt/cardPalettes';
import { QUALITY_IDS, QUALITY_NAMES, SPEED_STEPS, VOLUME_STEP } from '../data/juice';
import { MUSIC_MIX, MUSIC_MIX_INFO, MUSIC_MIX_NAME, MUSIC_OFF, TRACK_IDS, getTrack } from '../data/music';
import { OPTIONS_LAYOUT, OPTIONS_TABS, type OptionsTab } from '../data/optionsLayout';
import { LANGS, LANG_NAMES, getLang, t } from '../i18n';
import { clampVolume, getSettings, updateSettings } from '../settings';
import { sfx } from './audio';
import { effectiveCardPalette, ownedPalettes } from './cosmeticFx';
import { haptics } from './haptics';
import { languageRowTexts, switchLanguage } from './langSwitch';
import { backBar } from './MenuWindows';
import { segmented, slider, switchToggle } from './optionWidgets';
import { syncManager } from './syncManager';
import { C, shade } from './theme';
import { easeOutCubic, loop, tween } from './tween';
import { Button, label, wrapText } from './widgets';

const L = OPTIONS_LAYOUT;

export interface OptionsDeps {
  version: string;
  onBack: () => void;
  onBackup: () => void;
  onSync: () => void;
  /** Kurzer Probe Shake beim Einschalten von Screen Shake */
  shakePreview: () => void;
}

/** Zuletzt geöffneter Bereich (bleibt beim Zurückkehren aus Sichern oder Koppeln erhalten) */
let lastTab: OptionsTab = 'anzeige';

/**
 * Optionen als Fenster: oben vier Reiter, darunter die Einstellungen mittig untereinander, unten Zurück.
 * Alles wird sofort gespeichert und angewendet.
 */
export function buildOptions(box: Container, deps: OptionsDeps) {
  const R = L.row, TB = L.tab;
  const tabs = new Container();
  const content = new Container();
  box.addChild(tabs, content, backBar(L.w, L.h, deps.onBack));
  const names: Record<OptionsTab, string> = { anzeige: t('Anzeige'), ton: t('Ton'), spiel: t('Spiel'), daten: t('Daten') };

  const drawTabs = () => {
    for (const c of tabs.removeChildren()) c.destroy({ children: true });
    const n = OPTIONS_TABS.length, tw = n * TB.w + (n - 1) * TB.gap, x0 = (L.w - tw) / 2;
    tabs.addChild(new Graphics().roundRect(x0 - TB.pad, TB.y - TB.pad, tw + 2 * TB.pad, TB.h + 7 + 2 * TB.pad, 14).stroke({ width: TB.frame, color: C.text }));
    OPTIONS_TABS.forEach((id, i) => {
      const on = id === lastTab;
      const b = new Button(names[id], TB.w, TB.h, on ? C.mult : shade(C.mult, TB.idleShade), () => { if (id !== lastTab) { lastTab = id; drawTabs(); renderTab(); } }, TB.size);
      b.position.set(x0 + TB.w / 2 + i * (TB.w + TB.gap), TB.y + TB.h / 2);
      tabs.addChild(b);
      if (on) {
        const m = new Graphics().poly([-11, -9, 11, -9, 0, 5]).fill(C.mult);
        m.position.set(b.x, TB.y - TB.pad - 8);
        loop(m, 'y', m.y, m.y - 5, 500);
        tabs.addChild(m);
      }
    });
  };

  let y = 0;
  /** Name mittig, darunter die Bedienung (Maße w mal h, Ursprung links oben) und ein optionaler Hinweis */
  const block = (name: string, ctl: Container, w: number, h: number, note = '') => {
    const n = label(name, R.titleSize);
    n.position.set(L.w / 2, y + R.titleH / 2 - 4);
    ctl.position.set((L.w - w) / 2, y + R.titleH);
    content.addChild(n, ctl);
    y += R.titleH + h;
    if (note) {
      const d = label(note, R.noteSize, C.textDim);
      if (d.width > L.w - 80) d.scale.set((L.w - 80) / d.width);
      d.position.set(L.w / 2, y + R.noteH / 2 + 4);
      content.addChild(d);
      y += R.noteH;
    }
    y += R.gap;
  };
  /** Schalter: Name links, Schalter rechts, mittig im Fenster */
  const toggleRow = (name: string, on: boolean, change: (v: boolean) => void, note = '') => {
    const x = (L.w - R.toggleW) / 2;
    const n = label(name, R.titleSize);
    n.anchor.set(0, 0.5);
    n.position.set(x, y + L.control.h / 2);
    const s = switchToggle(on, change);
    s.position.set(x + R.toggleW - L.control.switchW, y);
    content.addChild(n, s);
    if (n.width > R.toggleW - L.control.switchW - 16) n.scale.set((R.toggleW - L.control.switchW - 16) / n.width);
    y += L.control.h;
    if (note) {
      const d = label(note, R.noteSize, C.textDim);
      d.position.set(L.w / 2, y + R.noteH / 2 + 4);
      content.addChild(d);
      y += R.noteH;
    }
    y += R.gap - 6;
  };
  const sliderRow = (name: string, value: number, change: (v: number) => void) => {
    const total = L.control.sliderW + 30 + L.control.sliderValueW;
    const holder = new Container();
    const s = slider(value, VOLUME_STEP, change, () => sfx.chips(2));
    s.y = L.control.h / 2;
    holder.addChild(s);
    block(name, holder, total, L.control.h);
  };
  const choiceRow = (name: string, note: string, items: { id: string; name: string }[], current: string, width: number, pick: (id: string) => void, size = 22) =>
    block(name, segmented(items, current, width, pick, size), width, L.control.h, note);
  const buttonRow = (name: string, note: string, text: string, color: number, tap: () => void) => {
    const holder = new Container(), w = R.toggleW, h = 68;
    const b = new Button(text, w, h, color, tap, 27);
    b.position.set(w / 2, h / 2);
    holder.addChild(b);
    block(name, holder, w, h + 8, note);
  };

  const renderTab = () => {
    for (const c of content.removeChildren()) c.destroy({ children: true });
    y = R.y0;
    const st = getSettings();
    const set = (patch: Parameters<typeof updateSettings>[0]) => { updateSettings(patch); };

    if (lastTab === 'anzeige') {
      toggleRow(t('CRT Effekt'), st.crt, (v) => set({ crt: v }));
      toggleRow(t('Screen Shake'), st.shake, (v) => { set({ shake: v }); if (v) deps.shakePreview(); });
      choiceRow(
        t('Grafik'), st.quality === 'sparsam' ? t('30 FPS, ohne CRT und Edition Glanz') : st.quality === 'supernova' ? t('Funken, Orbs und Sternenstaub') : t('Volle Effekte'),
        QUALITY_IDS.map((id) => ({ id, name: QUALITY_NAMES[id] })), st.quality, 470,
        (id) => { const q = QUALITY_IDS.find((x) => x === id); if (q) set({ quality: q }); renderTab(); },
      );
      {
        // Standard und Hoher Kontrast immer, weitere Paletten nur, wenn sie als Kosmetik besessen werden
        const pals = ownedPalettes().map((id) => ({ id: id as string, name: CARD_PALETTES[id].name }));
        const cur = effectiveCardPalette();
        const pick = (id: string) => { const p = ownedPalettes().find((x) => x === id); if (p) set({ cardPalette: p }); renderTab(); };
        choiceRow(t('Kartenfarben'), CARD_PALETTES[cur].description, pals, cur, pals.length > 2 ? L.w - 80 : 470, pick, pals.length > 4 ? 18 : 22);
      }
      toggleRow(t('FPS Anzeige'), st.fps, (v) => set({ fps: v }));
    } else if (lastTab === 'ton') {
      sliderRow(t('Lautstärke'), st.volume, (v) => set({ volume: clampVolume(v) }));
      sliderRow(t('Musiklautstärke'), st.musicVolume, (v) => set({ musicVolume: clampVolume(v) }));
      const mt = getTrack(st.music);
      const musicDesc = st.music === MUSIC_MIX ? MUSIC_MIX_INFO : mt ? mt.info : t('Ruhige Hintergrundmusik, aus');
      const items = [
        { id: MUSIC_MIX, name: MUSIC_MIX_NAME },
        ...TRACK_IDS.map((id) => ({ id, name: getTrack(id)?.name ?? id })),
        { id: MUSIC_OFF, name: t('Aus') },
      ];
      choiceRow(t('Musik'), musicDesc, items, st.music, L.w - 80, (id) => { set({ music: id }); renderTab(); });
    } else if (lastTab === 'spiel') {
      choiceRow(
        t('Animationstempo'), t('Zählen, Karten und Übergänge'),
        SPEED_STEPS.map((s) => ({ id: s.id, name: s.name })), st.speed, 620,
        (id) => { set({ speed: id }); renderTab(); }, 20,
      );
      toggleRow(
        t('Vibration'), st.haptics, (v) => { set({ haptics: v }); if (v) haptics.victory(); else haptics.stop(); },
        haptics.supported ? '' : t('Auf diesem Gerät nicht verfügbar (z. B. iPad)'),
      );
      const lr = languageRowTexts();
      choiceRow(lr.name, lr.desc, LANGS.map((l) => ({ id: l, name: LANG_NAMES[l] })), getLang(), 470, (id) => switchLanguage(id as typeof LANGS[number]));
    } else {
      const coupled = syncManager.isCoupled();
      buttonRow(t('Spielstand'), t('Sichern, übertragen und zurückladen'), t('Sichern'), C.chips, deps.onBackup);
      buttonRow(t('Geräte koppeln'), coupled ? t('Gekoppelt, der Stand wird abgeglichen') : t('Einen Spielstand auf mehreren Geräten nutzen'), coupled ? t('Gekoppelt') : t('Koppeln'), coupled ? C.green : C.chips, deps.onSync);
      const about = wrapText(`${t('Sternwarte der Alchemisten, ein privates Roguelike Poker Deckbuilder Spiel.')}\n${t('Version {version}', { version: deps.version })}`, R.inner, 19, C.textDim);
      about.position.set(L.w / 2, y + 16);
      content.addChild(about);
    }
    // Einstellungen mittig zwischen Reitern und Zurück
    content.y = Math.max(0, (L.h - R.backSpace - y) / 2);
    content.alpha = 0;
    void tween(content, { alpha: 1 }, 160, easeOutCubic);
  };
  drawTabs();
  renderTab();
}
