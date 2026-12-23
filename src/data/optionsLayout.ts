// Zahlen für den Optionen Bildschirm (reine Darstellung, Spielfeld 1440 mal 1000).

export const OPTIONS_LAYOUT = {
  w: 900,
  h: 880,
  /** Reiter oben in einem hellen Rahmen, über dem gewählten ein kleiner Zeiger */
  tab: { y: 34, w: 186, h: 64, gap: 12, frame: 4, pad: 10, size: 27, idleShade: 0.72 },
  /** Einstellungen: mittig untereinander, Name über der Bedienung */
  row: { y0: 150, inner: 640, titleSize: 27, noteSize: 17, titleH: 38, noteH: 24, gap: 24, toggleH: 58, toggleW: 520, backSpace: 100 },
  /** Bedienelemente */
  control: { h: 56, switchW: 128, sliderW: 480, sliderValueW: 76, knob: 40, segGap: 4, segPad: 5 },
  /** Griffe und Schienen (Schalter, Schieberegler, Auswahlleiste): Unterrand, Eckenradius, Schatten, Maße */
  knob: {
    edge: 3,
    radius: 6,
    shadowBlur: 3,
    shadowDy: 4,
    shadowAlpha: 0.6,
    switchPad: 6,
    switchKnobW: 54,
    knobColor: 0xdfe8f2,
    /** Farbwert für die Schiene im An Zustand (die vertiefte Fläche dunkelt ihn ab, daher heller gewählt) */
    onColor: 0xff6a5c,
    trackRadius: 10,
    railH: 18,
    tickY: 18,
    valueH: 44,
    valuePadL: 0,
    valuePadR: 12,
  },
} as const;

export type OptionsTab = 'anzeige' | 'ton' | 'spiel' | 'daten';
export const OPTIONS_TABS: readonly OptionsTab[] = ['anzeige', 'ton', 'spiel', 'daten'];
