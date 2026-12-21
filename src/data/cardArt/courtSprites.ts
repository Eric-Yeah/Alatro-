import type { Suit } from '../../core/types';

// Zwölf eigene Figuren der Bildkarten im Stil klassischer Spielkarten (französisches Bild): weiße Gesichter mit
// feinen Linien, gelocktes Haar, gemusterte Gewänder, flache Farben. Jede Farbe steht für ein Element:
// Spades Nacht, Hearts Feuer, Clubs Wald, Diamonds Gold. Die Köpfe sind Raster, Gewand und Gegenstand zeichnet
// ui/cardArt/portrait.ts. Zeichen: k Tinte, w Weiß, h Haar, g Gold, a Kartenfarbe, s Graublau, m Mund.

export type Court = 'J' | 'Q' | 'K';
export type CourtId = `${Suit}${Court}`;

export type ItemKind = 'schwert' | 'flammenstab' | 'hirschstab' | 'axt' | 'nachtlilie' | 'rose' | 'farn' | 'sonnenblume' | 'hellebarde' | 'fackel' | 'blattstab' | 'schluessel';

export interface Figure {
  name: string;
  hair: 'gold' | 'steel' | 'white' | 'wood';
  item: ItemKind;
  /** Kopf gespiegelt (Blick zur anderen Seite) */
  flip?: boolean;
}

export const FIGURES: Record<CourtId, Figure> = {
  SJ: { name: 'Nachtlehrling', hair: 'gold', item: 'hellebarde' },
  SQ: { name: 'Mondpriesterin', hair: 'steel', item: 'nachtlilie' },
  SK: { name: 'Sternwächter', hair: 'white', item: 'schwert' },
  HJ: { name: 'Glasbläser', hair: 'wood', item: 'fackel', flip: true },
  HQ: { name: 'Feuermeisterin', hair: 'gold', item: 'rose', flip: true },
  HK: { name: 'Hüter der Glut', hair: 'gold', item: 'flammenstab', flip: true },
  CJ: { name: 'Kräutersammler', hair: 'gold', item: 'blattstab' },
  CQ: { name: 'Blütenkundige', hair: 'wood', item: 'farn' },
  CK: { name: 'Hirschkönig', hair: 'wood', item: 'hirschstab' },
  DJ: { name: 'Goldsucher', hair: 'steel', item: 'schluessel', flip: true },
  DQ: { name: 'Sonnenbotin', hair: 'gold', item: 'sonnenblume', flip: true },
  DK: { name: 'Münzherr', hair: 'steel', item: 'axt', flip: true },
};

/** Köpfe mit Krone oder Kappe, 23 Pixel breit */
export const HEADS: Record<Court, readonly string[]> = {
  K: [
    '...........k...........',
    '..k.......kgk.......k..',
    '.kgk..k..kgggk..k..kgk.',
    '.kggk.kk.kgagk.kk.kggk.',
    '..kggkkgkkgggkkgkkggk..',
    '..kgggggggggggggggggk..',
    '..kgagggaggagggaggagk..',
    '..kgggggggggggggggggk..',
    '...kkkkkkkkkkkkkkkkk...',
    '...kakakakakakakakak...',
    '...kkkkkkkkkkkkkkkkk...',
    '..khhkwwwwwwwwwwwkhhk..',
    '.khkhkwkkkwwwkkkwkhkhk.',
    '.khhkkwwwwwkwwwwwkkhhk.',
    '.kkhhkwkkwwkwkkwwkhhkk.',
    '.khkhkwwwwwkwwwwwkhkhk.',
    '.khhkkwwwwkkwwwwwkkhhk.',
    '.kkhhkwwwwwwwwwwwkhhkk.',
    '.khkhkhhhkkkkkhhhkhkhk.',
    '.khhkhhkhhmmmhhkhhkhhk.',
    '..kkhhkhhkhhhkhhkhhkk..',
    '...khkhhkhhkhhkhhkhk...',
    '....khhkhhkhkhhkhhk....',
    '....kkhhkhhkhhkhhkk....',
    '......kkhkhkhkhkk......',
    '........kkkkkkk........',
  ],
  Q: [
    '...........k...........',
    '......k...kgk...k......',
    '.....kgk.kgagk.kgk.....',
    '.....kggkgggggkggk.....',
    '.....kgggggggggggk.....',
    '.....kagagagagagak.....',
    '....kkkkkkkkkkkkkkk....',
    '...khhhhhhkhkhhhhhhk...',
    '..khhkhhhkwwwkhhhkhhk..',
    '.khhkhhkkwwwwwkkhhkhhk.',
    '.khkhhkwwwwwwwwwkhhkhk.',
    '.khkhkwwkkwwwkkwwkhkhk.',
    '.khkhkwwwwwkwwwwwkhkhk.',
    '.khkhkwkkkwkwkkkwkhkhk.',
    '.khhkkwwwwwkwwwwwkkhhk.',
    '.khkhkwwwwkkwwwwwkhkhk.',
    '.khkhhkwwwwwwwwwkhhkhk.',
    '.khhkhkwwwwmmwwwkhkhhk.',
    '.khkhhhkwwwwwwwkhhhkhk.',
    '.khkhkhhkkwwwkkhhkhkhk.',
    '.khhkhkhhkwwwkhhkhkhhk.',
    '.khkhhkhkwwwwwkhkhhkhk.',
    '.kkhkhkgagagagagkhkhkk.',
    '..khhkkkkkkkkkkkkkhhk..',
  ],
  J: [
    '..............kkkk.....',
    '...........kkkssssk....',
    '.....kkkkkkaakssksk....',
    '...kkaaaaaaakssksk.....',
    '..kaaakaaakaaksskaakk..',
    '..kaaaaaaaaaaakkaaaak..',
    '...kkkkkkkkkkkkkkkkk...',
    '...kggkggkggkggkggkk...',
    '...kkkkkkkkkkkkkkkkk...',
    '..khhkwwwwwwwwwwwkhhk..',
    '.khhhkwwkkwwwkkwwkhhhk.',
    '.khkhkwwwwwkwwwwwkhkhk.',
    '.khkhkwkkkwkwkkkwkhkhk.',
    '.khkhkwwwwwkwwwwwkhkhk.',
    '.khkhkwwwwkkwwwwwkhkhk.',
    '.khhhkwwwwwwwwwwwkhhhk.',
    '.khkhhkwwwwmmmwwkhhkhk.',
    '.khkkhkwwwwwwwwwkhkkhk.',
    '.khhhkhkwwwwwwwkhkhhhk.',
    '..kkhhk.kkwwwkk.khhkk..',
    '....kk...kwwwk...kk....',
    '.........kwwwk.........',
  ],
};

/** Zeichen der vier Elemente als Stickerei auf dem Gewand (7 mal 7): Mond, Flamme, Blatt, Sonne */
export const MOTIFS: Record<Suit, readonly string[]> = {
  S: ['..##...', '.##....', '##.....', '##.....', '##...#.', '.#####.', '..###..'],
  H: ['...#...', '...##..', '.#.##..', '.#####.', '##.#.##', '##...##', '.#####.'],
  C: ['.....##', '...####', '..##.#.', '.##.##.', '.#.##..', '.###...', '#......'],
  D: ['...#...', '.#.#.#.', '..###..', '###.###', '..###..', '.#.#.#.', '...#...'],
};
