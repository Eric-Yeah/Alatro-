// Embleme der Blinds und des Shops: Mondphasen (Sichel, Halbmond, Finsternis) und ein Kolben, als kleine Pixel Münzen.
export type EmblemKind = 'small' | 'big' | 'boss' | 'shop';

/** Kantenlänge in Pixeln, Radien von Rand, Leuchtring und Feld */
export const EMBLEM = { px: 22, rim: 10.8, ring: 9.3, field: 8, moon: 6, rimColor: 0x10171b };

export const EMBLEM_COLORS: Record<EmblemKind, { field: number; light: number; extra: number }> = {
  small: { field: 0x0e3b2a, light: 0x5fe0a4, extra: 0x5fe0a4 },
  big: { field: 0x4a2408, light: 0xffc04a, extra: 0xffc04a },
  boss: { field: 0x3d0714, light: 0xff6a78, extra: 0xff6a78 },
  shop: { field: 0x2a1746, light: 0xc79bff, extra: 0xffd84a },
};
