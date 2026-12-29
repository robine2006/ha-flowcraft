# Changelog

## 0.9.73 (2026-12-29 08:00 UTC)

- Guides: installation via the Home Assistant Marketplace, creating the dashboard and uninstalling, step by step. No change in behaviour.
- Guides marked as early version (2026-12-29 08:06 UTC).

## 0.9.72 (2026-12-29 07:22 UTC)

- Test window shows only the light value for *Is it dark?*; new screenshots for test window and running test.
- Documentation (2026-12-29 07:58 UTC): installation via the Home Assistant Marketplace and creating the dashboard, step by step.

## 0.9.71 (2026-12-29 07:13 UTC)

- **Parallel branches**: several wires from the same output now run at the same time (before: one after the other). Deploy existing flows again to apply this.

## 0.9.70 (2026-12-29 07:08 UTC)

- Running tests can be **cancelled**, waiting times can be **skipped** (*Continue*). Flows with a delay are therefore always tested with a temporary automation from the current canvas.

## 0.9.69 (2026-12-29 07:02 UTC)

- A running test is clearly visible: pulsing banner with elapsed time, blinking *Test* button, short result message at the end.

## 0.9.68 (2026-12-29 07:00 UTC)

- **Test settings**: ▶ Test opens a small window where each condition can be treated as *met* or *not met*, and with several triggers you choose the one to test. The deployed automation stays unchanged; a temporary test automation is created and deleted afterwards.
- Clicking the empty canvas removes the markings of the last run.

## 0.9.66 (2026-12-29 06:55 UTC)

- **Live test run**: after *▶ Test* the running node blinks, finished nodes turn green, delays show the remaining time and the status line reports when the test has finished.

## 0.9.65 (2026-12-29 06:10 UTC)

- **English user interface**: follows the Home Assistant language (German, otherwise English).
- **Shared flows**: all administrators see the same flows. Existing flows of each admin are taken over once; simultaneous edits of different flows are merged.
- Automated tests (`node --test tests/flowcraft.test.js`).

## 0.9.64 (2026-12-29 05:40 UTC)

- New **Info text** node: note or resizable frame around nodes, 16 background colours and a transparency checkbox. Moving a frame moves the nodes inside; *tidy up* keeps them framed.
- Documentation: all screenshots renewed for the current layout, info text section added.

## 0.9.63 (2026-12-28 12:38 UTC)

- FlowCraft logo at the start of the toolbar (follows light and dark theme).

## 0.9.62 (2026-12-16 08:10 UTC)

- German umlauts in all user interface texts (no behaviour change).

## 0.9.61 (2026-12-16 07:50 UTC)
- **Last real run**: shows on the canvas which path the flow took and where it stopped.
- **Zoom**, **fit to screen** and **tidy up** buttons (Ctrl + mouse wheel zooms too).
- *Simulate* with a selected node only plays the strand it belongs to.
- Documentation: screenshots, new sections, current HACS steps.
- 2026-12-16 08:00 UTC, documentation only: screenshots for all node types and the main dialogs.

## 0.9.60 (2026-12-16 07:00 UTC)
- The palette only shows nodes that work in this Home Assistant (matching entities, push service, Home Assistant Cloud with Alexa); unavailable ones are hidden instead of greyed out.
- Settings the selected device cannot do are hidden (brightness, cover actions).

## 0.9.59 (2026-12-16 06:50 UTC)
- *Button / remote*: the event list now shows the events the selected entity really sends (e.g. Homematic `press_short`); an unsuitable event is flagged and blocks deploy.
- Wires are routed around nodes instead of running underneath them.
- Selecting a node animates its wires: blue leading in, amber leading out.

## 0.9.58 (2026-12-16 06:45 UTC)
- Neutral example name for the *Alexa switch* (field label and German guide).

## 0.9.57
- *Switch several devices*: every device now has its own output for follow-up actions that apply only to that device. The bottom output ("danach") continues for everything shared. Existing flows are unchanged.
- *Switch several devices* also shows the live state and time since the last change for each device; button/event entities show "Last: time · event type".
- *Alexa switch*: the command is now always sent to all devices regardless of their previous state, and "Toggle" inside the On/Off branches is mapped to On (branch On) or Off (branch Off).
- Deploy button is red and blinks while a deploy is required (new or changed flow), green when everything is up to date.

## 0.9.46
- *Switch several devices*: each device can now have its own action (as default / on / off / toggle, own brightness for lights). Each node line shows device, action and live state. Existing flows are unchanged.

## 0.9.45
- **Flow status** in the toolbar: deployed / unsaved changes / last triggered / missing entities.
- **Export / Import** of a flow as a JSON file.
- *State is* condition: optional "for at least N minutes".
- New action **Switch several devices**: one action for many devices; the node grows with the number of devices and shows each device with its live state.
- Reusable **sub-flows**: new *Sub-flow (start)* trigger creates a script that any flow can call via *Run script* (optionally waiting until it has finished).
- Warning marker on nodes whose entity no longer exists.
- New trigger **Home Assistant start**.
- Scripts created for Alexa switches and sub-flows are automatically un-exposed from Alexa after deploy.
- Alexa switch script/automation IDs now include the flow ID, so two flows using the same node number can no longer overwrite each other; old IDs are cleaned up on the next deploy.

## 0.9.44
- New **Alexa switch (On/Off)** trigger: two outputs ("On"/"Off"); on deploy FlowCraft creates an `input_boolean` helper, two scripts and a small helper automation and exposes only the helper to Alexa, so native "turn <name> on/off" works. Everything is cleaned up again when the node or flow is deleted. It replaces the former "Alexa voice command" node (script/scene based, "activate" only), which has been removed.
- Entity/device/area registries are reloaded automatically when something changes in Home Assistant (new devices show up in the pickers without a page reload).
- Consistent line spacing inside nodes; "On/Off" and "Yes/No" output labels are now right-aligned next to their ports.
- Source comments removed from the published file.

## 0.9.39
- Consistent naming throughout: the tool is called "FlowCraft" everywhere — file name, class (`FlowCraftEditor`), custom element tag (`flowcraft-editor`), global compiler export (`window.FlowCraftCompiler`), storage keys (`flowcraft_flows`/`flowcraft_platforms`), version helper (`input_text.flowcraft_version`), and the automation/script names FlowCraft generates.
- No functional changes to the compiler.

## 0.9.38
- Initial public release, extracted from a personal Home Assistant setup and generalized: sample flow uses placeholder entities (`binary_sensor.beispiel_bewegungsmelder`, `sensor.beispiel_helligkeitssensor`, `switch.beispiel_licht`) instead of real device IDs, disabled by default.
- Reduced in-code documentation to keep the file under the ~128 KB size some Home Assistant setups enforce for inline dashboard resources.

## Earlier versions
Developed privately prior to the first public release; not published here.
