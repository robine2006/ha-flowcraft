<!-- Version: 0.9.73 (2026-12-29 08:06 UTC) - Early version note -->
# FlowCraft

*[Deutsche Anleitung lesen](README.de.md)*

> **Early version:** FlowCraft is new and not yet proven in every situation. Check each flow after deploying before you rely on it. Please report bugs as a [GitHub issue](https://github.com/robine2006/ha-flowcraft/issues).

![FlowCraft editor](docs/editor.png)

A visual, Node-RED-style flow editor for Home Assistant, built as a single Lovelace custom card. Design your automation logic on a canvas — drag triggers, conditions and actions, wire them together — and FlowCraft compiles it into a native Home Assistant automation (or, for Alexa switches, native HA scripts plus a helper). No YAML required, and nothing runs through a separate add-on: the compiled result is a plain automation/script that lives entirely in your own Home Assistant configuration.

## Features

> The user interface follows your Home Assistant language: German, or English for every other language.
>
> Flows are shared between all administrators (stored in Home Assistant; older versions without this storage keep them per user).

- Drag-and-drop canvas: triggers (Wenn) → conditions (Falls) → actions (Dann)
- Compiles directly to native HA automations/scripts — no proxy service, no YAML editing
- Built-in simulator: step through your flow's logic against your current entity states, without touching any device. With a node selected, only the strand it belongs to is played
- Last real run: see on the canvas which path the flow actually took and where it stopped
- Zoom (buttons or Ctrl + mouse wheel), fit-to-screen and one-click tidy up
- One-click test run of an already-deployed flow
- Integration filter: choose which integrations' entities show up in the pickers, so large installations stay manageable
- Copy/paste, multi-select, undo (Ctrl+Z/C/V)
- Alexa switch: a dedicated trigger with an "On" and an "Off" output — say "Alexa, turn <name> on/off" natively, no "activate" needed
- Automatic detection of which node types are usable, based on what entities/integrations your installation actually has

## Installation

You do this once: first install the card, then create a dashboard for it. You need a Home Assistant administrator account.

### Step 1: Install (Home Assistant 2026.11 or newer)

1. Open **Settings → Marketplace**. The first time, read the notice and accept it.
2. Click **Add from link** (top right).
3. Enter `https://github.com/robine2006/ha-flowcraft` and click **Add**. Home Assistant asks you to connect a GitHub account first (a free account is enough). If it asks for the type, choose **Dashboard**.
4. Open **FlowCraft** and click **Install**.
5. Reload your browser (Ctrl+F5).

The Marketplace adds the dashboard resource for you. On Home Assistant 2026.10 or older, use [HACS](https://hacs.xyz) instead: add the same address as a custom repository of type **Dashboard**.

### Alternative: manual installation

1. Copy `flowcraft.js` into your `config/www/` folder.
2. Go to **Settings → Dashboards → ⋮ → Resources** and add `/local/flowcraft.js` as a **JavaScript Module** (if you do not see **Resources**, turn on *Advanced mode* in your user profile).
3. Reload your browser.

### Step 2: Create the dashboard

Installing adds only the card. It does not appear in the sidebar until you put it on a dashboard.

1. Open **Settings → Dashboards** and click **Add dashboard → New dashboard from scratch**.
2. Name it `FlowCraft`, switch on **Show in sidebar** and **Admin only**, and create it.
3. Open **FlowCraft** in the sidebar and click the pencil (**Edit dashboard**) at the top right.
4. Open **⋮ → Raw configuration editor**, replace the whole content with the following and click **Save**:

```yaml
views:
  - title: FlowCraft
    type: panel
    cards:
      - type: custom:flowcraft-editor
```

5. Close the editor. FlowCraft now fills the whole page.

To add it to an existing dashboard instead, add a card of type `custom:flowcraft-editor`. It needs no further configuration.

## Uninstalling

Removing the card or the dashboard does **not** delete the automations FlowCraft created. They stay in Home Assistant and keep running. To remove everything, follow this order:

1. In the editor, select each flow and **delete** it. This also removes its automation, scripts and Alexa switch helpers.
2. Delete the dashboard under **Settings → Dashboards**.
3. Uninstall FlowCraft under **Settings → Marketplace** (manual installation: remove the resource and `config/www/flowcraft.js`).
4. Check **Settings → Automations & scenes** for leftovers. FlowCraft automations have an internal ID starting with `flowcraft_`.

Saved flows that you did not delete remain stored in Home Assistant and reappear after reinstalling.

## Usage

<img src="docs/werkzeugleiste.png" alt="Toolbar">

<img src="docs/verbinden.png" alt="Connecting nodes">

<img src="docs/einstellungen.png" alt="Node settings">

1. Click **+ Neuer Flow** to create a flow, give it a name.
2. Add a trigger from the left palette (e.g. "Bewegung" for a motion sensor), then a condition and/or action, and connect them by dragging from the round output port to the next node's input port.
3. Click a node to edit its settings in the right-hand inspector panel.
4. Click **🔍 Simulieren** to dry-run the logic against your current entity states (nothing is actually sent to any device).
5. Click **Deploy** to compile and push the flow as a real Home Assistant automation (or script, for a voice-command trigger).

### Info text (notes and frames)

![Info text as frame and note](docs/info-text.png)

The **Info-Text** node (palette group "Notiz") is a pure note: no ports, it switches nothing and does not mark the flow as changed. Pick a title, multi-line text and a background colour; the checkbox "Hintergrund durchsichtig" makes the area of a frame below the text transparent; the header with title and text keeps the chosen colour. Drag its lower right corner to turn it into a frame around nodes; moving the frame by its header or border moves the nodes inside.

### Last real run

**🕘 Letzter Lauf** reads the most recent trace from Home Assistant and marks it on the canvas: green = executed, orange = it stopped here (for example a condition was not met), faded = not executed. Click again to return to the normal view. Nothing is switched. Requires an administrator account.

![Last real run](docs/last-run.png)

**Branches:** several wires from the same output run **at the same time**. To do things one after another, chain the nodes.

### Testing a deployed flow

**▶ Test** runs the flow once for real and shows it live (an orange banner with the elapsed time stays on the canvas while it runs): the current node blinks, finished nodes turn green, delays show the remaining time (administrator account required). Clicking the empty canvas removes the markings.

The banner has **✖ Cancel** (devices already switched stay as they are) and, during a delay, **⏭ Continue** to skip the waiting time. Flows with a delay are therefore always tested with a temporary automation from the current canvas (no deploy needed, weekday and title filters of the trigger are skipped).

**Test settings:** if the flow has conditions or several triggers, **▶ Test** opens a small window. Choose the trigger and set each condition to *check for real*, *treat as met* or *treat as not met* (its current result is shown). With such settings FlowCraft creates a temporary automation from the current canvas (no deploy needed) and deletes it afterwards. The deployed automation stays unchanged, the trigger's weekday and title filters are skipped, and devices are really switched.

![Test window: choose trigger and conditions](docs/test-dialog-en.png)

![Running test with remaining times, Continue and Cancel](docs/test-running-en.png)

### Triggers ("Wenn")

<img src="docs/bausteine-ausloeser.png" alt="All triggers">

| Node | What it does | Key fields |
|---|---|---|
| 🚶 Motion | Fires when a motion/occupancy/presence sensor turns on/off | sensor, on/off, minimum duration |
| 🔀 State changes | Fires on any state change of an entity | entity, optional from/to state, minimum duration |
| 📈 Numeric threshold | Fires when a numeric value crosses above/below a threshold | sensor, above/below |
| ⏰ Time | Fires daily at a fixed time | time |
| 📅 Time + weekday | Like Time, but only on selected weekdays | time, weekdays |
| 🌅 Sun | Fires at sunrise/sunset (± offset in minutes) | event, offset |
| 🔘 Button/remote | Fires on a button-press event entity (e.g. a Zigbee remote) | event entity, event type (lists what that entity really sends) |
| 📍 Zone enter/leave | Fires when a person enters/leaves a zone | person, zone, event |
| 📆 Calendar event | Fires when a calendar event starts/ends (optionally filtered by title) | calendar, event, offset, title filter |
| 🚀 Home Assistant start | Fires once when Home Assistant starts | – |
| 🧱 Sub-flow (start) | Turns the connected actions into a reusable script "Sub-flow: <name>" that any flow can call with *Run script* | name |
| 🔛 Alexa switch (On/Off) | Two outputs: **On** (top) holds the actions for switching on, **Off** (bottom) the actions for switching off. See the note below. | name for Alexa (e.g. "Morning light") |

A flow can contain several trigger nodes at once — each fires the flow (or its own branch) independently.

> 🔛 **Alexa switch (On/Off).** Connect the **On** output to the actions that should run when switched on, and the **Off** output to the ones for switching off (leave one empty if you only need one direction). On deploy FlowCraft automatically creates a real `input_boolean` helper with that name, exposes **only the helper** to Alexa (Alexa treats it as a normal switch, so "Alexa, turn Morning light on/off" works natively), and builds two scripts plus a small helper automation that runs the matching script when the helper toggles. Deleting the node or the flow removes the helper, scripts, automation and the Alexa exposure again. If a newly created switch does not show up in Alexa after a few minutes, say "Alexa, discover devices" once.

<img src="docs/alexa-schalter.png" alt="Alexa switch">

### Conditions ("Falls")

<img src="docs/bausteine-bedingungen.png" alt="All conditions">

| Node | What it checks |
|---|---|
| 🌙 Is it dark? | Illuminance sensor below a threshold (with sun elevation as a fallback if the sensor is unavailable) |
| ❓ State is | Entity has a given state (comma-separated list for multiple); optional "for at least N minutes" |
| 🔢 Numeric comparison | A numeric value/attribute is above/below a threshold |
| ☀️ Sun position | Current time is before/after sunrise/sunset (± offset) |
| 🕒 Time window | Current time is between two times |
| 📅 Weekday | Today is one of the selected weekdays |
| 📍 Zone is | A person is currently in a given zone |
| 🔗 AND/OR | Combines up to 4 entity/state pairs with AND or OR |
| 🧩 Template | Advanced: a custom Jinja template that must evaluate to true/false |

Every condition has two outputs: top = "yes", bottom = "no". Leave the bottom output unconnected and nothing happens on "no".

### Actions ("Dann")

<img src="docs/bausteine-aktionen.png" alt="All actions">

<img src="docs/mehrere-geraete.png" alt="Switch several devices">

| Node | What it does |
|---|---|
| 💡 Device on/off/toggle | Switches a light/switch/etc. on, off or toggles it (optional brightness % for lights) |
| 💡 Switch several devices | Switches several devices at once with the same action; the node grows with the number of devices; each device can have its own action (on/off/toggle, brightness) and shows its live state |
| ⏳ Delay | Waits the given time before continuing |
| 🔔 Notification | Calls any notification service (default: HA's built-in `persistent_notification`) |
| 🎚️ Set value | Sets a helper value (`input_number`, `input_text`, `input_select`, `input_boolean`, `number`) |
| 🎬 Activate scene | Activates an existing HA scene |
| 📜 Run script | Runs an existing HA script; optionally waits until it has finished (e.g. for sub-flows) |
| 🪟 Cover | Open/close/stop/set position for covers (blinds, awnings, etc.) |
| 📱 Push notification | Sends a push notification to a phone running the Home Assistant Companion App |
| 🔁 Repeat | Repeats everything downstream N times |

### Optional: filtering by integration

<img src="docs/integrationen.png" alt="Integration filter" width="400">

Click **⚙ Integrationen** to choose which of your installed integrations should populate the entity pickers. Useful on larger installations where you only want to build flows against certain devices. This is a display-only filter — it doesn't disable anything, it just narrows the dropdown lists.

### Keyboard shortcuts

| Shortcut | Effect |
|---|---|
| Ctrl/Cmd + Z | Undo |
| Ctrl + mouse wheel | Zoom |
| Ctrl/Cmd + C | Copy selected nodes |
| Ctrl/Cmd + V | Paste |
| Delete / Backspace | Delete selected nodes (canvas focused) |

### Prerequisites per node type

FlowCraft itself needs nothing beyond installation — it only uses Home Assistant's own building blocks (automations, scripts, the entity registry). Individual nodes, though, need the matching integration/hardware, otherwise their entity picker simply stays empty:

| Node(s) | Requirement in Home Assistant |
|---|---|
| Motion, State changes, Numeric threshold, Numeric comparison, Is it dark? | A sensor/binary_sensor with the matching `device_class` (motion/occupancy/presence or illuminance) — typically via Zigbee (ZHA/Zigbee2MQTT/deCONZ), Z-Wave, Wi-Fi devices, Shelly, etc. |
| Device on/off/toggle | A controllable entity (`light`, `switch`, `fan`, `climate`, …) via any integration |
| Cover | A `cover` entity via the relevant integration |
| Zone enter/leave, Zone is | At least one **person** (`person.*`) with location tracking enabled (the Home Assistant Companion App or a device tracker), and at least one **zone** (`zone.*` — "home" always exists) |
| Calendar event | A calendar integration (e.g. Google Calendar, CalDAV, local calendar) so `calendar.*` entities exist |
| Activate scene | At least one scene (`scene.*`) already created in HA |
| Run script | At least one existing script (`script.*`) |
| Push notification | The Home Assistant Companion App on at least one phone, connected to your instance (provides the `notify.mobile_app_…` services) |
| Set value | A matching helper (`input_number`, `input_text`, `input_select`, `input_boolean`) or a `number` entity — create helpers under Settings → Devices & Services → Helpers |
| Alexa switch | Home Assistant connected to Alexa, most easily via **Home Assistant Cloud (Nabu Casa)**. FlowCraft creates the helper and exposes it to Alexa automatically on every deploy. |

If the required integration/hardware is missing, the affected node is not shown in the palette at all. It appears by itself once a matching device is added. Settings the selected device does not support (brightness, cover actions) are hidden too.

### Troubleshooting

| Message/situation | Meaning | Fix |
|---|---|---|
| "Kein Auslöser ist mit einer Aktion verbunden" | No unbroken connection from a trigger to an action | Wire the nodes together |
| "Schleife im Flow bei …" | The wires form a cycle (A → B → A) | Remove the connection that closes the loop |
| "… veraltete(r) Node(s) mit unbekanntem Typ entfernt" | A node type used previously no longer exists in the card | Rebuild the affected part of the flow |
| "Deploy fehlgeschlagen: …" | Home Assistant rejected the automation/script (usually an invalid entity) | Read the error message, check the field it points to |
| "Bitte zuerst Deploy klicken …" (on Test) | The flow hasn't been deployed yet | Deploy first, then Test |

## How it works

FlowCraft stores your flows as JSON (via Home Assistant's own frontend user-data storage, with a `localStorage` fallback) and compiles them client-side into standard Home Assistant automation/script configuration, which it then pushes through the normal `config/automation/config/*` and `config/script/config/*` REST endpoints — the same ones the built-in automation editor uses. There is no backend component, no custom integration, and no YAML to hand-edit. Deployed automations/scripts are ordinary Home Assistant entities you can inspect, trace, and (if you ever want to) edit by hand like any other.

## Contributing

Issues and pull requests are welcome. This is a single-file project by design — please keep additions self-contained within `flowcraft.js` unless there's a strong reason to split it up.

## Contact

Questions and bug reports: please open a [GitHub issue](https://github.com/robine2006/ha-flowcraft/issues).

## License

MIT — see [LICENSE](LICENSE).
