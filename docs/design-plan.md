# Designplan: Neues Aussehen und Spielgefühl

Stand: 21.12.2026. Status: **Vorschlag, noch nicht freigegeben.** Neu gezeichnet und eingebaut sind bereits die Spielkarten (0.14.2). Spielbarer Entwurf: `docs/design-entwurf.html` (eigene Karten, eigene Schrift, eigene Klänge, vereinfachte Regeln). Er zeigt Richtung und Tempo, nicht den fertigen Umfang.

## Warum es heute billig wirkt

1. Der Tisch ist fast leer und dunkelblau, die Filzfläche sieht man kaum.
2. Alles ist gleich laut: viele kleine Kästen mit heller Kante, keine klare Hauptsache.
3. Karten und Jokers sind klein, obwohl sie das Schönste am Spiel sind.
4. Die Zählung klingt und läuft gleichförmig, die Endzahl kommt ohne Aufbau.
5. Pixel Schrift und glatte Schrift sind gemischt.

## Leitidee

Ein lebendiger, farbiger Tisch, wenige dicke Flächen, große Karten. Der ganze Bildschirm reagiert auf die Hand. Das Thema bleibt die Sternwarte der Alchemisten: die Farbe fließt wie Flüssigkeit im Kolben, Chips und Mult brennen wie im Labor. Die Vorlagen geben nur Richtung und Energie vor, Motive, Namen, Schilder und Klänge bleiben eigene.

| Baustein | Entscheidung |
| --- | --- |
| Hintergrund | fließende Farbe in groben Pixeln. Small Blind Smaragd, Big Blind Kupfer, Boss Karmin (gefärbt durch die Bossfarbe), Shop Violett |
| Flächen | eine dunkle Tinte (`#1b2429`), eine Akzentfarbe pro Phase, dicke Unterkante, keine hellen Randlinien |
| Signalfarben | Blau nur für Chips, Rot nur für Mult, Gold nur für Geld und Erfolg |
| Schrift | überall die eigene Pixel Schrift, drei Größen, lange Texte im hellen Kasten |
| Karten | rund 25 % größer, Fächer mit Neigung, Federung, Schatten nach Höhe |
| Bildschirmfilter | feine Zeilen und dunkler Rand. Wölbung nur als Option, weil sie die Schrift weich macht |

## Was sich belohnend anfühlen soll

1. **Wählen:** Karte springt hoch, kleiner Funke, eigener Ton. Handname und Startwerte sofort sichtbar.
2. **Zählen:** Jeder Schritt hat Schlag, Schild, Funken und einen höheren Ton. Der Abstand schrumpft von 330 auf 62 ms, lange Ketten beschleunigen also, statt sich zu ziehen.
3. **Spannung:** Reicht die Hand schon für das Ziel, brennen Chips und Mult, bevor das Ergebnis feststeht. Je weiter darüber, desto höher.
4. **X Mult:** kurzer Bildstopp, tiefer Ton, Wackeln. Bleibt diesen Effekten vorbehalten, damit er besonders ist.
5. **Aufprall:** Chips und Mult krachen zusammen, die Endzahl füllt den Tisch und fliegt in die Rundenleiste. Größe und Wackeln richten sich nach dem Anteil am Ziel.
6. **Ziel erreicht:** Die Leiste wird mitten im Füllen golden, mit Akkord und Funkenregen.
7. **Auszahlung:** Jeder Dollar einzeln, Ton steigt, dann fliegen die Münzen ins Konto.
8. **Shop:** Karten fallen ins Fach. Packs reißen auf, seltene Karten kündigen sich vor dem Umdrehen durch ihre Farbe an.
9. **Selten und groß:** neue persönliche Bestzahl, erste Hand eines Typs und Boss besiegt bekommen je einen eigenen kurzen Moment.

**Grenzen:** Kleine Hände bleiben klein, sonst stumpft es ab. Jede Feier lässt sich wegtippen. Tempo 1x bis 10x und reduzierte Bewegung bleiben. Kein künstliches "knapp daneben", die Anzeige sagt immer die Wahrheit.

## Aus dem Video übernommen (Standbilder, als Entwurf gebaut)

* Startbild mit kreisenden Karten, die beim Start in ein Licht stürzen. Danach öffnet sich der Tisch.
* Fächer für Jokers, Consumables und Hand mit Zählern, sichtbarer Kartenstapel mit Restzahl.
* Emblem neben dem Ziel. Eigene Idee: Mondphasen für die Blinds, ein Kolben für den Shop.
* Chips als gedrehte blaue Raute über der Karte, Ziffern zappeln beim Zählen, Mult als rotes Schild.
* Run Info und Optionen als große Farbtasten in der Punktesäule, malerischer Filz mit weichen Pinselflächen.

## Bildschirme

* **Runde:** links Punktesäule (Blind, Round Score mit Leiste, Hand, Chips mal Mult, Hands, Discards, Geld, Ante), oben Jokers und Consumables, Mitte frei für die Wertung, unten Hand und drei große Knöpfe.
* **Blind Wahl:** drei hohe Tafeln steigen von unten auf, die aktuelle steht höher. Gegner als großes Emblem, Tag als Anhänger.
* **Shop:** Tafel fährt von unten hoch, Tisch und Jokers bleiben sichtbar. Obere Reihe Jokers und Karten, untere Reihe Voucher und Packs. Eigenes Leuchtschild als Sternbild.
* **Pack:** Pack in der Mitte, aufreißen, Karten fächern auf.
* **Game Over und Sieg:** beste Hand als Held, danach Zahlen.
* **Home, Sammlung, Pokalpfad, Optionen:** gleiche Flächen und Farben, Aufbau bleibt.
* **Hochformat:** eigene Anordnung statt halber Höhe (im Entwurf zu sehen).

## Technik

* Engine und Spielstand bleiben unberührt, alles hängt weiter an den ScoreEvents.
* `src/ui/Game.ts` (rund 2870 Zeilen) vorher aufteilen: `RoundScene`, `ScoreDirector` (Ablauf der Wertung), `Hud`, `Overlays`. Sonst wird jede Stufe riskant.
* Neu: `spring.ts` (eine Federung für alle Karten), Takt und Stärke als Tabelle in `src/data/juice.ts`, Farben je Phase in `src/ui/theme.ts`.
* Hintergrund in halber oder drittel Auflösung, das passt zum Pixel Look und spart Leistung. Partikel mit fester Obergrenze.

## Stufen

| Stufe | Inhalt | Aufwand |
| --- | --- | --- |
| 1 | `Game.ts` aufteilen, ohne sichtbare Änderung | mittel |
| 2 | Farben, Schrift, Flächen, Knöpfe, neuer Hintergrund | mittel |
| 3 | Rundenbildschirm mit großen Karten und Federung | mittel |
| 4 | Wertung: Takt, Flammen, Aufprall, Leiste, Klang | groß |
| 5 | Auszahlung, Shop, Packs, Blind Wahl | groß |
| 6 | Home, Sammlung, Pokale, Optionen, Game Over | mittel |
| 7 | Hochformat und Feinschliff auf dem iPad | mittel |

Nach jeder Stufe ist das Spiel spielbar und getestet. Nach Stufe 4 lohnt sich ein Probespiel auf dem iPad, bevor der Rest folgt.

## Risiken

* **Bildrate auf dem iPad** lässt sich hier nicht messen. Prüfen mit der FPS Anzeige nach Stufe 2 und 4, die Grafikstufen bleiben als Notbremse.
* **Klang und Gewicht** sind Geschmack, die Zahlen stehen deshalb zentral in den Daten.
* **Vibration:** Auf dem iPad im Browser nicht verfügbar, das Gefühl muss aus Bild und Ton kommen.
* **Freigeschaltete Himmel und Funken** aus der Wunderkammer müssen auch auf dem neuen Hintergrund sichtbar bleiben, sie ersetzen dann die Phasenfarbe.
