"""Erzeugt src/data/cardArt/courtArt.ts aus einem Bild der zwölf Bildkarten.

Vorlage: klassisches englisches Spielkartenmuster von Adrian Kennard (https://www.me.uk/cards/), CC0 1.0,
Paket @letele/playing-cards 0.1.0. Erwartet ein PNG mit 6 mal 2 Karten (S H C D, je J Q K), je Karte
960 mal 1344 Pixel bei 976 mal 1360 Raster und 8 Pixel Rand. Aufruf: python3 tools/court-art.py karten.png
"""
import sys
import numpy as np
from PIL import Image

W, H = 106, 184          # Pixel im Fenster (doppelte Kartenauflösung)
SRC = np.array([[255, 255, 255], [0, 0, 0], [255, 0, 0], [68, 68, 255], [255, 204, 68]])
WHITE, INK, MAIN, STEEL, GOLD = range(5)
LINE = 0.27              # ab diesem Anteil wird aus einer blauen Linie Tinte

img = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(int)


def corner_pips(cl):
    """Große schwarze Farbsymbole in den Ecken bekommen die Kartenfarbe"""
    h, w = cl.shape
    for x0 in (0, w - 150):
        seen = np.zeros((h, w), bool)
        for y in range(20, 170, 10):
            for x in range(x0 + 10, x0 + 140, 10):
                if cl[y, x] != INK or seen[y, x]:
                    continue
                stack, comp = [(y, x)], []
                seen[y, x] = True
                while stack:
                    a, b = stack.pop()
                    comp.append((a, b))
                    for c, d in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                        if 0 <= c < h and 0 <= d < w and cl[c, d] == INK and not seen[c, d]:
                            seen[c, d] = True
                            stack.append((c, d))
                ys, xs = zip(*comp)
                if max(ys) < 215 and max(xs) - min(xs) < 170 and len(comp) > 5000:
                    cl[list(ys), list(xs)] = MAIN


out = []
for n in range(12):
    y0, x0 = 8 + n // 6 * 1360, 8 + n % 6 * 976
    c = img[y0 + 162:y0 + 1182, x0 + 162:x0 + 798]
    cl = ((c[:, :, None] - SRC) ** 2).sum(-1).argmin(-1)
    corner_pips(cl)
    h, w = cl.shape
    s = ''
    for y in range(H // 2):
        row = []
        for x in range(W):
            a = cl[int(h * y / H):int(h * (y + 1) / H), int(w * x / W):int(w * (x + 1) / W)]
            f = np.bincount(a.ravel(), minlength=5) / a.size
            q = (f * [0.8, 1, 1, 1, 1]).argmax()
            if (q != STEEL and f[STEEL] > LINE) or (q == STEEL and f[STEEL] < 0.8):
                q = INK
            row.append(int(q))
        s += ''.join(chr(97 + row[i] * 5 + row[i + 1]) for i in range(0, W, 2))
    out.append(f"  {'SHCD'[n // 3]}{'JQK'[n % 3]}: '{s}',")

print("""// Automatisch erzeugt von tools/court-art.py, nicht von Hand ändern.
// Klassisches englisches Spielkartenmuster nach Adrian Kennard (https://www.me.uk/cards/), gemeinfrei (CC0 1.0).
// Obere Hälfte je Figur, die untere ist dieselbe um 180 Grad gedreht. Ein Buchstabe steht für zwei Pixel:
// a = 0, wert = links * 5 + rechts. Farben: 0 Weiß, 1 Tinte, 2 Kartenfarbe, 3 Graublau, 4 Gold.
export type CourtId = `${'S' | 'H' | 'C' | 'D'}${'J' | 'Q' | 'K'}`;

export const COURT_ART_W = %d;
export const COURT_ART_H = %d;

export const COURT_ART: Record<CourtId, string> = {
%s
};""" % (W, H, '\n'.join(out)))
