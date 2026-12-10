[README.md](https://github.com/user-attachments/files/36158598/README.md)
# Harteschale Rollable Sheet 1.0.1

Nicht-invasiver Zusatzbogen für DSA 4.1 Harteschales Hausregeln. Die Daten liegen unter `flags.harteschale-rollable.sheet`, damit das Modul die `actor.system`-Struktur des Harteschale-Systems nicht überschreibt.

## 1.0.1
- Neuer Foundry-V14-`ActorSheetV2`-Aufbau.
- Ein einziger echter vertikaler Scrollbereich für den gesamten Bogen.
- Header bleibt sichtbar, der komplette Inhalt darunter scrollt.
- ODS-basierte Bereiche: Eigenschaften, Basiswerte, AP, Sprache/Schrift, Vorteile/Nachteile, Charakterprägung, Talente nach Kategorien, Gaben/LkW/RkW, Kampfwerte, Nahkampf-SF, Rüstung, Nahkampfwaffen, Fernkampf-SF, Fernkampfwaffen, Magiewerte, Magie-SF, Zauber, Karmawerte, karmale SF, Mirakel(+), Liturgien, Ausrüstung/Vermögen und Notizen.
- Manuelle Eingabe und Speichern.
- Talent-/Zauber-/Liturgieproben mit 3W20-Attributvergleich und TaP*/ZfP*/LkP*-Restwert.
- Bestehende Flag-Daten aus 0.9.x werden weiterverwendet.

## Quelle
Die Feldstruktur und die vorbefüllten Talent-/Liturgieeinträge orientieren sich an `Charakterbogen_V2.2.0.ods`.


## Kompendium-Import (1.0.3)
HSHR-Liturgien können per Drag & Drop aus dem HSHR-Kompendium auf den Charakterbogen übernommen werden. Probeattribute und LkW bleiben manuell editierbar, da sie im exportierten Liturgie-Dokument nicht als eigene Felder vorhanden sind.
