<!-- Version: 0.9.73 (2026-12-29 08:06 UTC) - Hinweis fruehe Version -->
# FlowCraft

Eine ausführliche, für Einsteiger verständliche Anleitung zur Lovelace-Karte
**FlowCraft**, die grafisch erstellte Abläufe (Wenn → Falls → Dann) in
native Home-Assistant-Automationen und -Skripte übersetzt – ganz ohne
YAML-Kenntnisse.

*[Read this in English](README.md)*

> **Frühe Version:** FlowCraft ist neu und noch nicht in allen Situationen erprobt. Prüfe jeden Flow nach dem Deploy, bevor du dich darauf verlässt. Fehler bitte als [GitHub-Issue](https://github.com/robine2006/ha-flowcraft/issues) melden.

![FlowCraft Editor](docs/editor.png)

---

> **Neu hier?** Zuerst zur [Installation](#installation), danach zum [ersten Flow](#3-schritt-für-schritt-deinen-ersten-flow-erstellen).

## 1. Was ist FlowCraft?

FlowCraft ist eine Lovelace-Karte für dein Home-Assistant-Dashboard. Sie
sieht aus wie ein kleines Node-RED: Du ziehst Bausteine ("Nodes") auf eine
Zeichenfläche, verbindest sie mit Linien und beschreibst so einen Ablauf
nach dem Muster:

> **Wenn** etwas passiert (Auslöser) **→ Falls** eine Bedingung zutrifft
> (optional) **→ Dann** tue etwas (Aktion).

Wenn du auf **„Deploy“** klickst, übersetzt die Karte deinen selbst
gebauten Ablauf automatisch in eine ganz normale Home-Assistant-Automation
(oder beim Alexa-Schalter in Skripte plus einen Helfer) und legt sie in Home Assistant
an. Du musst also **kein YAML schreiben** – die Karte erledigt das für dich
im Hintergrund. Es läuft dabei kein separater Dienst oder Add-on mit: das
Ergebnis ist eine ganz normale Automation/ein normales Skript, das komplett
in deiner eigenen Home-Assistant-Konfiguration lebt.

Installationsanleitung siehe Abschnitt „Installation“ weiter unten bzw. in
der [README.md](README.md).

---

## 2. Die Bedienoberfläche im Überblick

Oben in der Karte gibt es eine Werkzeugleiste, links eine Bausteinpalette,
in der Mitte die Zeichenfläche (Canvas) und rechts das Einstellungsfeld für
den gerade ausgewählten Baustein.

### 2.1 Werkzeugleiste (von links nach rechts)

<img src="docs/werkzeugleiste.png" alt="Werkzeugleiste">

| Element | Bedeutung |
|---|---|
| Dropdown (Flow-Auswahl) | Wechselt zwischen deinen gespeicherten Flows (ein Flow = ein Ablauf/eine spätere Automation) |
| **+ Neuer Flow** | Legt einen weiteren, leeren Flow an |
| Textfeld „Flow-Name“ | Name des aktuell geöffneten Flows (frei wählbar, erscheint später als Automations-Name) |
| Checkbox **„aktiv“** | Legt fest, ob die Automation nach dem Deploy ein- oder ausgeschaltet ist |
| **Deploy** | Übersetzt den Flow in eine echte HA-Automation/HA-Skript und speichert sie in Home Assistant |
| **▶ Test** | Führt die bereits deployte Automation/das Skript einmal wirklich aus (inkl. Prüfung der Falls-Bedingungen mit den aktuellen echten Werten) – zum Debuggen, ohne extra Helfer. Solange der Test läuft, steht oben auf der Fläche ein oranges Feld mit der verstrichenen Zeit. Darin brichst du den Test mit **✖ Abbrechen** ab (bereits geschaltete Geräte bleiben, wie sie sind); während einer Verzögerung überspringt **⏭ Weiter** die Wartezeit. Flows mit Verzögerung werden dafür immer mit einer vorübergehenden Automation aus dem Stand auf der Fläche getestet (ohne Deploy, Wochentags- und Titelfilter des Auslösers werden übersprungen). Der Lauf wird live angezeigt: Der aktuelle Baustein blinkt, erledigte sind grün, bei Verzögerungen läuft die Restzeit mit, am Ende steht „Test beendet“ (Administrator-Konto nötig). **Test-Vorgaben:** Hat der Flow Bedingungen oder mehrere Auslöser, öffnet **▶ Test** ein kleines Fenster. Dort wählst du den Auslöser und stellst jede Bedingung auf *echt prüfen*, *als erfüllt* oder *als nicht erfüllt annehmen* (der aktuelle Stand steht dabei). Bei Vorgaben legt FlowCraft eine vorübergehende Automation aus dem Stand auf der Fläche an (auch ohne Deploy) und löscht sie danach; die deployte Automation bleibt unverändert. Wochentags- und Titelfilter des Auslösers werden dabei übersprungen. Geräte werden wirklich geschaltet. Ein Klick auf die leere Fläche entfernt die Markierungen |
| **🔍 Simulieren** | Prüft alle Bedingungen mit den aktuellen Werten und zeigt Schritt für Schritt an, was passieren *würde* – schaltet aber **nichts** wirklich |
| **Vorschau** | Zeigt das erzeugte HA-YAML als Text an (nur zur Kontrolle, muss nicht verstanden werden) |
| **Flow löschen** | Löscht den aktuell geöffneten Flow inkl. der zugehörigen Automation/Skripte in Home Assistant |
| **⚙ Integrationen** | Öffnet einen Filter: welche Integrationen bei der Geräteauswahl angeboten werden (siehe Abschnitt 6) |
| **⧉ Kopieren / 📋 Einfügen** | Kopiert/fügt ausgewählte Bausteine ein (auch per Strg+C / Strg+V) |
| **↶ Rückgängig** | Macht die letzte Änderung rückgängig (auch per Strg+Z) |
| **🕘 Letzter Lauf** | Zeigt auf der Zeichenfläche, welchen Weg der Flow zuletzt wirklich genommen hat (siehe Abschnitt 2.5) |
| **− / 100 % / +** | Ansicht verkleinern, zurück auf 100 %, vergrößern (auch Strg + Mausrad) |
| **⛶ Alles** | Verkleinert so weit, dass der ganze Flow zu sehen ist |
| **🧹 Aufräumen** | Ordnet die Bausteine in sauberen Reihen an (mit „Rückgängig“ widerrufbar) |
| **⬇ Export / ⬆ Import** | Sichert den Flow als JSON-Datei bzw. lädt ihn wieder |
| Statuszeile | Zeigt Erfolgs- oder Fehlermeldungen an |
| „vX.X.X“ | Die aktuelle Version der Karte |

### 2.2 Bausteinpalette (links)

Die Palette hat vier Gruppen:

<table><tr>
<td valign="top" width="25%"><strong>Notiz</strong><br>Info-Text, siehe 2.6<br><img src="docs/palette-notiz.png" alt="Palette: Notiz" width="170"></td>
<td valign="top" width="25%"><strong>Auslöser (Wenn)</strong><br>womit ein Ablauf startet<br><img src="docs/palette-ausloeser.png" alt="Palette: Auslöser (Wenn)" width="170"></td>
<td valign="top" width="25%"><strong>Bedingung (Falls)</strong><br>ein Filter, der nur unter bestimmten Umständen weiterlaufen lässt<br><img src="docs/palette-bedingungen.png" alt="Palette: Bedingung (Falls)" width="170"></td>
<td valign="top" width="25%"><strong>Aktion (Dann)</strong><br>was am Ende passiert<br><img src="docs/palette-aktionen.png" alt="Palette: Aktion (Dann)" width="170"></td>
</tr></table>

Ein Klick auf einen Baustein in der Palette legt ihn auf der Zeichenfläche ab.

Die Palette zeigt nur Bausteine, die in deinem Home Assistant funktionieren. Ohne Rollladen gibt es z. B. keinen Rollladen-Baustein, ohne Companion App keine Push-Benachrichtigung, und der Alexa-Schalter braucht Home Assistant Cloud mit aktiviertem Alexa. Kommt ein passendes Gerät dazu, erscheint der Baustein von selbst.

### 2.3 Zeichenfläche (Canvas)

<img src="docs/verbinden.png" alt="Bausteine verbinden">

*Die Bedingung ist ausgewählt: Die blaue Lauflinie führt hinein, die gelben führen über „Ja“ und „Nein“ hinaus.*

- Bausteine lassen sich mit der Maus verschieben.
- Jeder Baustein hat rechts einen kleinen Anschlusspunkt ("Ausgang"). Von dort
  aus zu einem anderen Baustein ziehen, um eine Verbindung ("Wire") zu
  erzeugen.
- **Bedingungs-Bausteine haben zwei Ausgänge**: der obere steht für „Ja/trifft
  zu“, der untere für „Nein/trifft nicht zu“. So lassen sich Wenn-Dann-Sonst-
  Abläufe bauen.
- Mehrere Bausteine gleichzeitig markieren: Rahmen aufziehen oder mit
  gedrückter Umschalttaste anklicken.
- Eine Verbindung löschen: auf die Linie klicken.
- Verbindungen weichen Bausteinen aus. Beim ausgewählten Baustein zeigen Lauflinien die Richtung (blau = hinein, gelb = hinaus).
- Einen Baustein löschen: auswählen und Entf-/Rücktaste drücken, oder im
  Einstellungsfeld rechts auf das Löschen-Symbol klicken.

### 2.4 Einstellungsfeld (rechts)

<img src="docs/einstellungen.png" alt="Einstellungen eines Bausteins">

Sobald ein Baustein angeklickt wird, erscheinen hier seine Einstellungen
(z. B. welcher Sensor, welcher Schwellenwert, welches Gerät). Pflichtfelder
sind markiert; ohne sie lässt sich nicht deployen.

**Mehrere Zweige:** Gehen von einem Ausgang mehrere Verbindungen ab, laufen diese Zweige **gleichzeitig**. Soll etwas nacheinander passieren, hänge die Bausteine hintereinander.

**Testfenster:**

![Testfenster: Auslöser und Bedingungen wählen](docs/test-dialog.png)

**Laufender Test:**

![Laufender Test mit Restzeiten, Weiter und Abbrechen](docs/test-running.png)

### 2.5 Simulieren und „Letzter Lauf“

**Simulieren:** Ist ein Baustein ausgewählt, wird nur der Strang abgespielt, zu dem er gehört (sein Auslöser und dieser Zweig). Ist ein Auslöser ausgewählt, laufen alle seine Zweige. Ohne Auswahl wird alles abgespielt.

**Letzter Lauf:** zeigt das letzte echte Auslösen, ohne etwas zu schalten.

![Letzter Lauf](docs/last-run.png)

| Anzeige | Bedeutung |
|---|---|
| grüner Rand und grüne Linie | wurde durchlaufen |
| oranger Rand | hier ging es nicht weiter (z. B. Bedingung nicht erfüllt) |
| blass | wurde nicht ausgeführt |

Im Bild hat der Bewegungsmelder ausgelöst, aber es war nicht dunkel genug. Ein zweiter Klick auf den Knopf zeigt wieder die normale Ansicht. Home Assistant hebt nur die letzten Läufe auf; direkt nach einem Neustart oder vor dem ersten Auslösen kann deshalb noch nichts vorhanden sein.

### 2.6 Info-Text (Notiz und Rahmen)

![Info-Text als Rahmen und Notiz](docs/info-text.png)

Der Baustein **ℹ️ Info-Text** ist eine reine Notiz. Er schaltet nichts, hat keine Anschlüsse und ändert am Deploy-Stand nichts.

- **Inhalt:** rechts Überschrift, Text (mehrzeilig) und Hintergrundfarbe wählen. Der Haken **Hintergrund durchsichtig** macht beim Rahmen die Fläche unter dem Text durchsichtig; der Kopf mit Überschrift und Text bleibt in der gewählten Farbe.
- **Rahmen:** an der rechten unteren Ecke über Bausteine aufziehen. So sieht man, was zusammengehört.
- **Rahmen verschieben:** am Kopf oder Rand anfassen; die Bausteine darin wandern mit.
- **Einzelne Bausteine im Rahmen verschieben:** Auswahlrechteck um sie ziehen. Der Rahmen wird nur mit markiert, wenn das Rechteck ihn ganz umschließt.

---

## 3. Schritt-für-Schritt: Deinen ersten Flow erstellen

Beispiel: „Wenn Bewegung im Flur erkannt wird UND es dunkel ist, schalte das
Flurlicht ein, warte 5 Minuten, schalte es wieder aus.“

1. Auf **„+ Neuer Flow“** klicken und dem Flow oben im Textfeld einen
   sprechenden Namen geben, z. B. „Flurlicht bei Bewegung“.
2. In der Palette unter „Auslöser“ auf **„Bewegung“** klicken – der Baustein
   erscheint auf der Zeichenfläche.
3. Baustein anklicken, rechts im Feld den passenden Bewegungsmelder
   auswählen.
<img src="docs/schritt-1-ausloeser.png" alt="Schritt 1 bis 3: Auslöser gewählt">

4. Unter „Bedingung“ auf **„Ist es dunkel?“** klicken, den Helligkeitssensor
   auswählen und ggf. den Schwellenwert anpassen.
5. Den Ausgang des Bewegungsmelder-Bausteins mit dem Bedingungsbaustein
   verbinden (Linie ziehen).
<img src="docs/schritt-2-bedingung.png" alt="Schritt 4 und 5: Bedingung verbunden">

6. Unter „Aktion“ auf **„Gerät schalten“** klicken, das Flurlicht auswählen,
   Aktion „Einschalten“.
7. Den **oberen** (Ja-)Ausgang der Bedingung mit diesem Aktions-Baustein
   verbinden.
8. Optional: „Verzögerung“-Baustein (5 Minuten) und einen zweiten „Gerät
   schalten“-Baustein (Ausschalten) hinzufügen und der Reihe nach verbinden.
<img src="docs/schritt-3-fertig.png" alt="Schritt 6 bis 8: fertiger Flow">

9. Auf **„🔍 Simulieren“** klicken, um zu prüfen, ob die Bedingung mit den
   aktuellen Werten wie erwartet reagiert (schaltet noch nichts wirklich).
<img src="docs/simulieren.png" alt="Ausgabe der Simulation">

10. Auf **„Deploy“** klicken. Die Karte legt jetzt automatisch eine
    Home-Assistant-Automation mit diesem Ablauf an.
11. Mit **„▶ Test“** einmal probeweise wirklich auslösen.

Fertig – der Ablauf läuft ab sofort automatisch, sobald die echte Bewegung
erkannt wird.

---

## 4. Alle Bausteine im Detail

### 4.1 Auslöser (Wenn) – startet einen Ablauf

<img src="docs/bausteine-ausloeser.png" alt="Alle Auslöser">

| Baustein | Was er tut | Wichtige Felder |
|---|---|---|
| 🚶 **Bewegung** | Startet, wenn ein Bewegungs-/Präsenzmelder erkennt/nicht mehr erkennt | Sensor, „erkannt“/„beendet“, Mindestdauer |
| 🔀 **Zustand ändert sich** | Startet bei einer beliebigen Zustandsänderung einer Entität | Entität, optional Von/Nach-Zustand, Mindestdauer |
| 📈 **Wert-Schwelle** | Startet, wenn ein Zahlenwert eine Schwelle über-/unterschreitet | Sensor, Über/Unter |
| ⏰ **Uhrzeit** | Startet täglich zu einer festen Uhrzeit | Uhrzeit |
| 📅 **Uhrzeit + Wochentag** | Wie „Uhrzeit“, aber nur an gewählten Wochentagen | Uhrzeit, Wochentage |
| 🌅 **Sonne** | Startet bei Sonnenauf-/-untergang (+ Versatz in Minuten) | Ereignis, Versatz |
| 🔘 **Taste/Fernbedienung** | Startet bei einem Tastendruck-Ereignis (z. B. Zigbee-Fernbedienung) | Event-Entität, Ereignistyp |
| 📍 **Zone betreten/verlassen** | Startet, wenn eine Person eine Zone betritt/verlässt (Standort) | Person, Zone, Ereignis |
| 📆 **Kalender-Ereignis** | Startet, wenn ein Kalendertermin beginnt/endet (optional nur bei bestimmtem Titel) | Kalender, Ereignis, Versatz, Titel-Filter |
| 🚀 **Home Assistant startet** | Startet einmalig beim Start von Home Assistant | – |
| 🧱 **Teilablauf (Start)** | Macht die angehängten Aktionen zu einem wiederverwendbaren Skript „Teilablauf: <Name>“, das jeder Flow per *Skript ausführen* aufrufen kann | Name |
| 🔛 **Alexa-Schalter (An/Aus)** | Hat **zwei Ausgänge**: „Ein“ (oben) für die Einschalt-Aktionen, „Aus“ (unten) für die Ausschalt-Aktionen. Siehe Kasten unten. | Name für Alexa (z. B. „Leselampe“) |

> Ein Flow kann auch **mehrere** Auslöser-Bausteine gleichzeitig enthalten –
> jeder davon kann (unabhängig) denselben oder einen eigenen Ablauf
> auslösen.

> 🔛 **Alexa-Schalter (An/Aus):** Verbinde den Ausgang **„Ein“** mit den Aktionen fürs Einschalten und **„Aus“** mit denen fürs Ausschalten (wer nur eine Richtung braucht, lässt den anderen frei). Beim Klick auf „Deploy“ legt FlowCraft **automatisch** einen echten `input_boolean`-Helfer mit dem eingegebenen Namen an, gibt **nur diesen Helfer** für Alexa frei (Alexa behandelt ihn als normalen Schalter, daher funktioniert „Alexa, schalte **Leselampe an/aus**“ nativ, ohne „aktiviere“) und baut im Hintergrund zwei Skripte sowie eine kleine Hilfs-Automation, die beim Umschalten des Helfers das passende Skript ausführt. Löschst du den Baustein (oder den ganzen Flow), werden Helfer, Skripte, Hilfs-Automation und Alexa-Freigabe automatisch wieder entfernt – es bleiben keine verwaisten Einträge zurück. Taucht ein neuer Schalter nach ein paar Minuten ausnahmsweise nicht bei Alexa auf, hilft einmalig „**Alexa, entdecke Geräte neu**“.

**Alexa-Schalter** mit seinen zwei Ausgängen:

<img src="docs/alexa-schalter.png" alt="Alexa-Schalter">

### 4.2 Bedingungen (Falls) – lässt den Ablauf nur unter bestimmten Umständen weiterlaufen

<img src="docs/bausteine-bedingungen.png" alt="Alle Bedingungen">

| Baustein | Was er prüft |
|---|---|
| 🌙 **Ist es dunkel?** | Helligkeitssensor unter Schwellenwert (mit Sonnenhöhe als Ausweich-Logik, falls Sensor mal ausfällt) |
| ❓ **Zustand ist** | Entität hat einen bestimmten Zustand (mehrere Werte mit Komma möglich); optional „seit mindestens N Minuten“ |
| 🔢 **Wert-Vergleich** | Zahlenwert/Attribut liegt über/unter einer Schwelle |
| ☀️ **Sonnenstand** | Aktuelle Zeit liegt vor/nach Sonnenauf-/-untergang (± Versatz) |
| 🕒 **Zeitfenster** | Aktuelle Uhrzeit liegt zwischen zwei Uhrzeiten |
| 📅 **Wochentag** | Heute ist einer der gewählten Wochentage |
| 📍 **Zone ist** | Eine Person befindet sich aktuell in einer bestimmten Zone |
| 🔗 **UND/ODER** | Verknüpft bis zu 4 Entität/Zustand-Paare wahlweise mit UND oder ODER |
| 🧩 **Vorlage (Template)** | Für Fortgeschrittene: eigene Jinja-Vorlage, die wahr/falsch ergeben muss |

Jede Bedingung hat **zwei Ausgänge**: oben = „trifft zu“, unten = „trifft
nicht zu“. Wird nur der obere Ausgang verbunden, passiert im Falle „Nein“
einfach nichts.

### 4.3 Aktionen (Dann) – was tatsächlich passiert

<img src="docs/bausteine-aktionen.png" alt="Alle Aktionen">

| Baustein | Was er tut |
|---|---|
| 💡 **Gerät schalten** | Schaltet Licht/Schalter/etc. ein/aus/um (bei Licht optional Helligkeit in %) |
| 💡 **Mehrere Geräte schalten** | Schaltet mehrere Geräte gleichzeitig mit derselben Aktion; der Node wächst mit der Anzahl der Geräte; je Gerät eigene Aktion möglich (an/aus/um, Helligkeit), jedes mit Ist-Zustand |
| ⏳ **Verzögerung** | Wartet die angegebene Zeit, bevor es weitergeht |
| 🔔 **Benachrichtigung** | Ruft einen beliebigen Benachrichtigungsdienst auf (Standard: HA-eigene „persistent_notification“) |
| 🎚️ **Wert setzen** | Setzt einen Helferwert (input_number, input_text, input_select, input_boolean, number) |
| 🎬 **Szene aktivieren** | Aktiviert eine bereits in HA angelegte Szene |
| 📜 **Skript ausführen** | Startet ein bereits vorhandenes HA-Skript; wahlweise mit Warten bis es fertig ist (z. B. bei Teilabläufen) |
| 🪟 **Rollladen/Cover** | Öffnen/Schließen/Stopp/Position setzen für Rollläden, Markisen etc. |
| 📱 **Push-Benachrichtigung** | Schickt eine Push-Nachricht an ein Smartphone mit Home-Assistant-App |
| 🔁 **Wiederholen** | Wiederholt alle danach angeschlossenen Aktionen X-mal |

**Mehrere Geräte schalten:** je Gerät eine eigene Aktion und ein eigener Ausgang.

<img src="docs/mehrere-geraete.png" alt="Mehrere Geräte schalten">

---

## 5. Mehrere Flows, aktivieren/deaktivieren, löschen

- Jeder Flow entspricht später **einer** HA-Automation (beim Alexa-Schalter: zwei
  Skripte plus Helfer). Du kannst beliebig viele Flows anlegen und im
  Dropdown oben zwischen ihnen wechseln.
- Die Checkbox **„aktiv“** entspricht dem Ein/Aus-Schalter der Automation in
  Home Assistant – ein inaktiver Flow wird zwar deployt, aber nicht
  ausgeführt.
- **„Flow löschen“** entfernt sowohl den Flow in der Karte als auch die
  dazugehörige Automation bzw. beim Alexa-Schalter Helfer, Skripte und Hilfs-Automation in Home Assistant (falls
  bereits deployt).
- Änderungen an einem Flow werden automatisch zwischengespeichert, sobald du
  etwas änderst – erst **„Deploy“** überträgt sie aber tatsächlich als
  Automation/Skript nach Home Assistant.

---

## 6. Der „Integrationen“-Filter

<img src="docs/integrationen.png" alt="Integrationen-Filter" width="400">

Über **„⚙ Integrationen“** legst du fest, aus welchen HA-Integrationen
Entitäten in den Auswahlfeldern (z. B. „Bewegungsmelder“, „Gerät schalten“)
angeboten werden. Das ist reine Komfortfunktion, damit die Listen nicht mit
hunderten Entitäten überladen sind. Standardmäßig sind gängige Integrationen
vorausgewählt (Matter, Homematic(IP) Local); du kannst hier weitere ein-
oder ausblenden oder gezielt suchen. Diese Auswahl schaltet **nichts
technisch ab** – sie blendet nur Einträge in den Dropdown-Listen aus/ein.

---

## 7. Tastenkürzel

| Kürzel | Wirkung |
|---|---|
| Strg/Cmd + Z | Rückgängig |
| Strg + Mausrad | Vergrößern/verkleinern |
| Strg/Cmd + C | Ausgewählte Bausteine kopieren |
| Strg/Cmd + V | Einfügen |
| Entf / Rücktaste | Ausgewählte Bausteine löschen (bei Fokus auf der Zeichenfläche) |

---

## 8. Was muss in Home Assistant zusätzlich installiert/eingerichtet sein?

Die Karte selbst benötigt außer der Installation (siehe [README.md](README.md))
**nichts zusätzlich** (zum Deployen und für „Letzter Lauf“ brauchst du ein Administrator-Konto) – sie nutzt nur Bordmittel von Home Assistant
(Automationen, Skripte, die Entity-Registry). Für **einzelne Bausteine**
brauchst du aber die passende Integration/Hardware, sonst gibt es dafür
einfach keine auswählbaren Entitäten:

| Baustein(e) | Voraussetzung in Home Assistant |
|---|---|
| Bewegung, Zustand ändert sich, Wert-Schwelle, Wert-Vergleich, Ist es dunkel? | Ein Sensor/binary_sensor der jeweiligen `device_class` (motion/occupancy/presence bzw. illuminance) – kommt üblicherweise über Zigbee (ZHA/Zigbee2MQTT/deCONZ), Z-Wave, WLAN-Geräte, Shelly, o. ä. |
| Gerät schalten | Ein schaltbares Gerät (`light`, `switch`, `fan`, `climate` …) über eine beliebige Integration |
| Rollladen/Cover | Ein `cover`-Gerät (Rollladen-/Markisenaktor) über die jeweilige Integration |
| Zone betreten/verlassen, Zone ist | Mindestens eine **Person** (`person.*`) mit aktivierter Standortverfolgung (Home-Assistant-App auf dem Handy oder ein Geräte-Tracker) sowie mindestens eine **Zone** (`zone.*`, „Zuhause“ ist immer vorhanden) |
| Kalender-Ereignis | Eine Kalender-Integration (z. B. „Google Kalender“, CalDAV, lokaler Kalender) muss eingebunden sein, damit `calendar.*`-Entitäten existieren |
| Szene aktivieren | Mindestens eine in HA angelegte Szene (`scene.*`) |
| Skript ausführen | Mindestens ein bereits vorhandenes Skript (`script.*`) |
| Push-Benachrichtigung | Die Home-Assistant-Companion-App auf mindestens einem Smartphone, verbunden mit deiner HA-Instanz (liefert die `notify.mobile_app_…`-Dienste) |
| Wert setzen | Ein passender Helfer (`input_number`, `input_text`, `input_select`, `input_boolean`) oder eine `number`-Entität – Helfer legst du unter „Einstellungen → Geräte & Dienste → Helfer“ an |
| **Alexa-Schalter (An/Aus)** | Home Assistant muss mit Alexa verbunden sein, am einfachsten über **Home Assistant Cloud (Nabu Casa)**. Den Schalter-Helfer legt FlowCraft selbst an und gibt ihn bei jedem Deploy automatisch für Alexa frei; er taucht danach normalerweise von selbst bei Alexa auf. Alternativ die manuelle **Alexa Smart Home Skill** (ohne Nabu Casa, technisch aufwendiger). |

**Kurz gesagt:** Fehlt die passende Integration/Hardware für einen
Baustein, wird er in der Palette gar nicht erst angezeigt.

---

## 9. Fehlerbehebung

| Meldung/Situation | Bedeutung | Lösung |
|---|---|---|
| „Kein Auslöser ist mit einer Aktion verbunden“ | Es führt keine durchgehende Verbindung von einem Auslöser zu einer Aktion | Bausteine per Linie verbinden |
| „Schleife im Flow bei …“ | Verbindungen bilden einen Kreis (A → B → A) | Verbindung entfernen, die den Kreis schließt |
| „… veraltete(r) Node(s) mit unbekanntem Typ entfernt“ | Ein früher genutzter Bausteintyp wurde inzwischen aus der Karte entfernt | Betroffenen Teil des Flows neu aufbauen |
| „Deploy fehlgeschlagen: …“ | Home Assistant hat die Automation/das Skript abgelehnt (meist ungültige Entität) | Fehlermeldung lesen, betroffenes Feld prüfen |
| „Fuer diesen Flow ist noch kein Lauf gespeichert“ | Der Flow wurde noch nicht ausgelöst oder Home Assistant hat den Lauf nicht mehr | Flow einmal auslösen und erneut klicken |
| „Bitte zuerst Deploy klicken …“ (bei „Test“) | Der Flow wurde noch nicht deployt | Erst „Deploy“, dann „Test“ |

---

## Installation

Das machst du nur einmal: erst die Karte installieren, dann ein Dashboard dafür anlegen. Du brauchst ein Administrator-Konto in Home Assistant.

### Schritt 1: Installieren (Home Assistant 2026.11 oder neuer)

1. Öffne **Einstellungen → Marketplace**. Beim ersten Mal den Hinweis lesen und zustimmen.
2. Klicke oben rechts auf **„Über Link hinzufügen“**.
3. Gib `https://github.com/robine2006/ha-flowcraft` ein und klicke auf **„Hinzufügen“**. Home Assistant verlangt dafür zuerst die Verbindung mit einem GitHub-Konto (ein kostenloses reicht). Falls nach dem Typ gefragt wird: **Dashboard**.
4. Öffne **FlowCraft** und klicke auf **„Installieren“**.
5. Lade den Browser neu (Strg+F5).

Die Dashboard-Ressource trägt der Marketplace selbst ein. Bei Home Assistant 2026.10 oder älter nimmst du stattdessen [HACS](https://hacs.xyz): dieselbe Adresse als benutzerdefiniertes Repository vom Typ „Dashboard“ hinzufügen.

### Alternative: von Hand installieren

1. Kopiere `flowcraft.js` in den Ordner `config/www/`.
2. Unter **Einstellungen → Dashboards → ⋮ → Ressourcen** `/local/flowcraft.js` als **JavaScript-Modul** eintragen (fehlt „Ressourcen“, im Benutzerprofil den *Erweiterten Modus* einschalten).
3. Browser neu laden.

### Schritt 2: Dashboard anlegen

Mit der Installation ist nur die Karte da. In der Seitenleiste erscheint sie erst, wenn sie auf einem Dashboard liegt.

1. Öffne **Einstellungen → Dashboards** und klicke auf **„Dashboard hinzufügen“ → „Neues Dashboard von Grund auf“**.
2. Nenne es `FlowCraft`, schalte **„In der Seitenleiste anzeigen“** und **„Nur für Administratoren“** ein und lege es an.
3. Öffne **FlowCraft** in der Seitenleiste und klicke oben rechts auf den Stift (**Dashboard bearbeiten**).
4. Öffne **⋮ → Raw-Konfigurationseditor**, ersetze den gesamten Inhalt durch Folgendes und klicke auf **„Speichern“**:

```yaml
views:
  - title: FlowCraft
    type: panel
    cards:
      - type: custom:flowcraft-editor
```

5. Schließe den Editor. FlowCraft füllt jetzt die ganze Seite.

Du kannst die Karte auch auf ein vorhandenes Dashboard legen: eine Karte vom Typ `custom:flowcraft-editor` hinzufügen. Mehr ist nicht einzustellen.

## Deinstallieren

Die Karte oder das Dashboard zu entfernen löscht die von FlowCraft angelegten Automationen **nicht**. Sie bleiben in Home Assistant und laufen weiter. Wenn alles weg soll, halte diese Reihenfolge ein:

1. Im Editor jeden Flow auswählen und **löschen**. Damit verschwinden auch seine Automation, Skripte und die Helfer der Alexa-Schalter.
2. Das Dashboard unter **Einstellungen → Dashboards** löschen.
3. FlowCraft unter **Einstellungen → Marketplace** deinstallieren (bei Installation von Hand: Ressource und `config/www/flowcraft.js` entfernen).
4. Unter **Einstellungen → Automationen & Szenen** nach Resten sehen. Automationen von FlowCraft haben eine interne ID, die mit `flowcraft_` beginnt.

Flows, die du nicht gelöscht hast, bleiben in Home Assistant gespeichert und sind nach einer Neuinstallation wieder da.

## Sprache und gemeinsame Flows

Die Oberfläche richtet sich nach der Sprache in Home Assistant: Deutsch, sonst Englisch.
Alle Administratoren sehen dieselben Flows. Vorhandene Flows jedes Admins werden beim
ersten Öffnen einmal übernommen. Ältere HA-Versionen ohne diesen Speicher behalten die
Flows je Benutzer.

## Kontakt

Fragen und Fehlermeldungen bitte als [GitHub-Issue](https://github.com/robine2006/ha-flowcraft/issues).

---

*Diese Anleitung bezieht sich auf FlowCraft Version 0.9.73. Bei neuen
Versionen mit neuen Bausteinen oder Funktionen wird sie entsprechend
aktualisiert. Änderungen siehe [CHANGELOG.md](CHANGELOG.md).*
