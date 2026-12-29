// ============================================================
// FlowCraft - a Node-RED-style visual flow editor for Home Assistant
// https://github.com/robine2006/ha-flowcraft
// Version: 0.9.73 (2026-12-29 08:00 UTC) - Guides: installation via Marketplace and uninstalling (no code change)
// License: MIT (see LICENSE)
// Full changelog: see CHANGELOG.md
// ============================================================


const pad = (n) => String(n).padStart(2, '0');
const num = (v) => (v === '' || v == null || isNaN(Number(v)) ? undefined : Number(v));
const dom = (e) => String(e || '').split('.')[0];
function domainHasEntity(hass, domains, dc) {
  if (!domains || !domains.length) return true;
  const states = (hass && hass.states) || {};
  for (const id in states) {
    if (!domains.includes(dom(id))) continue;
    if (dc && dc.length) {
      const st = states[id];
      if (!st || !dc.includes((st.attributes || {}).device_class)) continue;
    }
    return true;
  }
  return false;
}
const hms = (min, sec = 0) => {
  const t = Math.round(min * 60 + sec);
  return `${pad(Math.floor(t / 3600))}:${pad(Math.floor((t % 3600) / 60))}:${pad(t % 60)}`;
};
const offs = (m) => {
  m = Number(m) || 0;
  return m ? (m < 0 ? '-' : '') + hms(Math.abs(m)) : undefined;
};
const hm = (s) => (s && /^\d{1,2}:\d{2}/.test(s) ? s.slice(0, 5).padStart(5, '0') + ':00' : undefined);
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== ''));
const DAYS = [['mon', 'Mo'], ['tue', 'Di'], ['wed', 'Mi'], ['thu', 'Do'], ['fri', 'Fr'], ['sat', 'Sa'], ['sun', 'So']];
const VERSION = '0.9.73';
const LOGO = `<svg class="logo" role="img" aria-label="FlowCraft" height="30" width="138" viewBox="-6 -10 699 152"><g transform="translate(0 6)"><rect width="120" height="120" rx="28" fill="#4CAF50"/><g fill="#1B1D22"><rect x="20" y="48" width="24" height="24" rx="6"/><rect x="48" y="48" width="24" height="24" rx="6"/><rect x="76" y="20" width="24" height="24" rx="6"/><rect x="76" y="76" width="24" height="24" rx="6"/></g><path d="M60 48V32H76M60 72V88H76" fill="none" stroke="#1B1D22" stroke-width="6" stroke-linejoin="round"/></g><g transform="translate(160 16)"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M12 100V36C12 23 22 17 34 21M0 52H30" stroke="currentColor" stroke-width="11"/><path d="M56 20V100" stroke="currentColor" stroke-width="11"/><circle cx="103" cy="75" r="25" stroke="currentColor" stroke-width="11"/><path d="M150 52L167 100L184 62L201 100L218 52" stroke="currentColor" stroke-width="11"/><path d="M283 57C278 52 272 50 265 50C251 50 240 61 240 75C240 89 251 100 265 100C272 100 278 98 283 93" stroke="#4CAF50" stroke-width="11"/><path d="M305 100V52M305 70C309 55 321 48 333 52" stroke="#4CAF50" stroke-width="11"/><circle cx="380" cy="75" r="25" stroke="#4CAF50" stroke-width="11"/><path d="M405 52V100" stroke="#4CAF50" stroke-width="11"/><path d="M439 100V36C439 23 449 17 461 21M427 52H457" stroke="#4CAF50" stroke-width="11"/><path d="M495 32V86C495 97 504 102 514 98M483 52H513" stroke="#4CAF50" stroke-width="11"/><g transform="translate(35 -18.5) scale(0.36)"><path d="M28 56C28 34 43 22 62 22C80 22 90 35 90 52C90 77 73 92 52 92C40 92 30 88 14 92C24 82 28 70 28 56Z" fill="#E8E8EC" stroke="#6b7280" stroke-width="3"/><path d="M90 52C90 77 73 92 52 92C52 70 64 46 90 46Z" fill="#FF7A3D"/><path d="M88 38L108 45L89 52Z" fill="#FFC233"/><circle cx="72" cy="40" r="6" fill="#1B1D22"/></g></g></g></svg>`;
const EV_LABELS = { initial_press: 'Erster Druck', short_release: 'Kurz gedrückt', long_press: 'Lang gedrückt (Anfang)', long_release: 'Lang gedrückt (Ende)', press_short: 'Kurz gedrückt', press_long: 'Lang gedrückt (Anfang)', press_cont: 'Lang gedrückt (wiederholt)', press_long_release: 'Lang gedrückt (Ende)' };
const DEFAULT_PLATFORMS = ['matter', 'homematicip_local'];
const PLATFORMS_KEY = 'flowcraft_platforms';
const VERSION_ENTITY = 'input_text.flowcraft_version';
const VERSION_SEEN_KEY = 'flowcraft_reload_seen';
const ACT_DOMAINS = ['switch', 'light', 'input_boolean', 'fan', 'climate', 'media_player', 'script', 'automation', 'humidifier', 'siren', 'valve'];
const HELPER_DOMAINS = ['input_number', 'input_text', 'input_select', 'input_boolean', 'input_datetime', 'input_button', 'timer', 'counter'];
const PLATFORM_STYLE = {
  matter: { color: '#6a1b9a', icon: '🟣' },
  homematicip_local: { color: '#1565c0', icon: '🔵' },
  zha: { color: '#2e7d32', icon: '🟢' },
  zwave_js: { color: '#d84315', icon: '🟠' },
  mqtt: { color: '#546e7a', icon: '⬜' },
  esphome: { color: '#00838f', icon: '🔶' },
  tasmota: { color: '#c62828', icon: '🔺' },
  shelly: { color: '#00695c', icon: '🔻' },
};
const IKEA_STYLE = { color: '#8a6d00', icon: '🟡' };
function hashHue(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  let hue = h % 360;
  if (hue > 40 && hue < 65) hue = (hue + 90) % 360;
  return hue;
}
const devOf = (c, e) => {
  const d = (c.dev && c.dev[e]) || {};
  return { op: d.op || c.op || 'turn_on', bri: num(d.brightness) !== undefined ? num(d.brightness) : num(c.brightness) };
};
const devAct = (c, e) => {
  const { op, bri } = devOf(c, e), a = { action: `${dom(e)}.${op}`, target: { entity_id: e } };
  if (dom(e) === 'light' && op === 'turn_on' && bri !== undefined) a.data = { brightness_pct: bri };
  return a;
};
const OP_LBL = { turn_on: 'AN', turn_off: 'AUS', toggle: 'UM' };
const T = {
  trig_motion: {
    cat: 'trigger', label: 'Bewegung', icon: '🚶', color: '#2e7d32',
    fields: [
      { k: 'entity', l: 'Bewegungsmelder', t: 'entity', d: ['binary_sensor'], dc: ['motion', 'occupancy', 'presence'], filterInt: true, r: 1 },
      { k: 'to', l: 'Auslösen bei', t: 'select', o: [['on', 'Bewegung erkannt'], ['off', 'Bewegung beendet']], v: 'on' },
      { k: 'for', l: 'Für mindestens (Sek.)', t: 'number' },
    ],
    sub: (c, L) => [L(c.entity), `${tr(c.to === 'off' ? 'beendet' : 'erkannt')}${num(c.for) ? `, ≥${c.for}s` : ''}`],
    trig: (c) => clean({ trigger: 'state', entity_id: c.entity, to: c.to || 'on', for: num(c.for) ? hms(0, num(c.for)) : undefined }),
  },
  trig_state: {
    cat: 'trigger', label: 'Zustand ändert sich', icon: '🔀', color: '#2e7d32',
    fields: [
      { k: 'entity', l: 'Entität', t: 'entity', filterInt: true, r: 1 },
      { k: 'from', l: 'Von (optional)', t: 'text' },
      { k: 'to', l: 'Nach (optional)', t: 'text' },
      { k: 'for', l: 'Für mindestens (Sek.)', t: 'number' },
    ],
    sub: (c, L) => {
      const parts = [];
      if (c.from) parts.push(tr('von {0}', c.from));
      if (c.to) parts.push(tr('nach {0}', c.to));
      if (num(c.for)) parts.push(`≥${c.for}s`);
      return [L(c.entity), parts.join(', ')];
    },
    trig: (c) => clean({ trigger: 'state', entity_id: c.entity, from: c.from, to: c.to, for: num(c.for) ? hms(0, num(c.for)) : undefined }),
  },
  trig_numeric: {
    cat: 'trigger', label: 'Wert-Schwelle', icon: '📈', color: '#2e7d32',
    fields: [
      { k: 'entity', l: 'Sensor', t: 'entity', d: ['sensor', 'input_number'], filterInt: true, r: 1 },
      { k: 'above', l: 'Über', t: 'number', unitFrom: 'entity' },
      { k: 'below', l: 'Unter', t: 'number', unitFrom: 'entity' },
    ],
    sub: (c, L) => {
      const parts = [];
      if (num(c.above) !== undefined) parts.push(`> ${c.above}`);
      if (num(c.below) !== undefined) parts.push(`< ${c.below}`);
      return [L(c.entity), parts.join(', ')];
    },
    trig: (c) => clean({ trigger: 'numeric_state', entity_id: c.entity, above: num(c.above), below: num(c.below) }),
  },
  trig_time: {
    cat: 'trigger', label: 'Uhrzeit', icon: '⏰', color: '#2e7d32',
    fields: [{ k: 'at', l: 'Uhrzeit', t: 'time', r: 1, v: '07:00' }],
    sub: (c) => c.at,
    trig: (c) => ({ trigger: 'time', at: hm(c.at) || '07:00:00' }),
  },
  trig_time_weekday: {
    cat: 'trigger', label: 'Uhrzeit + Wochentag', icon: '📅', color: '#2e7d32',
    wrapWeekday: true,
    fields: [
      { k: 'at', l: 'Uhrzeit', t: 'time', r: 1, v: '07:00' },
      { k: 'days', l: 'Wochentage', t: 'days', v: ['mon', 'tue', 'wed', 'thu', 'fri'] },
    ],
    sub: (c) => `${c.at || ''} (${(c.days || []).length ? c.days.join(',') : tr('alle')})`,
    trig: (c) => ({ trigger: 'time', at: hm(c.at) || '07:00:00' }),
  },
  trig_sun: {
    cat: 'trigger', label: 'Sonne', icon: '🌅', color: '#2e7d32',
    fields: [
      { k: 'event', l: 'Ereignis', t: 'select', o: [['sunrise', 'Sonnenaufgang'], ['sunset', 'Sonnenuntergang']], v: 'sunset' },
      { k: 'offset', l: 'Versatz in Min. (negativ = vorher)', t: 'number', v: '0' },
    ],
    sub: (c) => (tr(c.event === 'sunrise' ? 'Sonnenaufgang' : 'Sonnenuntergang')) + (num(c.offset) ? ` ${c.offset} min` : ''),
    trig: (c) => clean({ trigger: 'sun', event: c.event || 'sunset', offset: offs(c.offset) }),
  },
  trig_button: {
    cat: 'trigger', label: 'Taste / Fernbedienung', icon: '🔘', color: '#2e7d32',
    fields: [
      { k: 'entity', l: 'Taste (event-Entität)', t: 'entity', d: ['event'], filterInt: true, r: 1 },
      { k: 'event_type', l: 'Ereignis (leer = beliebig)', t: 'select', evFrom: 'entity', o: [['', 'Beliebig'], ['initial_press', 'Erster Druck'], ['short_release', 'Kurz gedrückt'], ['long_press', 'Lang gedrückt (Anfang)'], ['long_release', 'Lang gedrückt (Ende)']], v: '' },
    ],
    sub: (c, L) => {
      return [L(c.entity), c.event_type ? (EV_LABELS[c.event_type] || c.event_type) : ''];
    },
    trig: (c) => (c.event_type
      ? { trigger: 'event.received', target: { entity_id: c.entity }, options: { event_type: [c.event_type] } }
      : { trigger: 'event.received', target: { entity_id: c.entity } }),
  },
  trig_zone: {
    cat: 'trigger', label: 'Zone betreten/verlassen', icon: '📍', color: '#2e7d32',
    fields: [
      { k: 'entity', l: 'Person', t: 'entity', d: ['person'], r: 1 },
      { k: 'zone', l: 'Zone', t: 'entity', d: ['zone'], r: 1 },
      { k: 'event', l: 'Ereignis', t: 'select', o: [['enter', 'Betritt'], ['leave', 'Verlässt']], v: 'enter' },
    ],
    sub: (c, L) => [L(c.entity), `${tr(c.event === 'leave' ? 'verlässt' : 'betritt')} ${L(c.zone)}`],
    trig: (c) => ({ trigger: 'zone', entity_id: c.entity, zone: c.zone, event: c.event || 'enter' }),
  },
  trig_calendar: {
    cat: 'trigger', label: 'Kalender-Ereignis', icon: '📆', color: '#2e7d32',
    wrapCalendarTitle: true,
    fields: [
      { k: 'entity', l: 'Kalender', t: 'entity', d: ['calendar'], r: 1 },
      { k: 'event', l: 'Ereignis', t: 'select', o: [['start', 'Beginnt'], ['end', 'Endet']], v: 'start' },
      { k: 'offset', l: 'Versatz in Min. (negativ = vorher)', t: 'number', v: '0' },
      { k: 'title_filter', l: 'Nur bei Termin-Titel (optional, leer = alle)', t: 'text' },
    ],
    sub: (c, L) => [L(c.entity), `${tr(c.event === 'end' ? 'endet' : 'beginnt')}${c.title_filter ? ` ("${c.title_filter}")` : ''}`],
    trig: (c) => clean({ trigger: 'calendar', entity_id: c.entity, event: c.event || 'start', offset: offs(c.offset) }),
  },
  trig_ha_start: {
    cat: 'trigger', label: 'Home Assistant startet', icon: '🚀', color: '#2e7d32',
    fields: [],
    sub: () => 'beim Start von HA',
    trig: () => ({ trigger: 'homeassistant', event: 'start' }),
  },
  trig_script: {
    cat: 'trigger', label: 'Teilablauf (Start)', icon: '🧱', color: '#2e7d32', asSub: true,
    fields: [
      { k: 'name', l: 'Name des Teilablaufs', t: 'text', r: 1, hint: 'Wird als Skript "Teilablauf: <Name>" angelegt und ist danach in jedem Flow über "Skript ausführen" wählbar.' },
    ],
    sub: (c) => c.name || '',
  },
  trig_alexa_switch: {
    cat: 'trigger', label: 'Alexa-Schalter (An/Aus)', icon: '🔛', color: '#2e7d32',
    asSwitch: true, twoOut: true, outLabels: ['Ein', 'Aus'],
    fields: [
      { k: 'name', l: 'Name für Alexa (z.B. "Leselampe") - "Alexa, schalte <Name> an/aus" funktioniert direkt, ohne "aktiviere"', t: 'text', r: 1 },
    ],
    sub: (c) => c.name || '',
  },
  cond_dark: {
    cat: 'cond', label: 'Ist es dunkel?', icon: '🌙', color: '#1565c0',
    fields: [
      { k: 'entity', l: 'Helligkeitssensor (lx)', t: 'entity', d: ['sensor'], dc: ['illuminance'], filterInt: true, r: 1 },
      { k: 'below', l: 'Dunkel unter (lx)', t: 'number', v: '500' },
      { k: 'fallback', l: 'Ersatz: Sonnenhöhe unter (Grad, leer = aus)', t: 'number', v: '6' },
    ],
    sub: (c, L) => [L(c.entity), `< ${c.below || 500} lx`],
    cond: (c) => {
      const lux = { condition: 'numeric_state', entity_id: c.entity, below: num(c.below) ?? 500 };
      if (num(c.fallback) === undefined) return lux;
      return {
        condition: 'or',
        conditions: [
          lux,
          { condition: 'and', conditions: [
            { condition: 'state', entity_id: c.entity, state: ['unavailable', 'unknown'] },
            { condition: 'numeric_state', entity_id: 'sun.sun', attribute: 'elevation', below: num(c.fallback) },
          ] },
        ],
      };
    },
  },
  cond_state: {
    cat: 'cond', label: 'Zustand ist', icon: '❓', color: '#1565c0',
    fields: [
      { k: 'entity', l: 'Entität', t: 'entity', filterInt: true, r: 1 },
      { k: 'state', l: 'Zustand (mehrere mit Komma)', t: 'text', r: 1, v: 'on' },
      { k: 'for', l: 'Seit mindestens (Min., optional)', t: 'number' },
    ],
    sub: (c, L) => [L(c.entity), `= ${c.state || ''}${num(c.for) ? tr(', seit ≥{0} min', c.for) : ''}`],
    cond: (c) => clean({ condition: 'state', entity_id: c.entity, state: String(c.state || '').split(',').map((s) => s.trim()).filter(Boolean), for: num(c.for) ? hms(num(c.for)) : undefined }),
  },
  cond_numeric: {
    cat: 'cond', label: 'Wert-Vergleich', icon: '🔢', color: '#1565c0',
    fields: [
      { k: 'entity', l: 'Sensor', t: 'entity', d: ['sensor', 'input_number', 'sun'], filterInt: true, r: 1 },
      { k: 'attribute', l: 'Attribut (optional)', t: 'text' },
      { k: 'above', l: 'Über', t: 'number', unitFrom: 'entity' },
      { k: 'below', l: 'Unter', t: 'number', unitFrom: 'entity' },
    ],
    sub: (c, L) => {
      const parts = [];
      if (num(c.above) !== undefined) parts.push(`> ${c.above}`);
      if (num(c.below) !== undefined) parts.push(`< ${c.below}`);
      const base = c.attribute ? `${L(c.entity)}.${c.attribute}` : L(c.entity);
      return [base, parts.join(', ')];
    },
    cond: (c) => clean({ condition: 'numeric_state', entity_id: c.entity, attribute: c.attribute, above: num(c.above), below: num(c.below) }),
  },
  cond_sun: {
    cat: 'cond', label: 'Sonnenstand', icon: '☀️', color: '#1565c0',
    fields: [
      { k: 'after', l: 'Nach', t: 'select', o: [['', '-'], ['sunrise', 'Sonnenaufgang'], ['sunset', 'Sonnenuntergang']] },
      { k: 'after_offset', l: 'Versatz nach (Min.)', t: 'number' },
      { k: 'before', l: 'Vor', t: 'select', o: [['', '-'], ['sunrise', 'Sonnenaufgang'], ['sunset', 'Sonnenuntergang']] },
      { k: 'before_offset', l: 'Versatz vor (Min.)', t: 'number' },
    ],
    sub: (c) => [c.after && tr('nach {0}', c.after), c.before && tr('vor {0}', c.before)].filter(Boolean).join(', '),
    cond: (c) => clean({ condition: 'sun', after: c.after, after_offset: offs(c.after_offset), before: c.before, before_offset: offs(c.before_offset) }),
  },
  cond_time: {
    cat: 'cond', label: 'Zeitfenster', icon: '🕒', color: '#1565c0',
    fields: [
      { k: 'after', l: 'Ab', t: 'time', v: '18:00' },
      { k: 'before', l: 'Bis', t: 'time', v: '23:00' },
    ],
    sub: (c) => `${c.after || ''} - ${c.before || ''}`,
    cond: (c) => clean({ condition: 'time', after: hm(c.after), before: hm(c.before) }),
  },
  cond_weekday: {
    cat: 'cond', label: 'Wochentag', icon: '📅', color: '#1565c0',
    fields: [{ k: 'days', l: 'Tage', t: 'days', v: ['mon', 'tue', 'wed', 'thu', 'fri'] }],
    sub: (c) => (c.days || []).join(','),
    cond: (c) => ({ condition: 'time', weekday: c.days && c.days.length ? c.days : DAYS.map((d) => d[0]) }),
  },
  cond_zone: {
    cat: 'cond', label: 'Zone ist', icon: '📍', color: '#1565c0',
    fields: [
      { k: 'entity', l: 'Person', t: 'entity', d: ['person'], r: 1 },
      { k: 'zone', l: 'Zone', t: 'entity', d: ['zone'], r: 1 },
    ],
    sub: (c, L) => [L(c.entity), tr('in {0}', L(c.zone))],
    cond: (c) => ({ condition: 'zone', entity_id: c.entity, zone: c.zone }),
  },
  cond_multi: {
    cat: 'cond', label: 'UND / ODER', icon: '🔗', color: '#1565c0',
    fields: [
      { k: 'logic', l: 'Verknüpfung', t: 'select', o: [['and', 'UND (alle müssen zutreffen)'], ['or', 'ODER (mindestens eine muss zutreffen)']], v: 'and' },
      { k: 'entity1', l: 'Entität 1', t: 'entity', filterInt: true, r: 1 },
      { k: 'state1', l: 'Zustand 1', t: 'text', r: 1, v: 'on' },
      { k: 'entity2', l: 'Entität 2 (optional)', t: 'entity', filterInt: true },
      { k: 'state2', l: 'Zustand 2', t: 'text' },
      { k: 'entity3', l: 'Entität 3 (optional)', t: 'entity', filterInt: true },
      { k: 'state3', l: 'Zustand 3', t: 'text' },
      { k: 'entity4', l: 'Entität 4 (optional)', t: 'entity', filterInt: true },
      { k: 'state4', l: 'Zustand 4', t: 'text' },
    ],
    sub: (c, L) => [1, 2, 3, 4]
      .filter((i) => c[`entity${i}`])
      .map((i) => `${L(c[`entity${i}`])}=${c[`state${i}`] || ''}`)
      .join(c.logic === 'or' ? ' ODER ' : ' UND '),
    cond: (c) => {
      const conditions = [1, 2, 3, 4]
        .filter((i) => c[`entity${i}`])
        .map((i) => ({ condition: 'state', entity_id: c[`entity${i}`], state: c[`state${i}`] }));
      if (conditions.length <= 1) return conditions[0] || { condition: 'state', entity_id: c.entity1, state: c.state1 };
      return { condition: c.logic === 'or' ? 'or' : 'and', conditions };
    },
  },
  cond_template: {
    cat: 'cond', label: 'Vorlage (Template)', icon: '🧩', color: '#1565c0',
    fields: [
      { k: 'template', l: 'Jinja-Vorlage (ergibt true/false)', t: 'text', r: 1, v: '{{ true }}' },
    ],
    sub: (c) => c.template,
    cond: (c) => ({ condition: 'template', value_template: c.template }),
  },
  act_device: {
    cat: 'action', label: 'Gerät schalten', icon: '💡', color: '#e65100',
    fields: [
      { k: 'entity', l: 'Gerät', t: 'entity', d: ACT_DOMAINS, filterInt: true, r: 1 },
      { k: 'op', l: 'Aktion', t: 'select', o: [['turn_on', 'Einschalten'], ['turn_off', 'Ausschalten'], ['toggle', 'Umschalten']], v: 'turn_on' },
      { k: 'brightness', l: 'Helligkeit % (nur Licht, Einschalten)', t: 'number' },
    ],
    sub: (c, L) => [L(c.entity), `${OP_LBL[c.op || 'turn_on']}${(c.op || 'turn_on') === 'turn_on' && num(c.brightness) !== undefined ? ` (${c.brightness}%)` : ''}`],
    act: (c) => devAct(c, c.entity),
  },
  act_multi: {
    cat: 'action', label: 'Mehrere Geräte schalten', icon: '💡', color: '#e65100', multi: true,
    fields: [
      { k: 'entities', l: 'Geräte', t: 'entities', d: ACT_DOMAINS, filterInt: true, r: 1 },
      { k: 'op', l: 'Aktion', t: 'select', o: [['turn_on', 'Einschalten'], ['turn_off', 'Ausschalten'], ['toggle', 'Umschalten']], v: 'turn_on' },
      { k: 'brightness', l: 'Helligkeit % (nur Lichter, Einschalten)', t: 'number' },
    ],
    sub: (c, L) => {
      const e = c.entities || [];
      return [e.length ? L(e[0]) + (e.length > 1 ? ` +${e.length - 1}` : '') : '', OP_LBL[c.op || 'turn_on']];
    },
    act: (c) => (c.entities || []).map((e) => devAct(c, e)),
  },
  act_delay: {
    cat: 'action', label: 'Verzögerung', icon: '⏳', color: '#e65100',
    fields: [
      { k: 'min', l: 'Minuten', t: 'number', v: '5' },
      { k: 'sec', l: 'Sekunden', t: 'number', v: '0' },
    ],
    sub: (c) => `${c.min || 0} min ${c.sec || 0} s`,
    act: (c) => ({ delay: hms(num(c.min) || 0, num(c.sec) || 0) }),
  },
  act_notify: {
    cat: 'action', label: 'Benachrichtigung', icon: '🔔', color: '#e65100',
    fields: [
      { k: 'service', l: 'Dienst', t: 'text', v: 'persistent_notification.create', r: 1 },
      { k: 'title', l: 'Titel', t: 'text' },
      { k: 'message', l: 'Nachricht', t: 'text', r: 1 },
    ],
    sub: (c) => c.message,
    act: (c) => ({ action: c.service || 'persistent_notification.create', data: clean({ title: c.title, message: c.message }) }),
  },
  act_set_value: {
    cat: 'action', label: 'Wert setzen', icon: '🎚️', color: '#e65100',
    fields: [
      { k: 'entity', l: 'Helfer/Entität', t: 'entity', d: ['input_number', 'number', 'input_text', 'input_select', 'input_boolean'], filterInt: true, r: 1 },
      { k: 'value', l: 'Wert (Zahl, Text, Option oder on/off)', t: 'text', r: 1 },
    ],
    sub: (c, L) => [L(c.entity), `= ${c.value || ''}`],
    act: (c) => {
      const d = dom(c.entity);
      if (d === 'input_boolean') return { action: `input_boolean.${String(c.value || '').toLowerCase() === 'off' ? 'turn_off' : 'turn_on'}`, target: { entity_id: c.entity } };
      if (d === 'input_select') return { action: 'input_select.select_option', target: { entity_id: c.entity }, data: { option: c.value } };
      return { action: `${d}.set_value`, target: { entity_id: c.entity }, data: { value: c.value } };
    },
  },
  act_scene: {
    cat: 'action', label: 'Szene aktivieren', icon: '🎬', color: '#e65100',
    fields: [
      { k: 'entity', l: 'Szene', t: 'entity', d: ['scene'], r: 1 },
    ],
    sub: (c, L) => L(c.entity),
    act: (c) => ({ action: 'scene.turn_on', target: { entity_id: c.entity } }),
  },
  act_script: {
    cat: 'action', label: 'Skript ausführen', icon: '📜', color: '#e65100',
    fields: [
      { k: 'entity', l: 'Skript', t: 'entity', d: ['script'], r: 1 },
      { k: 'wait', l: 'Warten bis das Skript fertig ist?', t: 'select', o: [['no', 'Nein (parallel starten)'], ['yes', 'Ja (danach geht es weiter)']], v: 'no' },
    ],
    sub: (c, L) => [L(c.entity), c.wait === 'yes' ? tr('wartet bis fertig') : ''],
    act: (c) => (c.wait === 'yes' ? { action: c.entity } : { action: 'script.turn_on', target: { entity_id: c.entity } }),
  },
  act_cover: {
    cat: 'action', label: 'Rollladen/Cover', icon: '🪟', color: '#e65100',
    fields: [
      { k: 'entity', l: 'Cover', t: 'entity', d: ['cover'], filterInt: true, r: 1 },
      { k: 'op', l: 'Aktion', t: 'select', o: [['open_cover', 'Öffnen'], ['close_cover', 'Schließen'], ['stop_cover', 'Stopp'], ['set_cover_position', 'Position setzen']], v: 'open_cover' },
      { k: 'position', l: 'Position % (nur bei „Position setzen“)', t: 'number' },
    ],
    sub: (c, L) => [L(c.entity), `${tr({ open_cover: 'AUF', close_cover: 'ZU', stop_cover: 'STOPP', set_cover_position: 'POS' }[c.op || 'open_cover'])}${(c.op || 'open_cover') === 'set_cover_position' && num(c.position) !== undefined ? ` (${c.position}%)` : ''}`],
    act: (c) => {
      const a = { action: `cover.${c.op || 'open_cover'}`, target: { entity_id: c.entity } };
      if ((c.op || 'open_cover') === 'set_cover_position' && num(c.position) !== undefined) a.data = { position: num(c.position) };
      return a;
    },
  },
  act_notify_mobile: {
    cat: 'action', label: 'Push-Benachrichtigung', icon: '📱', color: '#e65100',
    fields: [
      { k: 'service', l: 'Gerät/Dienst', t: 'notify_service', r: 1 },
      { k: 'title', l: 'Titel', t: 'text' },
      { k: 'message', l: 'Nachricht', t: 'text', r: 1 },
    ],
    sub: (c) => c.message,
    act: (c) => ({ action: c.service ? `notify.${c.service}` : 'notify.notify', data: clean({ title: c.title, message: c.message }) }),
  },
  act_repeat: {
    cat: 'action', label: 'Wiederholen', icon: '🔁', color: '#e65100',
    wrapRepeat: true,
    fields: [
      { k: 'count', l: 'Wiederholungen', t: 'number', r: 1, v: '3' },
    ],
    sub: (c) => `${c.count || 3}x`,
  },
};
function validate(flow) {
  const errors = [], warnings = [];
  const inc = new Set(flow.wires.map((w) => w.to));
  const outc = new Set(flow.wires.map((w) => w.from));
  for (const n of flow.nodes) {
    const t = T[n.type];
    if (!t) { errors.push(tr('Unbekannter Node-Typ ') + n.type); continue; }
    if (t.cat === 'note') continue;
    for (const f of t.fields) if (f.r && !String((n.cfg || {})[f.k] ?? '').trim()) errors.push(tr('{0}: „{1}“ fehlt', t.label, f.l));
    if (t.cat === 'trigger' && !outc.has(n.id)) warnings.push(tr('{0} ist mit nichts verbunden', t.label));
    if (t.cat !== 'trigger' && !inc.has(n.id)) warnings.push(tr('{0} hat keinen Eingang und wird nie erreicht', t.label));
  }
  if (!flow.nodes.some((n) => T[n.type] && T[n.type].cat === 'trigger')) errors.push(tr('Der Flow braucht mindestens einen Auslöser'));
  return { errors, warnings };
}
function compileFlow(flow) {
  const nodes = {};
  flow.nodes.forEach((n) => (nodes[n.id] = n));
  const outs = (id, o) => flow.wires.filter((w) => w.from === id && (w.out || 0) === o).map((w) => nodes[w.to]).filter(Boolean);
  // mehrere Zweige am selben Ausgang laufen gleichzeitig
  const seq = (list, path) => {
    const branches = list.map((n) => step(n, path)).filter((b) => b.length);
    return branches.length > 1 ? [{ parallel: branches.map((b) => ({ sequence: b })) }] : branches[0] || [];
  };
  const step = (n, path) => {
    const t = T[n.type];
    if (path.includes(n.id)) throw new Error(tr('Schleife im Flow bei „{0}“', t.label));
    const p = path.concat(n.id), c = n.cfg || {};
    if (t.wrapRepeat) {
      return [{ repeat: { count: num(c.count) || 1, sequence: seq(outs(n.id, 0), p) } }];
    }
    if (t.cat === 'cond') {
      const cond = t.cond(c), yes = seq(outs(n.id, 0), p), no = seq(outs(n.id, 1), p);
      if (yes.length) return [no.length ? { if: [cond], then: yes, else: no } : { if: [cond], then: yes }];
      if (no.length) return [{ if: [{ condition: 'not', conditions: [cond] }], then: no }];
      return [];
    }
    if (t.multi) {
      const acts = [].concat(t.act(c));
      const main = seq(outs(n.id, 0), p);
      const per = (c.entities || []).map((e, i) => seq(outs(n.id, i + 1), p)).filter((b) => b.length);
      if (!per.length) return acts.concat(main);
      const par = per.map((b) => ({ sequence: b }));
      if (main.length) par.push({ sequence: main });
      return acts.concat([{ parallel: par }]);
    }
    return [].concat(t.act(c)).concat(seq(outs(n.id, 0), p));
  };
  const buildSteps = (tr) => {
    let steps = seq(outs(tr.id, 0), [tr.id]);
    const days = (tr.cfg || {}).days;
    if (T[tr.type].wrapWeekday && days && days.length && steps.length) {
      steps = [{ if: [{ condition: 'time', weekday: days }], then: steps }];
    }
    const titleFilter = ((tr.cfg || {}).title_filter || '').trim();
    if (T[tr.type].wrapCalendarTitle && titleFilter && steps.length) {
      const esc_j = titleFilter.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
      steps = [{ if: [{ condition: 'template', value_template: `{{ trigger.calendar_event.summary == '${esc_j}' }}` }], then: steps }];
    }
    return steps;
  };
  const allTriggerNodes = flow.nodes.filter((n) => T[n.type] && T[n.type].cat === 'trigger');
  const autoBranches = allTriggerNodes
    .filter((n) => !T[n.type].asSwitch && !T[n.type].asSub)
    .map((tr) => ({ tr, steps: buildSteps(tr) }))
    .filter((b) => b.steps.length);
  const switchBranches = allTriggerNodes
    .filter((n) => T[n.type].asSwitch)
    .map((tr) => ({ tr, onSteps: seq(outs(tr.id, 0), [tr.id]), offSteps: seq(outs(tr.id, 1), [tr.id]) }))
    .filter((b) => b.onSteps.length || b.offSteps.length);
  const subs = allTriggerNodes
    .filter((n) => T[n.type].asSub)
    .map((tr) => ({ tr, steps: seq(outs(tr.id, 0), [tr.id]) }))
    .filter((b) => b.steps.length)
    .map((b) => ({ nodeId: b.tr.id, id: 'flowcraft_sub_' + flow.id + '_' + b.tr.id, cfg: { alias: tr('Teilablauf: ') + ((b.tr.cfg || {}).name || b.tr.id), sequence: b.steps, mode: 'parallel' } }));
  if (!autoBranches.length && !switchBranches.length && !subs.length) throw new Error(tr('Kein Auslöser ist mit einer Aktion verbunden'));
  let automation = null;
  if (autoBranches.length) {
    const triggers = autoBranches.map((b) => ({ ...T[b.tr.type].trig(b.tr.cfg || {}), id: b.tr.id }));
    const actions = autoBranches.length === 1
      ? autoBranches[0].steps
      : [{ choose: autoBranches.map((b) => ({ conditions: [{ condition: 'trigger', id: b.tr.id }], sequence: b.steps })) }];
    const hasDelay = flow.nodes.some((n) => n.type === 'act_delay');
    automation = {
      id: 'flowcraft_' + flow.id,
      alias: 'FlowCraft: ' + (flow.name || flow.id),
      description: tr('Erzeugt von FlowCraft. Änderungen bitte in FlowCraft machen, sie werden beim nächsten Deploy überschrieben.'),
      triggers,
      conditions: [],
      actions,
      mode: hasDelay ? 'restart' : 'single',
    };
  }
  const switches = switchBranches.map((b0) => {
    let b = b0;
    const name = (b.tr.cfg || {}).name || tr('Alexa-Schalter');
    const fixOp = (x, op) => Array.isArray(x) ? x.map((y) => fixOp(y, op))
      : (x && typeof x === 'object') ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, (k === 'action' && typeof v === 'string' && /\.toggle$/.test(v)) ? v.replace(/toggle$/, op) : fixOp(v, op)]))
      : x;
    b = { ...b, onSteps: fixOp(b.onSteps, 'turn_on'), offSteps: fixOp(b.offSteps, 'turn_off') };
    return {
      nodeId: b.tr.id,
      name,
      onScript: { id: 'flowcraft_alexasw_on_' + flow.id + '_' + b.tr.id, cfg: { alias: name + tr(' - An'), sequence: b.onSteps, mode: 'restart' } },
      offScript: { id: 'flowcraft_alexasw_off_' + flow.id + '_' + b.tr.id, cfg: { alias: name + tr(' - Aus'), sequence: b.offSteps, mode: 'restart' } },
    };
  });
  return { automation, switches, subs };
}
function evalConditionLocal(cond, hass) {
  const st = (id) => (hass && hass.states ? hass.states[id] : undefined);
  switch (cond.condition) {
    case 'state': {
      const s = st(cond.entity_id);
      const val = s ? s.state : undefined;
      const wanted = Array.isArray(cond.state) ? cond.state : [cond.state];
      let ok = wanted.includes(val), extra = '';
      if (cond.for) {
        const [hh, mm, ss] = String(cond.for).split(':').map(Number);
        const need = hh * 3600 + mm * 60 + (ss || 0);
        const have = s && s.last_changed ? Math.round((Date.now() - Date.parse(s.last_changed)) / 1000) : 0;
        ok = ok && have >= need;
        extra = tr(', seit {0} min', Math.floor(have / 60));
      }
      return { ok, detail: tr('aktuell: {0}', val ?? tr('unbekannt')) + extra, approx: false };
    }
    case 'numeric_state': {
      const s = st(cond.entity_id);
      const raw = cond.attribute ? (s && s.attributes ? s.attributes[cond.attribute] : undefined) : (s ? s.state : undefined);
      const n = parseFloat(raw);
      let ok = !isNaN(n);
      if (ok && cond.above !== undefined) ok = n > cond.above;
      if (ok && cond.below !== undefined) ok = ok && n < cond.below;
      return { ok, detail: tr('aktuell: {0}', isNaN(n) ? (raw ?? tr('unbekannt')) : n), approx: false };
    }
    case 'zone': {
      const s = st(cond.entity_id);
      const zoneSlug = String(cond.zone || '').split('.')[1];
      const zoneSt = st(cond.zone);
      const zoneName = zoneSt && zoneSt.attributes && zoneSt.attributes.friendly_name;
      const ok = !!(s && (s.state === zoneSlug || (zoneName && s.state === zoneName)));
      return { ok, detail: tr('Person-Status: {0}', s ? s.state : tr('unbekannt')), approx: true };
    }
    case 'time': {
      const now = new Date();
      let ok = true;
      const detail = [];
      if (cond.weekday && cond.weekday.length) {
        const map = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
        const today = map[now.getDay()];
        ok = ok && cond.weekday.includes(today);
        detail.push(tr('Wochentag heute: {0}', today));
      }
      if (cond.after) {
        const [h, m] = cond.after.split(':').map(Number);
        const d = new Date(now); d.setHours(h, m, 0, 0);
        ok = ok && now >= d;
        detail.push(tr('ab {0}', cond.after));
      }
      if (cond.before) {
        const [h, m] = cond.before.split(':').map(Number);
        const d = new Date(now); d.setHours(h, m, 0, 0);
        ok = ok && now <= d;
        detail.push(tr('bis {0}', cond.before));
      }
      return { ok, detail: detail.join(', ') || tr('Zeitfenster'), approx: false };
    }
    case 'sun': {
      const s = st('sun.sun');
      const elevation = s && s.attributes ? Number(s.attributes.elevation) : NaN;
      const afternoon = new Date().getHours() >= 12;
      let ok = true;
      if (cond.after === 'sunset') ok = ok && elevation < 0 && afternoon;
      if (cond.after === 'sunrise') ok = ok && elevation > -6 && !afternoon;
      if (cond.before === 'sunset') ok = ok && !(elevation < 0 && afternoon);
      if (cond.before === 'sunrise') ok = ok && !afternoon && elevation < 0;
      return { ok, detail: tr('Sonnenhöhe: {0}°', isNaN(elevation) ? '?' : elevation.toFixed(1)), approx: true };
    }
    case 'template': {
      return { ok: true, detail: tr('Vorlage nicht simulierbar (kein echter Auslöser-Kontext) - angenommen: Ja'), approx: true };
    }
    case 'and': {
      const parts = cond.conditions.map((c) => evalConditionLocal(c, hass));
      return { ok: parts.every((p) => p.ok), detail: parts.map((p) => p.detail).join(tr(' UND ')), approx: parts.some((p) => p.approx) };
    }
    case 'or': {
      const parts = cond.conditions.map((c) => evalConditionLocal(c, hass));
      return { ok: parts.some((p) => p.ok), detail: parts.map((p) => p.detail).join(tr(' ODER ')), approx: parts.some((p) => p.approx) };
    }
    case 'not': {
      const parts = cond.conditions.map((c) => evalConditionLocal(c, hass));
      return { ok: !parts.every((p) => p.ok), detail: tr('NICHT (') + parts.map((p) => p.detail).join(', ') + ')', approx: parts.some((p) => p.approx) };
    }
    default:
      return { ok: true, detail: tr('unbekannter Bedingungstyp - angenommen: Ja'), approx: true };
  }
}
if (typeof window !== 'undefined') window.FlowCraftCompiler = { setLanguage, compileFlow, validate, T, evalConditionLocal };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NW = 220;
const catGap = (n) => 16;
const multiOf = (n) => (T[n.type] && T[n.type].multi ? (Array.isArray(n.cfg && n.cfg.entities) ? n.cfg.entities : []) : null);
const nhBase = (n) => { const m = multiOf(n); return m ? 28 + catGap(n) * (2 + Math.max(1, m.length)) : 28 + catGap(n) * 2; };
const multiPortY = (n, o) => { const g = catGap(n), m = Math.max(1, (multiOf(n) || []).length); return 19 + g + g * (o === 0 ? m + 1 : o) - 4; };
const nhEntity = (n) => {
  const t = T[n.type];
  if (!t || !n.cfg) return undefined;
  if (t.cat !== 'action' && t.cat !== 'trigger' && t.cat !== 'cond') return undefined;
  if (n.cfg.entity) return n.cfg.entity;
  if (n.type === 'cond_multi' && n.cfg.entity1) return n.cfg.entity1;
  return undefined;
};
const nhShowsVal = (n) => !!nhEntity(n);
const nh = (n) => nhBase(n) + (nhShowsVal(n) ? catGap(n) : 0);
const wrapSub = (str, maxLen) => {
  str = String(str ?? '');
  if (str.length <= maxLen) return [str, ''];
  let breakAt = str.lastIndexOf(' ', maxLen);
  if (breakAt < maxLen * 0.4) breakAt = maxLen;
  let line1 = str.slice(0, breakAt).trim();
  let line2 = str.slice(breakAt).trim();
  if (line2.length > maxLen) line2 = line2.slice(0, maxLen - 1) + '…';
  return [line1, line2];
};
const trimLine = (str, maxLen) => {
  str = String(str ?? '');
  return str.length > maxLen ? str.slice(0, maxLen - 1) + '…' : str;
};
const subParts = (t, c, L, maxLen) => {
  const r = t.sub(c, L);
  if (Array.isArray(r)) return [trimLine(r[0] || '', maxLen), trimLine(r[1] || '', maxLen)];
  return wrapSub(String(r ?? ''), maxLen);
};
const subFlat = (t, c, L) => {
  const r = t.sub(c, L);
  return Array.isArray(r) ? r.filter(Boolean).join(' ') : String(r ?? '');
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// ---------- Sprache: Deutsch, sonst Englisch (nach HA-Einstellung) ----------
const EN = {
 "Erster Druck": "First press",
 "Kurz gedrückt": "Short press",
 "Lang gedrückt (Anfang)": "Long press (start)",
 "Lang gedrückt (Ende)": "Long press (end)",
 "Lang gedrückt (wiederholt)": "Long press (repeated)",
 "Bewegung": "Motion",
 "Bewegungsmelder": "Motion sensor",
 "Auslösen bei": "Trigger on",
 "Bewegung erkannt": "Motion detected",
 "Bewegung beendet": "Motion cleared",
 "Für mindestens (Sek.)": "For at least (sec.)",
 "Zustand ändert sich": "State changes",
 "Entität": "Entity",
 "Von (optional)": "From (optional)",
 "Nach (optional)": "To (optional)",
 "Wert-Schwelle": "Numeric threshold",
 "Sensor": "Sensor",
 "Über": "Above",
 "Unter": "Below",
 "Uhrzeit": "Time",
 "Uhrzeit + Wochentag": "Time + weekday",
 "Wochentage": "Weekdays",
 "Sonne": "Sun",
 "Ereignis": "Event",
 "Sonnenaufgang": "Sunrise",
 "Sonnenuntergang": "Sunset",
 "Versatz in Min. (negativ = vorher)": "Offset in min. (negative = before)",
 "Taste / Fernbedienung": "Button / remote",
 "Taste (event-Entität)": "Button (event entity)",
 "Ereignis (leer = beliebig)": "Event (empty = any)",
 "Beliebig": "Any",
 "Zone betreten/verlassen": "Zone enter/leave",
 "Person": "Person",
 "Zone": "Zone",
 "Betritt": "Enters",
 "Verlässt": "Leaves",
 "Kalender-Ereignis": "Calendar event",
 "Kalender": "Calendar",
 "Beginnt": "Starts",
 "Endet": "Ends",
 "Nur bei Termin-Titel (optional, leer = alle)": "Only for event title (optional, empty = all)",
 "Home Assistant startet": "Home Assistant starts",
 "beim Start von HA": "when HA starts",
 "Teilablauf (Start)": "Sub-flow (start)",
 "Name des Teilablaufs": "Name of the sub-flow",
 "Wird als Skript \"Teilablauf: <Name>\" angelegt und ist danach in jedem Flow über \"Skript ausführen\" wählbar.": "Created as script \"Teilablauf: <name>\" and can then be selected in any flow via \"Run script\".",
 "Alexa-Schalter (An/Aus)": "Alexa switch (on/off)",
 "Ein": "On",
 "Aus": "Off",
 "Name für Alexa (z.B. \"Leselampe\") - \"Alexa, schalte <Name> an/aus\" funktioniert direkt, ohne \"aktiviere\"": "Name for Alexa (e.g. \"Reading lamp\") - \"Alexa, turn <name> on/off\" works directly, without \"activate\"",
 "Ist es dunkel?": "Is it dark?",
 "Helligkeitssensor (lx)": "Illuminance sensor (lx)",
 "Dunkel unter (lx)": "Dark below (lx)",
 "Ersatz: Sonnenhöhe unter (Grad, leer = aus)": "Fallback: sun elevation below (degrees, empty = off)",
 "Zustand ist": "State is",
 "Zustand (mehrere mit Komma)": "State (several separated by comma)",
 "Seit mindestens (Min., optional)": "For at least (min., optional)",
 "Wert-Vergleich": "Numeric comparison",
 "Attribut (optional)": "Attribute (optional)",
 "Sonnenstand": "Sun position",
 "Nach": "After",
 "Vor": "Before",
 "Versatz nach (Min.)": "Offset after (min.)",
 "Versatz vor (Min.)": "Offset before (min.)",
 "Zeitfenster": "Time window",
 "Bis": "Until",
 "Wochentag": "Weekday",
 "Tage": "Days",
 "Zone ist": "Zone is",
 "UND / ODER": "AND / OR",
 "Verknüpfung": "Combine with",
 "UND (alle müssen zutreffen)": "AND (all must match)",
 "ODER (mindestens eine muss zutreffen)": "OR (at least one must match)",
 "Entität 1": "Entity 1",
 "Zustand 1": "State 1",
 "Entität 2 (optional)": "Entity 2 (optional)",
 "Zustand 2": "State 2",
 "Entität 3 (optional)": "Entity 3 (optional)",
 "Zustand 3": "State 3",
 "Entität 4 (optional)": "Entity 4 (optional)",
 "Zustand 4": "State 4",
 "Vorlage (Template)": "Template",
 "Jinja-Vorlage (ergibt true/false)": "Jinja template (returns true/false)",
 "Gerät schalten": "Switch device",
 "Gerät": "Device",
 "Aktion": "Action",
 "Einschalten": "Turn on",
 "Ausschalten": "Turn off",
 "Umschalten": "Toggle",
 "Helligkeit % (nur Licht, Einschalten)": "Brightness % (lights only, turn on)",
 "Mehrere Geräte schalten": "Switch several devices",
 "Geräte": "Devices",
 "Helligkeit % (nur Lichter, Einschalten)": "Brightness % (lights only, turn on)",
 "Verzögerung": "Delay",
 "Minuten": "Minutes",
 "Sekunden": "Seconds",
 "Benachrichtigung": "Notification",
 "Dienst": "Service",
 "Titel": "Title",
 "Nachricht": "Message",
 "Wert setzen": "Set value",
 "Helfer/Entität": "Helper/entity",
 "Wert (Zahl, Text, Option oder on/off)": "Value (number, text, option or on/off)",
 "Szene aktivieren": "Activate scene",
 "Szene": "Scene",
 "Skript ausführen": "Run script",
 "Skript": "Script",
 "Warten bis das Skript fertig ist?": "Wait until the script has finished?",
 "Nein (parallel starten)": "No (start in parallel)",
 "Ja (danach geht es weiter)": "Yes (continue afterwards)",
 "wartet bis fertig": "waits until finished",
 "Rollladen/Cover": "Shutter/cover",
 "Cover": "Cover",
 "Öffnen": "Open",
 "Schließen": "Close",
 "Stopp": "Stop",
 "Position setzen": "Set position",
 "Position % (nur bei „Position setzen“)": "Position % (only for “Set position”)",
 "Push-Benachrichtigung": "Push notification",
 "Gerät/Dienst": "Device/service",
 "Wiederholen": "Repeat",
 "Wiederholungen": "Repetitions",
 "Gelb": "Yellow",
 "Grün": "Green",
 "Blau": "Blue",
 "Rot": "Red",
 "Orange": "Orange",
 "Lila": "Purple",
 "Grau": "Grey",
 "Türkis": "Turquoise",
 "Pink": "Pink",
 "Limette": "Lime",
 "Himmelblau": "Sky blue",
 "Indigo": "Indigo",
 "Braun": "Brown",
 "Mint": "Mint",
 "Koralle": "Coral",
 "Weiß": "White",
 "Info-Text": "Info text",
 "Überschrift": "Heading",
 "Hintergrundfarbe": "Background colour",
 "Hintergrund durchsichtig": "Transparent background",
 "Unbekannter Node-Typ ": "Unknown node type ",
 "Der Flow braucht mindestens einen Auslöser": "The flow needs at least one trigger",
 "Kein Auslöser ist mit einer Aktion verbunden": "No trigger is connected to an action",
 "Erzeugt von FlowCraft. Änderungen bitte in FlowCraft machen, sie werden beim nächsten Deploy überschrieben.": "Generated by FlowCraft. Make changes in FlowCraft; they are overwritten on the next deploy.",
 "Alexa-Schalter": "Alexa switch",
 "Vorlage nicht simulierbar (kein echter Auslöser-Kontext) - angenommen: Ja": "Template cannot be simulated (no real trigger context) - assumed: yes",
 "NICHT (": "NOT (",
 "unbekannter Bedingungstyp - angenommen: Ja": "unknown condition type - assumed: yes",
 "Beispiel: Licht bei Bewegung": "Example: light on motion",
 "Speichern fehlgeschlagen: ": "Saving failed: ",
 "Nur Administratoren können Flows speichern.": "Only administrators can save flows.",
 "Neuer Flow": "New flow",
 "Notiz": "Note",
 "Auslöser (Wenn)": "Triggers (when)",
 "Bedingung (Falls)": "Conditions (if)",
 "Aktion (Dann)": "Actions (then)",
 "Nichts zum Rückgängigmachen": "Nothing to undo",
 "Rückgängig gemacht": "Undone",
 "Offen": "Open",
 "An": "On",
 "Zu": "Closed",
 "n. verf.": "unavail.",
 "unbekannt": "unknown",
 "Zuhause": "Home",
 "Abwesend": "Away",
 "noch nie": "never",
 "noch nicht deployt": "not deployed yet",
 "● ungedeployte Änderungen": "● undeployed changes",
 "✔ deployt": "✔ deployed",
 "zuletzt ausgelöst ": "last triggered ",
 "Deploy erforderlich (neu oder geändert)": "Deploy required (new or changed)",
 "Kein Deploy erforderlich - alles aktuell": "No deploy required - everything up to date",
 "Flow exportiert": "Flow exported",
 "keine gültige Flow-Datei": "not a valid flow file",
 "Import fehlgeschlagen: ": "Import failed: ",
 "Deploy läuft ...": "Deploying ...",
 "Deploy fehlgeschlagen: ": "Deploy failed: ",
 "Bitte zuerst „Deploy\" klicken, danach kann getestet werden.": "Click “Deploy” first, then you can test.",
 "Test läuft ...": "Test running ...",
"Test": "Test",
"Test starten": "Start test",
"Welcher Auslöser?": "Which trigger?",
"Bedingungen": "Conditions",
"Weiter": "Continue",
"Wartezeit überspringen": "Skip the waiting time",
"Test abgebrochen.": "Test cancelled.",
"jetzt erfüllt": "currently met",
"jetzt nicht erfüllt": "currently not met",
"Geräte werden wirklich geschaltet.": "Devices are really switched.",
"echt prüfen": "check for real",
"als erfüllt annehmen": "treat as met",
"als nicht erfüllt annehmen": "treat as not met",
"Vorübergehende Test-Automation von FlowCraft, wird nach dem Test gelöscht.": "Temporary FlowCraft test automation, deleted after the test.",
"Test wird vorbereitet ...": "Preparing test ...",
"Test-Automation wurde nicht angelegt": "The test automation was not created",
 "Test fehlgeschlagen: ": "Test failed: ",
 "Für diesen Flow ist noch kein Lauf gespeichert": "No run has been recorded for this flow yet",
 "Lauf konnte nicht geladen werden: ": "Could not load the run: ",
 "Kein Auslöser vorhanden": "No trigger present",
 "Simulation läuft ... (Ablauf wird auf dem Canvas animiert)": "Simulation running ... (the path is animated on the canvas)",
 "(nicht verbunden)\n": "(not connected)\n",
 "Simulation abgeschlossen - keine Aktoren angesprochen (siehe Vorschau unten)": "Simulation finished - no devices were touched (see preview below)",
 "Node-RED-artiger Flow-Editor, erzeugt HA-Automationen": "Node-RED-style flow editor that creates HA automations",
 "Mo": "Mon",
 "Di": "Tue",
 "Mi": "Wed",
 "Do": "Thu",
 "Fr": "Fri",
 "Sa": "Sat",
 "So": "Sun",
 "AN": "ON",
 "AUS": "OFF",
 "UM": "TOGGLE",
 "beendet": "cleared",
 "erkannt": "detected",
 "verlässt": "leaves",
 "betritt": "enters",
 "endet": "ends",
 "beginnt": "starts",
 "wie Standard": "as default",
 "Um": "Toggle",
 "Ohne Integration": "No integration",
 "Ja": "Yes",
 "Nein": "No",
 "+ Neuer Flow": "+ New flow",
 "Flow-Name": "Flow name",
 "aktiv": "active",
 "▶ Test": "▶ Test",
 "🔍 Simulieren": "🔍 Simulate",
 "Vorschau": "Preview",
 "Flow löschen": "Delete flow",
 "🕘 Letzter Lauf": "🕘 Last run",
 "⛶ Alles": "⛶ Fit all",
 "🧹 Aufräumen": "🧹 Tidy up",
 "⚙ Integrationen": "⚙ Integrations",
 "⧉ Kopieren": "⧉ Copy",
 "📋 Einfügen": "📋 Paste",
 "↶ Rückgängig": "↶ Undo",
 "⬇ Export": "⬇ Export",
 "⬆ Import": "⬆ Import",
 "Kartenversion": "Card version",
 "Führt die deployte Automation dieses einen Flows einmal aus (inkl. Falls/Dann-Prüfung mit den aktuellen echten Werten) - ohne extra Helfer, einfach zum Debuggen": "Runs this flow's deployed automation once (including the conditions with the current real values) - no extra helper, just for debugging",
 "Prüft alle Bedingungen dieses Flows mit den aktuellen Werten und zeigt Schritt für Schritt, was passieren würde - OHNE Geräte tatsächlich zu schalten": "Checks all conditions of this flow with the current values and shows step by step what would happen - WITHOUT actually switching devices",
 "Zeigt, welchen Weg der Flow zuletzt genommen hat (grün = durchlaufen, orange = hier war Schluss)": "Shows the path the flow took last (green = passed, orange = stopped here)",
 "Verkleinern (auch Strg + Mausrad)": "Zoom out (also Ctrl + mouse wheel)",
 "Zurück auf 100 %": "Back to 100 %",
 "Vergrössern (auch Strg + Mausrad)": "Zoom in (also Ctrl + mouse wheel)",
 "Ganzen Flow anzeigen": "Show the whole flow",
 "Bausteine in sauberen Reihen anordnen (mit Rückgängig widerrufbar)": "Arrange nodes in tidy rows (can be undone)",
 "Welche Integrationen bei der Geräteauswahl berücksichtigt werden": "Which integrations are offered when choosing devices",
 "Ausgewählte Nodes kopieren (Strg+C)": "Copy selected nodes (Ctrl+C)",
 "Einfügen (Strg+V)": "Paste (Ctrl+V)",
 "Rückgängig (Strg+Z)": "Undo (Ctrl+Z)",
 "Diesen Flow als JSON-Datei sichern": "Save this flow as a JSON file",
 "Flow aus JSON-Datei laden": "Load a flow from a JSON file",
 "von {0}": "from {0}",
 "nach {0}": "after {0}",
 ", seit ≥{0} min": ", for ≥{0} min",
 "in {0}": "in {0}",
 "alle": "all",
 "vor {0}": "before {0}",
 "AUF": "OPEN",
 "ZU": "CLOSE",
 "STOPP": "STOP",
 "POS": "POS",
 "{0}: „{1}“ fehlt": "{0}: “{1}” is missing",
 "{0} ist mit nichts verbunden": "{0} is not connected to anything",
 "{0} hat keinen Eingang und wird nie erreicht": "{0} has no input and is never reached",
 "Schleife im Flow bei „{0}“": "Loop in the flow at “{0}”",
 "Teilablauf: ": "Sub-flow: ",
 " - An": " - On",
 " - Aus": " - Off",
 ", seit {0} min": ", for {0} min",
 "aktuell: {0}": "current: {0}",
 "Person-Status: {0}": "Person state: {0}",
 "Wochentag heute: {0}": "Weekday today: {0}",
 "ab {0}": "from {0}",
 "bis {0}": "until {0}",
 "Sonnenhöhe: {0}°": "Sun elevation: {0}°",
 " UND ": " AND ",
 " ODER ": " OR ",
 "⚠ {0} fehlende Entität(en)": "⚠ {0} missing entities",
 "Flow importiert ({0} Nodes, nicht aktiv - bitte prüfen und deployen)": "Flow imported ({0} nodes, not active - please check and deploy)",
 "{0} veraltete(r) Node(s) mit unbekanntem Typ entfernt (z.B. ein gelöschter Baustein) - Flow repariert.": "Removed {0} outdated node(s) of unknown type (e.g. a deleted node type) - flow repaired.",
 "{0} Node(s) kopiert": "{0} node(s) copied",
 "{0} Node(s) eingefügt": "{0} node(s) pasted",
 "Ziehen, um den Info-Text über Bausteine aufzuziehen": "Drag to stretch the info text over nodes",
 "Klicken zum Löschen": "Click to delete",
 "Standard": "Default",
 " - noch keine Geräte": " - no devices yet",
 "Entität nicht gefunden": "Entity not found",
 " seit ": " since ",
 "Zuletzt: ": "Last: ",
 "Aktuell: ": "Current: ",
 " · seit ": " · since ",
 "danach": "then",
 "Nur für dieses Gerät weiter": "Continue for this device only",
 "{0} Nodes ausgewählt.": "{0} nodes selected.",
 "Ausgewählte löschen": "Delete selected",
 "Kopieren: Strg+C oder „⧉ Kopieren“.<br>Einfügen: Strg+V oder „📋 Einfügen“.<br>Rückgängig: Strg+Z oder „↶ Rückgängig“.": "Copy: Ctrl+C or “⧉ Copy”.<br>Paste: Ctrl+V or “📋 Paste”.<br>Undo: Ctrl+Z or “↶ Undo”.",
 "Node wählen oder links einen neuen hinzufügen.<br><br>Verbinden: vom runden Ausgang rechts zum Eingang links ziehen.<br>Mehrere Nodes markieren: Shift-Klick oder Rahmen mit der Maus aufziehen.<br>Markierte Nodes gemeinsam verschieben: ziehen.<br>Verbindung löschen: anklicken.<br>Node(s) löschen: Entf-Taste.<br>Kopieren/Einfügen: Strg+C / Strg+V.<br>Rückgängig: Strg+Z.": "Select a node or add a new one on the left.<br><br>Connect: drag from the round output on the right to the input on the left.<br>Select several nodes: Shift-click or draw a frame with the mouse.<br>Move selected nodes together: drag.<br>Delete a connection: click it.<br>Delete node(s): Del key.<br>Copy/paste: Ctrl+C / Ctrl+V.<br>Undo: Ctrl+Z.",
 "Hier den Info-Text eintragen ...": "Enter the info text here ...",
 "Keine Entität mit passender Geräteklasse gefunden, zeige alle passenden Domains der ausgewählten Integrationen.": "No entity with a matching device class found, showing all matching domains of the selected integrations.",
 "Keine passende Entität in den ausgewählten Integrationen gefunden. Über „⚙ Integrationen“ oben lässt sich die Auswahl erweitern.": "No matching entity found in the selected integrations. You can extend the selection via “⚙ Integrations” above.",
 "Hinweis: Integrations-Filter konnte nicht geladen werden, zeige alle Entitäten.": "Note: the integration filter could not be loaded, showing all entities.",
 "Keine Push-Dienste gefunden. In HA unter Mobile App / Companion App einrichten.": "No push services found. Set them up in HA via Mobile App / Companion App.",
 " (nicht gefunden)": " (not found)",
 "Entfernen": "Remove",
 "Hell. %": "Bright. %",
 "+ Gerät hinzufügen": "+ Add device",
 "- wählen -": "- choose -",
 "Node löschen": "Delete node",
 "⚠ {0} – sendet diese Taste nicht": "⚠ {0} – this button does not send it",
 "{0} sendet nie „{1}“ – bitte anderes Ereignis wählen": "{0} never sends “{1}” – please choose another event",
 "zuletzt: ": "last: ",
 "aktuell: ": "current: ",
 " | Raum: ": " | Area: ",
 " | Ereignisse: ": " | Events: ",
 " | Werte: ": " | Values: ",
 "{0} ist in diesem Home Assistant nicht verfügbar": "{0} is not available in this Home Assistant",
 "\n\nHinweise:\n- ": "\n\nNotes:\n- ",
 "\n\nFehler:\n- ": "\n\nErrors:\n- ",
 "Fehler: ": "Error: ",
 "Alexa-Schalter-Helfer \"": "Alexa switch helper \"",
 "\" konnte nicht angelegt werden: ": "\" could not be created: ",
 "FlowCraft Alexa-Schalter: ": "FlowCraft Alexa switch: ",
 "Erzeugt von FlowCraft (Alexa-Schalter-Node). Änderungen bitte in FlowCraft machen, sie werden beim nächsten Deploy überschrieben.": "Generated by FlowCraft (Alexa switch node). Make changes in FlowCraft; they are overwritten on the next deploy.",
 " - {0} Alexa-Schalter aktualisiert und bei Alexa freigegeben (natives \"an\"/\"aus\", erscheint idR. automatisch bei Alexa)": " - {0} Alexa switch(es) updated and exposed to Alexa (native \"on\"/\"off\", usually appears in Alexa automatically)",
 " - {0} entfernte(r) Alexa-Schalter gelöscht und Alexa-Freigabe zurückgenommen": " - {0} removed Alexa switch(es) deleted and unexposed from Alexa",
 " - {0} Teilablauf/-abläufe": " - {0} sub-flow(s)",
 " ({0} Hinweis/e, siehe Vorschau)": " ({0} note(s), see preview)",
 "Test ausgeführt {0} - Bedingungen wurden mit den aktuellen echten Werten geprüft.": "Test run {0} - conditions were checked with the current real values.",
 "⚠️ Schleife erkannt bei „{0}“ - Simulation an dieser Stelle abgebrochen": "⚠️ Loop detected at “{0}” - simulation stopped here",
 "würde {0}x wiederholen (Inhalt wird hier nur 1x simuliert)": "would repeat {0}x (content is simulated only once here)",
 " (näherungsweise/angenommen)": " (approximate/assumed)",
 "JA": "YES",
 "NEIN": "NO",
 ") — würde ausgeführt [SIMULIERT, nicht gesendet]: ": ") — would run [SIMULATED, not sent]: ",
 "Letzter Lauf: ": "Last run: ",
"noch {0}": "{0} left",
"Test beendet {0}": "Test finished {0}",
"Test beendet, kein Baustein ausgeführt.": "Test finished, no node was executed.",
"Test beendet, aber kein Zweig ausgeführt: Bei mehreren Auslösern kann der Test keinen auswählen.": "Test finished, but no branch ran: with several triggers the test cannot choose one.",
 " - Fehler: ": " - error: ",
 " (Flow seit dem Deploy geändert, Anzeige evtl. ungenau)": " (flow changed since deploy, display may be inaccurate)",
 "Simulation von „{0}“ ({1}) - es wird NICHTS an Geräte gesendet:\n": "Simulation of “{0}” ({1}) - NOTHING is sent to devices:\n",
 "(Zweig „{0}“)\n": "(branch “{0}”)\n",
 "Auslöser": "Trigger",
 "Flow „{0}“ und die zugehörige Automation/Skripte löschen?": "Delete flow “{0}” and its automation/scripts?",
 "Keine Integrationen gefunden (Entity-Registry konnte nicht geladen werden, es werden derzeit alle Entitäten angezeigt).": "No integrations found (the entity registry could not be loaded, all entities are shown).",
 "Integration suchen …": "Search integration …",
 "Integrationen für Geräteauswahl": "Integrations for device selection",
 "Nur Entitäten der hier angehakten Integrationen werden in den Auswahlfeldern (Bewegungsmelder, Gerät schalten, usw.) angeboten.": "Only entities of the integrations ticked here are offered in the selection fields.",
 "Alle löschen": "Clear all",
 "Abbrechen": "Cancel",
 "Übernehmen": "Apply"
};
let LANG = 'de';
const tr = (text, ...args) => {
  const t = LANG === 'en' && Object.prototype.hasOwnProperty.call(EN, text) ? EN[text] : text;
  return args.length ? t.replace(/\{(\d)\}/g, (m, i) => args[i]) : t;
};
const loc = () => (LANG === 'en' ? 'en-GB' : 'de-DE');
const SKIP_KEYS = new Set(['v', 'k', 't', 'd', 'dc', 'cat', 'color', 'icon', 'type']);
let germanTexts = null; // [objekt, schluessel, deutsch] aller Tabellentexte
function setLanguage(lang) {
  if (!germanTexts) {
    germanTexts = [];
    const seen = new Set();
    const walk = (o) => {
      if (!o || typeof o !== 'object' || seen.has(o)) return;
      seen.add(o);
      for (const k of Object.keys(o)) {
        if (typeof o[k] === 'string') { if (!SKIP_KEYS.has(k) && Object.prototype.hasOwnProperty.call(EN, o[k])) germanTexts.push([o, k, o[k]]); }
        else walk(o[k]);
      }
    };
    [T, DAYS, EV_LABELS, OP_LBL, NOTE_COLORS].forEach(walk);
  }
  LANG = !lang || String(lang).toLowerCase().startsWith('de') ? 'de' : 'en';
  germanTexts.forEach(([o, k, de]) => { o[k] = tr(de); });
}
// fest eingebaute Texte der Werkzeugleiste
function translateDom(root) {
  root.querySelectorAll('.bar *').forEach((el) => {
    for (const a of ['title', 'placeholder']) if (el.hasAttribute(a)) el.setAttribute(a, tr(el.getAttribute(a)));
    el.childNodes.forEach((n) => { const txt = n.nodeType === 3 && n.textContent.trim(); if (txt) n.textContent = n.textContent.replace(txt, tr(txt)); });
  });
}

const STORE_KEY = 'flowcraft_flows';
// Linienfuehrung: Standardkurve, nur wenn sie einen Baustein kreuzt eckiger Weg aussen herum
const curve = (x1, y1, x2, y2) => `M${x1},${y1} C${x1 + 70},${y1} ${x2 - 70},${y2} ${x2},${y2}`;
const curveFree = (x1, y1, x2, y2, R) => {
  for (let i = 1; i < 40; i++) {
    const t = i / 40, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    const x = a * x1 + b * (x1 + 70) + c * (x2 - 70) + d * x2, y = (a + b) * y1 + (c + d) * y2;
    if (R.some((r) => x > r[0] + 1 && x < r[2] - 1 && y > r[1] + 1 && y < r[3] - 1)) return false;
  }
  return true;
};
const wirePath = (x1, y1, x2, y2, R, used, key) => {
  if (curveFree(x1, y1, x2, y2, R)) return curve(x1, y1, x2, y2);
  const uniq = (l) => Array.from(new Set(l)).sort((a, b) => a - b);
  const sx = x1 + 12, gx = x2 - 12;
  const X = uniq([sx, gx].concat(...R.map((r) => [r[0] - 22, r[0] - 12, r[2] + 12, r[2] + 22])));
  const Y = uniq([y1, y2].concat(...R.map((r) => [r[1] - 22, r[1] - 12, r[3] + 12, r[3] + 22])));
  const hit = (ax, ay, bx, by) => R.some((r) => Math.max(ax, bx) > r[0] - 7 && Math.min(ax, bx) < r[2] + 7 && Math.max(ay, by) > r[1] - 7 && Math.min(ay, by) < r[3] + 7);
  // Strecken, die schon eine andere Linie belegt, werden gemieden
  const shared = (h, c, a, b) => used.reduce((s, u) => (u[0] === h && Math.abs(u[1] - c) < 7 && u[4][0] !== key[0] && u[4][1] !== key[1] ? s + Math.max(0, Math.min(u[3], Math.max(a, b)) - Math.max(u[2], Math.min(a, b))) : s), 0);
  const D = [[1, 0], [0, 1], [-1, 0], [0, -1]], heap = [], best = new Map();
  const push = (s) => {
    let i = heap.push(s) - 1;
    for (let p; i && heap[(p = (i - 1) >> 1)].f > s.f; i = p) heap[i] = heap[p];
    heap[i] = s;
  };
  const pop = () => {
    const top = heap[0], last = heap.pop();
    if (heap.length) {
      let i = 0;
      for (let c; (c = 2 * i + 1) < heap.length; i = c) {
        if (c + 1 < heap.length && heap[c + 1].f < heap[c].f) c++;
        if (heap[c].f >= last.f) break;
        heap[i] = heap[c];
      }
      heap[i] = last;
    }
    return top;
  };
  push({ i: X.indexOf(sx), j: Y.indexOf(y1), d: 0, g: 0, f: 0 });
  while (heap.length) {
    const s = pop(), x = X[s.i], y = Y[s.j];
    if (s.end) {
      const P = [[x2, y2]];
      for (let q = s; q; q = q.p) P.unshift([X[q.i], Y[q.j]]);
      P.unshift([x1, y1]);
      const K = P.filter((p, n) => !n || n === P.length - 1 || !((P[n - 1][0] === p[0] && P[n + 1][0] === p[0]) || (P[n - 1][1] === p[1] && P[n + 1][1] === p[1])));
      let d = `M${x1},${y1}`;
      for (let n = 1; n < K.length; n++) {
        const [ax, ay] = K[n - 1], [bx, by] = K[n], h = ay === by ? 1 : 0;
        used.push([h, h ? ay : ax, Math.min(h ? ax : ay, h ? bx : by), Math.max(h ? ax : ay, h ? bx : by), key]);
        if (n === K.length - 1) { d += ` L${bx},${by}`; break; }
        const [cx, cy] = K[n + 1], r = Math.min(10, Math.hypot(bx - ax, by - ay) / 2, Math.hypot(cx - bx, cy - by) / 2);
        d += ` L${bx - Math.sign(bx - ax) * r},${by - Math.sign(by - ay) * r} Q${bx},${by} ${bx + Math.sign(cx - bx) * r},${by + Math.sign(cy - by) * r}`;
      }
      return d;
    }
    if (x === gx && y === y2) push({ i: s.i, j: s.j, d: s.d, p: s.p, g: s.g, f: s.g + (s.d ? 30 : 0), end: 1 });
    D.forEach(([dx, dy], d) => {
      const i = s.i + dx, j = s.j + dy;
      if ((d + 2) % 4 === s.d || i < 0 || j < 0 || i >= X.length || j >= Y.length || hit(x, y, X[i], Y[j])) return;
      const len = Math.abs(X[i] - x) + Math.abs(Y[j] - y);
      const g = s.g + len + (d !== s.d ? 30 : 0) + (dy ? shared(0, x, y, Y[j]) : shared(1, y, x, X[i]));
      const k = (i * Y.length + j) * 4 + d;
      if (best.has(k) && best.get(k) <= g) return;
      best.set(k, g);
      push({ i, j, d, g, f: g + Math.abs(X[i] - gx) + Math.abs(Y[j] - y2), p: s });
    });
  }
  return curve(x1, y1, x2, y2);
};
const sampleFlow = () => ({
  id: 'f' + Date.now().toString(36), name: tr('Beispiel: Licht bei Bewegung'), enabled: false, seq: 5,
  nodes: [
    { id: 'n1', type: 'trig_motion', x: 40, y: 60, cfg: { entity: 'binary_sensor.beispiel_bewegungsmelder', to: 'on' } },
    { id: 'n2', type: 'cond_dark', x: 290, y: 55, cfg: { entity: 'sensor.beispiel_helligkeitssensor', below: '500', fallback: '6' } },
    { id: 'n3', type: 'act_device', x: 540, y: 60, cfg: { entity: 'switch.beispiel_licht', op: 'turn_on' } },
    { id: 'n4', type: 'act_delay', x: 790, y: 60, cfg: { min: '5', sec: '0' } },
    { id: 'n5', type: 'act_device', x: 1040, y: 60, cfg: { entity: 'switch.beispiel_licht', op: 'turn_off' } },
  ],
  wires: [
    { from: 'n1', out: 0, to: 'n2' }, { from: 'n2', out: 0, to: 'n3' },
    { from: 'n3', out: 0, to: 'n4' }, { from: 'n4', out: 0, to: 'n5' },
  ],
});
const CSS = `
:host,flowcraft-editor{display:block}
@keyframes fe-blink{0%,100%{box-shadow:0 0 0 0 rgba(198,40,40,.8);opacity:1}50%{box-shadow:0 0 10px 4px rgba(198,40,40,.6);opacity:.55}}
.fe-blink{animation:fe-blink 1.1s ease-in-out infinite}
.fe{display:flex;flex-direction:column;height:calc(100vh - 64px);min-height:520px;color:var(--primary-text-color)}
.fe .bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 12px;border-bottom:1px solid var(--divider-color)}
.fe button,.fe select,.fe input:not([type=checkbox]){font:inherit;padding:6px 10px;border:1px solid var(--divider-color);border-radius:6px;background:var(--card-background-color);color:var(--primary-text-color)}
.fe button{cursor:pointer}.fe button.pri{background:var(--primary-color);color:#fff;border-color:var(--primary-color)}
.fe .status{margin-left:auto;font-size:.9em;opacity:.85}.fe .status.err{color:var(--error-color,#c62828)}
.fe .ver{font-size:.75em;opacity:.55;font-family:monospace}
.fe .main{display:flex;flex:1;min-height:0}
.fe .pal{width:170px;overflow:auto;padding:8px;border-right:1px solid var(--divider-color);flex:none}
.fe .pal h4{margin:10px 0 4px;font-size:.8em;text-transform:uppercase;opacity:.7}
.fe .pal button{display:block;width:100%;text-align:left;margin:3px 0;border-left-width:5px}
.fe .pal button:disabled{opacity:.4;cursor:not-allowed;filter:grayscale(1)}
.fe .cv{flex:1;overflow:auto;position:relative;outline:none;background:var(--secondary-background-color,#f5f5f5)}
.fe .ins{width:280px;overflow:auto;padding:10px;border-left:1px solid var(--divider-color);flex:none}
.fe .ins label{display:block;margin:10px 0 3px;font-size:.85em;opacity:.8}
.fe .ins input:not([type=checkbox]),.fe .ins select{width:100%;box-sizing:border-box}
.fe .ins .hint{font-size:.8em;opacity:.7;margin-top:2px;word-break:break-all}
.fe .ins .days label{display:inline-block;margin:4px 8px 0 0}
.fe pre{margin:0;max-height:220px;overflow:auto;padding:8px 12px;border-top:1px solid var(--divider-color);font-size:.8em}
.fe svg text{pointer-events:none;font-family:inherit}
.fe .nt{fill:#fff;font-size:13px;font-weight:600}.fe .ns{fill:#fff;font-size:11px;opacity:.85}
.fe .nv{fill:#ffe082;font-size:10px;font-style:italic}
.fe .node{cursor:move}.fe .node.sel .body{stroke:var(--primary-text-color);stroke-width:3}
.fe .port{fill:#fff;stroke:#444;stroke-width:2;cursor:crosshair}.fe .port:hover{fill:#ffca28}
.fe .wire{fill:none;stroke:#607d8b;stroke-width:3;cursor:pointer}.fe .wire:hover{stroke:#c62828}
.fe .node.active .body{stroke:#ffca28;stroke-width:4;filter:drop-shadow(0 0 8px #ffca28)}
.fe .node.active .port{animation:fe-pulse .8s ease-in-out infinite}
@keyframes fe-pulse{0%,100%{r:6}50%{r:10}}
.fe .node.live .body{animation:fe-blink .8s ease-in-out infinite}
@keyframes fe-blink{50%{stroke-width:9}}
.fe .wait{fill:#ffca28;font-size:13px;font-weight:700}
.fe{position:relative}
.fe-running{position:absolute;transform:translateX(-50%);z-index:5;white-space:nowrap;display:flex;align-items:center;gap:12px;background:#ef6c00;color:#fff;font-size:1.25em;font-weight:700;padding:10px 28px;border-radius:8px;box-shadow:0 4px 18px rgba(0,0,0,.35);animation:fe-glow 1s ease-in-out infinite}
.fe-running button{font:inherit;font-size:.75em;cursor:pointer;border:0;border-radius:6px;padding:5px 12px;background:#fff;color:#222}.fe-running button[hidden]{display:none}
.fe-running.ok{background:#2e7d32;animation:none}.fe-running.bad{background:#c62828;animation:none}
.fe #bTest.testing{background:#ef6c00;color:#fff;animation:fe-glow 1s ease-in-out infinite}
@keyframes fe-glow{50%{box-shadow:0 0 0 7px rgba(239,108,0,.45)}}
.fe .wire.active{stroke:#ffca28;stroke-width:4;stroke-dasharray:8 6;animation:fe-flow .5s linear infinite}
@keyframes fe-flow{to{stroke-dashoffset:-14}}
.fe .wire.in,.fe .wire.out{stroke-width:4;stroke-dasharray:9 7;animation:fe-route .6s linear infinite}
.fe .wire.in{stroke:#4fc3f7}.fe .wire.out{stroke:#ffca28}
@keyframes fe-route{to{stroke-dashoffset:-16}}
.fe .plab{fill:#fff;font-size:10px}
.fe .node.miss .body{stroke:#ff1744;stroke-width:3;stroke-dasharray:6 3}
.fe .wm{font-size:14px}
.fe .info{font-size:.8em;opacity:.85}.fe .info.dirty{color:#e65100;opacity:1}.fe .info.warn{color:var(--error-color,#c62828);opacity:1}
.fe .chip{display:flex;align-items:center;gap:4px;margin:3px 0;font-size:.85em}.fe .chip span{flex:1;word-break:break-all}.fe .chip button{padding:0 6px}
.fe-modal-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;z-index:1000}
.fe-modal{background:var(--card-background-color);color:var(--primary-text-color);border-radius:8px;padding:16px 20px;max-width:360px;width:90%;max-height:80vh;overflow:auto;box-shadow:0 4px 24px rgba(0,0,0,.3)}
.fe-modal h3{margin-top:0}
.fe-modal .modlist{display:flex;flex-direction:column;gap:4px;margin:10px 0}
.fe-modal .modrow{display:flex;align-items:center;gap:6px;font-size:.9em}
.fe-modal .cnt{opacity:.6;font-size:.85em}
.fe-modal .modbtns{display:flex;justify-content:flex-end;gap:8px;margin-top:12px}
`;
const ZOOM_KEY = 'flowcraft_zoom';

// ---------- Info-Text (reine Notiz, schaltet nichts) ----------
const NOTE = 'note_info';
// [Füllfarbe, Name, Randfarbe] - helle Töne, damit die dunkle Schrift lesbar bleibt
const NOTE_COLORS = [['#fff3b0', 'Gelb', '#fbc02d'], ['#c8e6c9', 'Grün', '#43a047'], ['#bbdefb', 'Blau', '#1e88e5'], ['#ffcdd2', 'Rot', '#e53935'], ['#ffe0b2', 'Orange', '#fb8c00'], ['#e1bee7', 'Lila', '#8e24aa'], ['#e0e0e0', 'Grau', '#757575'],
  ['#b2ebf2', 'Türkis', '#00acc1'], ['#f8bbd0', 'Pink', '#d81b60'], ['#f0f4c3', 'Limette', '#afb42b'], ['#b3e5fc', 'Himmelblau', '#039be5'], ['#c5cae9', 'Indigo', '#3949ab'],
  ['#d7ccc8', 'Braun', '#6d4c41'], ['#b2dfdb', 'Mint', '#00897b'], ['#ffccbc', 'Koralle', '#f4511e'], ['#ffffff', 'Weiß', '#9e9e9e']];
T[NOTE] = {
  cat: 'note', label: 'Info-Text', icon: 'ℹ️', color: '#fbc02d',
  fields: [{ k: 'title', l: 'Überschrift', t: 'text', v: 'Info' }, { k: 'text', l: 'Info-Text', t: 'textarea', v: '' },
    { k: 'color', l: 'Hintergrundfarbe', t: 'select', o: NOTE_COLORS.map(([v, l]) => [v, l]), v: NOTE_COLORS[0][0] },
    { k: 'clear', l: 'Hintergrund durchsichtig', t: 'check' }],
  sub: (c) => String(c.text || ''), act: () => [],
};
const isNote = (n) => n.type === NOTE;
const noteWrap = (str, max) => {
  const out = [];
  String(str || '').split('\n').forEach((par) => {
    let line = '';
    par.split(' ').forEach((word) => {
      while (word.length > max) { if (line) { out.push(line); line = ''; } out.push(word.slice(0, max)); word = word.slice(max); }
      if (line && (line + ' ' + word).length > max) { out.push(line); line = word; } else line = line ? line + ' ' + word : word;
    });
    out.push(line);
  });
  return out.length > 20 ? [...out.slice(0, 19), '…'] : out;
};
// ohne Aufziehen so groß wie der Text, aufgezogen (frame) ein Rahmen
const noteBox = (n) => {
  const c = n.cfg || {}, w = Math.max(NW, Number(c.w) || 0);
  const lines = noteWrap(c.text, Math.floor((w - 20) / 6.2));
  const head = String(c.text || '').trim() ? 36 + lines.length * 15 : 30;
  const min = Math.max(60, head), h = Math.max(min, Number(c.h) || 0);
  return { w, h, head, lines, frame: w > NW || h > min };
};
const boxOf = (n) => (isNote(n) ? noteBox(n) : { w: NW, h: nh(n) });
const noteSvg = (n, sel) => {
  const { w, h, head, lines, frame } = noteBox(n), title = String((n.cfg || {}).title || 'Info'), max = Math.floor(w / 8.4);
  const [fill, , edge] = NOTE_COLORS.find((k) => k[0] === (n.cfg || {}).color) || NOTE_COLORS[0], bg = (n.cfg || {}).clear ? 'transparent' : fill; // bg: nur die Flaeche unter dem Kopf
  const line = sel ? 'stroke:var(--primary-text-color);stroke-width:3' : `stroke:${edge};stroke-width:2`;
  return `<g class="node note" data-id="${n.id}" transform="translate(${n.x},${n.y})">` + (frame
    // Innenfläche lässt Klicks durch (nur Rand und Kopf sind greifbar)
    ? `<rect width="${w}" height="${h}" rx="9" fill="${bg}" fill-opacity=".6" pointer-events="stroke" style="${line}"/><rect width="${w}" height="${head}" rx="9" fill="${fill}"/>`
    : `<rect width="${w}" height="${h}" rx="7" fill="${fill}" style="${sel ? line : ''}"/>`)
    + `<text x="10" y="19" style="fill:#222;font-size:13px;font-weight:bold">ℹ️ ${esc(title.length > max ? title.slice(0, max - 1) + '…' : title)}</text>`
    + lines.map((l, i) => `<text x="10" y="${39 + i * 15}" style="fill:#222;font-size:11px">${esc(l)}</text>`).join('')
    + `<g data-rs="${n.id}" style="cursor:nwse-resize"><title>${tr("Ziehen, um den Info-Text über Bausteine aufzuziehen")}</title><rect x="${w - 18}" y="${h - 18}" width="18" height="18" fill="transparent"/><path d="M${w - 4},${h - 14} L${w - 14},${h - 4} M${w - 4},${h - 8} L${w - 8},${h - 4}" style="stroke:${frame && bg === 'transparent' ? edge : '#555'};stroke-width:2;fill:none"/></g></g>`;
};

// ---------- Letzter Lauf ----------
// Flow neu uebersetzen und jeden Schritt mit seiner Baustein-ID markieren
const compileTagged = (flow) => {
  const saved = [];
  const tag = (o, id) => (Array.isArray(o) ? o.map((x) => tag(x, id)) : o && typeof o === 'object' ? { ...o, _n: id } : o);
  Object.values(T).forEach((t) => ['act', 'cond'].forEach((key) => {
    const fn = t[key]; if (!fn) return;
    saved.push([t, key, fn]);
    t[key] = (c) => tag(fn(c), c.__n);
  }));
  try {
    const copy = JSON.parse(JSON.stringify(flow));
    copy.nodes.forEach((n) => { n.cfg = { ...(n.cfg || {}), __n: n.id }; });
    return compileFlow(copy);
  } finally { saved.forEach(([t, key, fn]) => { t[key] = fn; }); }
};
const stepPaths = (list, path, out) => {
  const ids = (x, p) => {
    if (!x || typeof x !== 'object') return;
    if (x._n) out.push([p, x._n]);
    Object.values(x).forEach((v) => ids(v, p));
  };
  (list || []).forEach((s, i) => {
    const p = `${path}/${i}`;
    if (s._n) out.push([p, s._n]);
    if (s.if) { ids(s.if, p); stepPaths(s.then, p + '/then', out); stepPaths(s.else, p + '/else', out); }
    if (s.choose) s.choose.forEach((ch, j) => stepPaths(ch.sequence, `${p}/choose/${j}/sequence`, out));
    if (s.parallel) s.parallel.forEach((b, j) => stepPaths(b.sequence, `${p}/parallel/${j}/sequence`, out));
    if (s.repeat) stepPaths(s.repeat.sequence, p + '/repeat/sequence', out);
  });
  return out;
};
// besuchte Bausteine: Ausloeser, markierte Schritte und alles dazwischen
const visitedNodes = (flow, trigger, hit) => {
  const seen = new Set(hit);
  if (trigger) seen.add(trigger);
  const todo = [...hit];
  const fromTrigger = new Set(trigger ? [trigger] : []);
  for (let grew = true; grew;) { grew = false; flow.wires.forEach((w) => { if (fromTrigger.has(w.from) && !fromTrigger.has(w.to)) { fromTrigger.add(w.to); grew = true; } }); }
  while (todo.length) {
    const id = todo.pop();
    flow.wires.forEach((w) => { if (w.to === id && !seen.has(w.from) && fromTrigger.has(w.from)) { seen.add(w.from); todo.push(w.from); } });
  }
  return seen;
};
const loadRun = async (ed) => {
  const f = ed._flow, res = compileTagged(f), src = [];
  if (res.automation) src.push({ domain: 'automation', item: res.automation.id, root: 'action', list: res.automation.actions });
  res.switches.forEach((s) => [s.onScript, s.offScript].forEach((x) => src.push({ domain: 'script', item: x.id, root: 'sequence', list: x.cfg.sequence, trig: s.nodeId })));
  res.subs.forEach((x) => src.push({ domain: 'script', item: x.id, root: 'sequence', list: x.cfg.sequence, trig: x.nodeId }));
  const runs = [];
  for (const s of src) {
    const l = await ed._hass.callWS({ type: 'trace/list', domain: s.domain, item_id: s.item });
    (l || []).forEach((r) => runs.push({ s, r, at: Date.parse(r.timestamp.start) }));
  }
  if (!runs.length) return null;
  runs.sort((a, b) => b.at - a.at);
  const read = async (x) => {
    const d = await ed._hass.callWS({ type: 'trace/get', domain: x.s.domain, item_id: x.s.item, run_id: x.r.run_id });
    const trace = d.trace || {};
    const key = Object.keys(trace).find((k) => k.startsWith('trigger')); // trigger/0, trigger/5, ...
    const tv = (((trace[key] || [])[0] || {}).changed_variables || {}).trigger;
    const trigger = x.s.trig || (tv && tv.id && String(tv.id).replace(/_(start|end)$/, ''));
    const hit = stepPaths(x.s.list, x.s.root, []).filter(([p]) => trace[p]).map(([, id]) => id);
    return { at: x.at, trigger, hit, error: d.error };
  };
  // mehrere Ausloeser zur selben Zeit: Laeufe ohne einen Baustein (z.B. anderer Termin-Titel) ueberspringen
  let main = null, newest = null;
  const done = new Map();
  for (const x of runs.slice(0, 15)) {
    const y = await read(x); done.set(x, y); newest = newest || y;
    if (y.hit.length) { main = y; break; }
  }
  let group = [newest];
  if (main) {
    group = [];
    for (const x of runs.filter((r) => Math.abs(r.at - main.at) < 5000)) {
      const y = done.get(x) || await read(x);
      if (y.hit.length) group.push(y);
    }
  }
  const seen = new Set();
  group.forEach((y) => visitedNodes(f, y.trigger, y.hit).forEach((id) => seen.add(id)));
  const bad = group.find((y) => y.error);
  return { flow: f.id, at: new Date((main || newest).at), seen, error: bad && bad.error };
};

// ---------- Test live verfolgen ----------
// Welche Bausteine laufen gerade, welche sind erledigt? trace: Antwort von trace/get.
const liveState = (flow, src, trace) => {
  const lanes = new Map(), hit = [];
  stepPaths(src.list, src.root, []).forEach(([p, id]) => {
    const e = trace[p]; if (!e || !e.length) return;
    hit.push(id);
    const at = Date.parse(e[e.length - 1].timestamp), m = p.match(/^.*\/parallel\/\d+\/sequence/), lane = m ? m[0] : '';
    if (!lanes.has(lane) || at >= lanes.get(lane).at) lanes.set(lane, { id, at });
  });
  if (lanes.size > 1) lanes.delete('');
  let cur = [...lanes.values()];
  const type = (id) => (flow.nodes.find((n) => n.id === id) || {}).type;
  if (cur.some((c) => type(c.id) === 'act_delay')) cur = cur.filter((c) => type(c.id) === 'act_delay');
  return { hit, cur };
};
// Restzeit einer Verzoegerung als m:ss
const delayLeft = (n, since, now) => {
  const c = n.cfg || {}, total = (Number(c.min) || 0) * 60 + (Number(c.sec) || 0);
  const left = Math.max(0, Math.ceil(total - (now - since) / 1000));
  return Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
};
const runIds = async (ed, src) => {
  const out = [];
  for (const s of src) (await ed._hass.callWS({ type: 'trace/list', domain: s.domain, item_id: s.item }) || []).forEach((r) => out.push({ s, r }));
  return out;
};
// grosses Feld ueber der Flaeche und blinkender Knopf, solange ein Test laeuft
const testBanner = (ed, ctl) => {
  const root = ed.querySelector('.fe'), cv = ed._el.cv, btn = ed.querySelector('#bTest');
  clearTimeout(ed._bannerOff); clearInterval(ed._bannerTick);
  root.querySelector('.fe-running')?.remove();
  const box = document.createElement('div');
  box.className = 'fe-running';
  box.style.top = (cv.offsetTop + 10) + 'px';
  box.style.left = (cv.offsetLeft + cv.clientWidth / 2) + 'px';
  const label = document.createElement('span'), skip = document.createElement('button'), stop = document.createElement('button');
  skip.className = 'skip'; skip.textContent = '⏭ ' + tr('Weiter'); skip.title = tr('Wartezeit überspringen'); skip.hidden = true;
  stop.className = 'stop'; stop.textContent = '✖ ' + tr('Abbrechen');
  const fail = (err) => ed._say(tr('Test fehlgeschlagen: ') + ((err && ((err.body && err.body.message) || err.message)) || err), 1);
  skip.onclick = () => Promise.resolve(ctl.skip()).catch(fail);
  stop.onclick = () => {
    stop.disabled = skip.disabled = true;
    if (ed._run) ed._run.cancelled = true;
    Promise.resolve(ctl.cancel()).catch(fail);
  };
  box.append(label, skip, stop);
  root.appendChild(box);
  const since = Date.now(), token = ed._bannerToken = {};
  const tick = () => {
    const s = Math.floor((Date.now() - since) / 1000);
    label.textContent = `▶ ${tr('Test läuft ...')} ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    const cur = ed._run && ed._run.cur;
    skip.hidden = !(ctl.skip && cur && ed._flow.nodes.some((n) => n.type === 'act_delay' && cur.has(n.id)));
  };
  tick(); ed._bannerTick = setInterval(tick, 500);
  btn.classList.add('testing');
  // done(): ok = true/false zeigt kurz das Ergebnis, ohne Angabe verschwindet das Feld
  return (ok, text) => {
    if (ed._bannerToken !== token) return;
    clearInterval(ed._bannerTick); btn.classList.remove('testing');
    if (ok === undefined) { box.remove(); return; }
    box.classList.add(ok ? 'ok' : 'bad');
    skip.remove(); stop.remove();
    box.textContent = (ok ? '✅ ' : '⚠️ ') + text;
    ed._bannerOff = setTimeout(() => box.remove(), 5000);
  };
};
// start() loest den Test aus; danach bis zum Ende jede Sekunde nachsehen
const followTest = async (ed, src, start, ctl) => {
  const done = testBanner(ed, ctl);
  try {
    const run = await watchTest(ed, src, start);
    if (!run) done();
    else done(!run.error && !run.cancelled && run.seen.size > 0, ed.querySelector('#status').textContent);
  } catch (err) { done(); throw err; }
};
const watchTest = async (ed, src, start) => {
  const f = ed._flow, old = new Set((await runIds(ed, src)).map((x) => x.r.run_id));
  const run = { flow: f.id, at: new Date(), seen: new Set(), cur: new Map(), live: true };
  ed._run = run; ed.querySelector('#bRun').classList.add('pri'); ed._render();
  let called = false, failed = null;
  start().then(() => { called = true; }, (e) => { failed = e; });
  const triggers = f.nodes.filter((n) => T[n.type] && T[n.type].cat === 'trigger');
  for (let i = 0, empty = 0; i < 3600; i++) {
    await new Promise((r) => setTimeout(r, i ? 1000 : 300));
    if (ed._run !== run || ed._cur !== f.id || !ed.isConnected) return;
    if (failed && !run.cancelled) throw failed;
    const fresh = (await runIds(ed, src)).filter((x) => !old.has(x.r.run_id));
    if (!fresh.length) { if (called && ++empty > 4) break; continue; }
    const seen = new Set(), cur = new Map();
    let error = null;
    for (const x of fresh) {
      const d = await ed._hass.callWS({ type: 'trace/get', domain: x.s.domain, item_id: x.s.item, run_id: x.r.run_id });
      const st = liveState(f, x.s, d.trace || {});
      const trig = x.s.trig || (triggers.length === 1 ? triggers[0].id : null);
      if (st.hit.length) visitedNodes(f, trig, st.hit).forEach((id) => seen.add(id));
      if (x.r.state === 'running') st.cur.forEach((c) => cur.set(c.id, c.at));
      if (d.error) error = d.error;
    }
    if (ed._run !== run) return;
    run.seen = seen; run.cur = cur; run.error = error;
    if (!ed._drag && !ed._conn && !ed._band) ed._render();
    if (fresh.every((x) => x.r.state !== 'running')) break;
    ed._say(tr('Test läuft ...'));
  }
  if (ed._run !== run) return;
  run.live = false; run.cur = new Map(); ed._render();
  if (run.cancelled) ed._say(tr('Test abgebrochen.'), 1);
  else if (run.error) ed._say(tr('Test fehlgeschlagen: ') + run.error, 1);
  else if (!run.seen.size) ed._say(triggers.length > 1 ? tr('Test beendet, aber kein Zweig ausgeführt: Bei mehreren Auslösern kann der Test keinen auswählen.') : tr('Test beendet, kein Baustein ausgeführt.'), 1);
  else ed._say(tr('Test beendet {0}', new Date().toLocaleTimeString(loc())));
  return run;
};

// ---------- Test-Vorgaben ----------
const isTrig = (n) => T[n.type] && T[n.type].cat === 'trigger';
const isCond = (n) => T[n.type] && T[n.type].cat === 'cond';
// choice: { start: Ausloeser-ID, cond: { Baustein-ID: 'yes' | 'no' } }
const testTriggers = (flow) => flow.nodes.filter((n) => isTrig(n) && flow.wires.some((w) => w.from === n.id));
const testConds = (flow) => flow.nodes.filter((n) => isCond(n) && flow.wires.some((w) => w.from === n.id) && flow.wires.some((w) => w.to === n.id));
// null: normaler Test der deployten Automation; sonst Flow-Kopie fuer die voruebergehende Test-Automation
const testPlan = (flow, choice = {}) => {
  const trigs = testTriggers(flow), want = choice.cond || {};
  const chosen = trigs.find((n) => n.id === choice.start);
  const forced = testConds(flow).some((n) => want[n.id]);
  const autos = trigs.filter((n) => !T[n.type].asSwitch && !T[n.type].asSub);
  const delays = flow.nodes.some((n) => n.type === 'act_delay');
  if (!forced && !delays && autos.length <= 1 && (!chosen || trigs.length <= 1)) return null;
  const start = chosen || trigs[0];
  const copy = JSON.parse(JSON.stringify(flow));
  copy.nodes = copy.nodes.filter((n) => !isTrig(n) || (start && n.id === start.id));
  copy.wires = copy.wires.filter((w) => copy.nodes.some((n) => n.id === w.from) && copy.nodes.some((n) => n.id === w.to));
  copy.nodes.forEach((n) => {
    if (start && n.id === start.id) { const c = n.cfg || {}; delete c.days; delete c.title_filter; }
    if (isCond(n) && want[n.id]) { n.type = 'cond_template'; n.cfg = { template: want[n.id] === 'yes' ? '{{ true }}' : '{{ false }}' }; }
  });
  return { flow: copy, start: start && start.id };
};
// Verzoegerungen in der Test-Automation: warten auf Zeitablauf ODER auf den Knopf „Weiter“
const skippable = (steps, event) => (Array.isArray(steps) ? steps.map((x) => skippable(x, event))
  : !steps || typeof steps !== 'object' ? steps
  : steps.delay !== undefined ? { wait_for_trigger: [{ trigger: 'event', event_type: event }], timeout: steps.delay, continue_on_timeout: true }
  : Object.fromEntries(Object.entries(steps).map(([k, v]) => [k, skippable(v, event)])));
const testSteps = (r) => (r.automation ? r.automation.actions : r.switches.length ? r.switches[0].onScript.cfg.sequence : r.subs[0].cfg.sequence);
if (typeof window !== 'undefined') window.FlowCraftTest = { testPlan, testSteps, skippable };

// ---------- Aufraeumen ----------
const arrange = (ed) => {
  const f = ed._flow; if (!f || !f.nodes.length) return;
  ed._snapshot();
  const depth = new Map(f.nodes.map((n) => [n.id, 0]));
  const blocks = f.nodes.filter((n) => !isNote(n));
  const frames = f.nodes.filter(isNote).map((n) => ({ n, box: noteBox(n) })).filter((k) => k.box.frame)
    .map((k) => ({ ...k, members: blocks.filter((m) => inside(m, k.n, k.box)) })).filter((k) => k.members.length);
  for (let i = 0; i < f.nodes.length; i++) f.wires.forEach((w) => { if (depth.has(w.from) && depth.has(w.to)) depth.set(w.to, Math.max(depth.get(w.to), Math.min(f.nodes.length - 1, depth.get(w.from) + 1))); });
  const cols = [];
  blocks.forEach((n) => (cols[depth.get(n.id)] = cols[depth.get(n.id)] || []).push(n));
  const byId = new Map(f.nodes.map((n) => [n.id, n]));
  cols.filter(Boolean).forEach((col, x) => {
    const want = new Map(col.map((n) => {
      const ins = f.wires.filter((w) => w.to === n.id && byId.has(w.from));
      const y = ins.length ? ins.reduce((a, w) => a + ed._outPos(byId.get(w.from), w.out || 0)[1], 0) / ins.length - nh(n) / 2 : (x === 0 && T[n.type] && T[n.type].cat === 'trigger' ? n.y : 1e6 + n.y);
      return [n.id, y];
    }));
    col.sort((a, b) => want.get(a.id) - want.get(b.id));
    let free = 40;
    col.forEach((n) => {
      const w = want.get(n.id);
      n.x = 40 + x * (NW + 80);
      n.y = x === 0 || w >= 1e6 ? free : Math.max(free, Math.round(w / 10) * 10);
      free = Math.ceil((n.y + nh(n) + 30) / 10) * 10;
    });
  });
  const top = frames.reduce((a, k) => Math.max(a, k.box.head + 10), 0);
  if (top) blocks.forEach((n) => { n.y += Math.ceil(top / 10) * 10; });
  frames.forEach(({ n, box, members }) => {
    n.x = Math.max(0, Math.min(...members.map((m) => m.x)) - 20);
    n.y = Math.max(0, Math.min(...members.map((m) => m.y)) - box.head - 10);
    n.cfg.w = Math.max(...members.map((m) => m.x + NW)) + 20 - n.x;
    n.cfg.h = Math.max(...members.map((m) => m.y + nh(m))) + 20 - n.y;
  });
  ed._save(); ed._render();
};
// liegt die Mitte von m innerhalb des Rahmens?
const inside = (m, fr, box) => { const b = boxOf(m), cx = m.x + b.w / 2, cy = m.y + b.h / 2; return cx > fr.x && cx < fr.x + box.w && cy > fr.y && cy < fr.y + box.h; };

// ---------- Zoom ----------
const size = (ed) => {
  const f = ed._flow;
  return (f ? f.nodes : []).reduce((a, n) => [Math.max(a[0], n.x + boxOf(n).w), Math.max(a[1], n.y + boxOf(n).h)], [0, 0]);
};
const applyZoom = (ed) => {
  const svg = ed._el.svg, z = ed._z || 1, [mx, my] = size(ed);
  const w = Math.max(2400, mx + 300), h = Math.max(1400, my + 300);
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.setAttribute('width', w * z);
  svg.setAttribute('height', h * z);
  const lab = ed.querySelector('#bZoom'); if (lab) lab.textContent = Math.round(z * 100) + '%';
};
const setZoom = (ed, z) => {
  ed._z = Math.max(0.25, Math.min(1.5, Math.round(z * 100) / 100));
  try { localStorage.setItem(ZOOM_KEY, ed._z); } catch (e) { /* ignore */ }
  applyZoom(ed);
};

const paint = (ed) => {
  const run = ed._run, f = ed._flow, svg = ed._el.svg;
  if (!run || !f || run.flow !== f.id) return;
  svg.querySelectorAll('g.node:not(.note)').forEach((g) => {
    const id = g.getAttribute('data-id'), r = g.querySelector('rect.body');
    if (run.cur && run.cur.has(id)) {
      g.classList.add('active', 'live');
      const n = f.nodes.find((x) => x.id === id);
      if (n && n.type === 'act_delay') g.insertAdjacentHTML('beforeend', `<text class="wait" x="0" y="-7">⏳ ${tr('noch {0}', delayLeft(n, run.cur.get(id), Date.now()))}</text>`);
      return;
    }
    if (!run.seen.has(id)) { g.style.opacity = run.live ? '.55' : '.35'; return; }
    const stopped = !run.live && f.wires.some((w) => w.from === id) && !f.wires.some((w) => w.from === id && run.seen.has(w.to));
    Object.assign(r.style, { stroke: stopped ? '#ff9800' : '#00e676', strokeWidth: '5' });
  });
  svg.querySelectorAll('path.wire').forEach((p) => {
    const w = f.wires[Number(p.getAttribute('data-wire'))]; if (!w) return;
    if (run.seen.has(w.from) && run.seen.has(w.to)) Object.assign(p.style, { stroke: '#00e676', strokeWidth: '5' });
    else p.style.opacity = run.live ? '.55' : '.2';
  });
};


class FlowCraftEditor extends HTMLElement {
  constructor() {
    super();
    this._flows = []; this._cur = null; this._sel = null; this._drag = null; this._conn = null; this._timer = null;
    this._allowedIds = undefined;
    this._registry = null;
    this._allPlatforms = [];
    this._selectedPlatforms = null;
    this._selSet = new Set();
    this._band = null;
    this._clipboard = null;
    this._undoStacks = {};
    this._registryUnsubs = [];
    this._registryReloadTimer = null;
  }
  setConfig(c) { this._config = c || {}; }
  getCardSize() { return 12; }
  set hass(h) {
    const first = !this._hass;
    const prev = this._hass;
    this._hass = h;
    if (first) { setLanguage((h.locale && h.locale.language) || h.language); this._build(); this._load(); this._loadIntegrationsData(); this._subscribeRegistry(); this._loadCloud(); }
    else {
      const f = this._flow;
      if (f) {
        const ids = f.nodes.flatMap((n) => multiOf(n) || [nhEntity(n)]).filter(Boolean);
        const changed = ids.some((id) => {
          const a = prev && prev.states[id], b = h.states[id];
          return (a ? a.state : undefined) !== (b ? b.state : undefined);
        });
        if (changed) this._render();
      }
    }
    this._checkVersion();
    if (this._el && !first && Date.now() - (this._palAt || 0) > 5000) { this._palAt = Date.now(); if (this._availSig() !== this._paletteSig) this._renderPalette(); }
    if (this._el && Date.now() - (this._infoAt || 0) > 5000) this._updInfo();
  }
  get _flow() { return this._flows.find((f) => f.id === this._cur); }
  _sig(f) { return JSON.stringify([f.name, !!f.enabled, f.nodes.filter((n) => !isNote(n)).map((n) => [n.id, n.type, Object.fromEntries(Object.entries(n.cfg || {}).filter(([k]) => k[0] !== '_' && k !== 'test' && k !== 'testStart'))]), f.wires]); }
  _missing(n) {
    const t = T[n.type], c = n.cfg || {}, out = [];
    if (!t || !this._hass) return out;
    for (const fl of t.fields) {
      if (fl.t !== 'entity' && fl.t !== 'entities') continue;
      for (const id of [].concat(c[fl.k] || [])) if (id && !this._hass.states[id]) out.push(id);
    }
    return out;
  }
  _updInfo() {
    const f = this._flow, el = this._el && this._el.info;
    this._infoAt = Date.now();
    if (!el) return;
    if (!f) { el.textContent = ''; return; }
    const parts = [];
    let cls = 'info';
    if (!f.deployedSig) parts.push(tr('noch nicht deployt'));
    else if (f.deployedSig !== this._sig(f)) { parts.push(tr('● ungedeployte Änderungen')); cls += ' dirty'; }
    else parts.push(tr('✔ deployt') + (f.deployedAt ? ' ' + new Date(f.deployedAt).toLocaleString(loc(), { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : ''));
    const ac = this._autoCache;
    let st = ac && ac.fid === f.id && this._hass.states[ac.ent];
    if (!st) {
      st = Object.values(this._hass.states).find((s) => s.entity_id.startsWith('automation.') && s.attributes.id === 'flowcraft_' + f.id);
      this._autoCache = st ? { fid: f.id, ent: st.entity_id } : null;
    }
    if (st && st.attributes.last_triggered) parts.push(tr('zuletzt ausgelöst ') + new Date(st.attributes.last_triggered).toLocaleString(loc(), { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }));
    const miss = f.nodes.reduce((a, n) => a + this._missing(n).length, 0);
    if (miss) { parts.push(tr('⚠ {0} fehlende Entität(en)', miss)); cls += tr(' warn'); }
    const need = !f.deployedSig || f.deployedSig !== this._sig(f);
    const db = this.querySelector('#bDeploy');
    if (db) { const col = need ? '#c62828' : '#2e7d32'; db.style.background = col; db.style.borderColor = col; db.style.color = '#fff'; db.classList.toggle('fe-blink', need); db.title = need ? tr('Deploy erforderlich (neu oder geändert)') : tr('Kein Deploy erforderlich - alles aktuell'); }
    el.className = cls; el.textContent = parts.join(' · ');
  }
  _export() {
    const f = this._flow; if (!f) return;
    const copy = JSON.parse(JSON.stringify(f));
    delete copy.deployedAt; delete copy.deployedSig; delete copy.deployedSwitchHelpers; delete copy.deployedSubs; delete copy.deployedAlexaV2;
    copy.nodes.forEach((n) => { if (n.cfg) delete n.cfg._helperEntity; });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ flowEditor: VERSION, flow: copy }, null, 2)], { type: 'application/json' }));
    a.download = (f.name || 'flow').replace(/[^\w\-]+/g, '_') + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    this._say(tr('Flow exportiert'));
  }
  async _import(file) {
    try {
      const j = JSON.parse(await file.text()), src = j && (j.flow || j);
      if (!src || !Array.isArray(src.nodes) || !Array.isArray(src.wires)) throw new Error(tr('keine gültige Flow-Datei'));
      const nodes = src.nodes.filter((n) => T[n.type]);
      const ids = new Set(nodes.map((n) => n.id));
      const f = { id: 'f' + Date.now().toString(36), name: (src.name || 'Import') + ' (Import)', enabled: false, seq: src.seq || nodes.length + 5, nodes, wires: src.wires.filter((w) => ids.has(w.from) && ids.has(w.to)) };
      f.nodes.forEach((n) => { if (n.cfg) delete n.cfg._helperEntity; });
      this._flows.push(f); this._cur = f.id; this._sel = null; this._selSet = new Set();
      this._refresh(); this._save();
      this._say(tr('Flow importiert ({0} Nodes, nicht aktiv - bitte prüfen und deployen)', nodes.length));
    } catch (e) { this._say(tr('Import fehlgeschlagen: ') + (e.message || e), 1); }
  }
  _checkVersion() {
    const s = this._hass.states[VERSION_ENTITY];
    const latest = s && String(s.state || '').trim();
    if (!latest || latest === VERSION) return;
    let seen = '';
    try { seen = sessionStorage.getItem(VERSION_SEEN_KEY) || ''; } catch (e) {}
    if (seen === latest) return;
    try { sessionStorage.setItem(VERSION_SEEN_KEY, latest); } catch (e) {}
    location.reload();
  }
  _build() {
    this.innerHTML = `<ha-card><style>${CSS}</style><div class="fe">
      <div class="bar">
        ${LOGO}
        <select id="flowSel"></select>
        <button id="bNew">+ Neuer Flow</button>
        <input id="fName" placeholder="Flow-Name">
        <label><input type="checkbox" id="fEn"> aktiv</label>
        <button id="bDeploy" class="pri">Deploy</button>
        <button id="bTest" title="Führt die deployte Automation dieses einen Flows einmal aus (inkl. Falls/Dann-Prüfung mit den aktuellen echten Werten) - ohne extra Helfer, einfach zum Debuggen">▶ Test</button>
        <button id="bSim" title="Prüft alle Bedingungen dieses Flows mit den aktuellen Werten und zeigt Schritt für Schritt, was passieren würde - OHNE Geräte tatsächlich zu schalten">🔍 Simulieren</button>
        <button id="bPrev">Vorschau</button>
        <button id="bDel">Flow löschen</button>
        <button id="bRun" title="Zeigt, welchen Weg der Flow zuletzt genommen hat (grün = durchlaufen, orange = hier war Schluss)">🕘 Letzter Lauf</button>
        <button id="bOut" title="Verkleinern (auch Strg + Mausrad)">−</button>
        <button id="bZoom" title="Zurück auf 100 %">100%</button>
        <button id="bIn" title="Vergrössern (auch Strg + Mausrad)">+</button>
        <button id="bFit" title="Ganzen Flow anzeigen">⛶ Alles</button>
        <button id="bArr" title="Bausteine in sauberen Reihen anordnen (mit Rückgängig widerrufbar)">🧹 Aufräumen</button>
        <button id="bInt" title="Welche Integrationen bei der Geräteauswahl berücksichtigt werden">⚙ Integrationen</button>
        <button id="bCopy" title="Ausgewählte Nodes kopieren (Strg+C)">⧉ Kopieren</button>
        <button id="bPaste" title="Einfügen (Strg+V)">📋 Einfügen</button>
        <button id="bUndo" title="Rückgängig (Strg+Z)">↶ Rückgängig</button>
        <button id="bExp" title="Diesen Flow als JSON-Datei sichern">⬇ Export</button>
        <button id="bImp" title="Flow aus JSON-Datei laden">⬆ Import</button>
        <input type="file" id="fImp" accept=".json,application/json" hidden>
        <span class="info" id="flowInfo"></span>
        <span class="status" id="status"></span>
        <span class="ver" title="Kartenversion">v${VERSION}</span>
      </div>
      <div class="main"><div class="pal" id="pal"></div>
        <div class="cv" id="cv" tabindex="0"><svg id="svg" width="2400" height="1400"></svg></div>
        <div class="ins" id="ins"></div></div>
      <pre id="prev" hidden></pre></div></ha-card>`;
    translateDom(this);
    const q = (id) => this.querySelector('#' + id);
    this._el = { sel: q('flowSel'), name: q('fName'), en: q('fEn'), pal: q('pal'), cv: q('cv'), svg: q('svg'), ins: q('ins'), prev: q('prev'), status: q('status'), info: q('flowInfo') };
    this._renderPalette();
    this._el.pal.addEventListener('click', (e) => { const b = e.target.closest('[data-add]'); if (b) this._addNode(b.dataset.add); });
    q('bNew').onclick = () => { const f = { id: 'f' + Date.now().toString(36), name: tr('Neuer Flow'), enabled: true, seq: 0, nodes: [], wires: [] }; this._flows.push(f); this._cur = f.id; this._sel = null; this._selSet = new Set(); this._refresh(); this._save(); };
    q('bDel').onclick = () => this._deleteFlow();
    q('bDeploy').onclick = () => this._deploy();
    q('bTest').onclick = () => this._testRun();
    q('bSim').onclick = () => this._simulate();
    q('bPrev').onclick = () => this._preview();
    q('bInt').onclick = () => this._openIntegrationsDialog();
    q('bCopy').onclick = () => this._copy();
    q('bPaste').onclick = () => this._paste();
    q('bUndo').onclick = () => this._undo();
    q('bRun').onclick = () => this._toggleRun();
    try { this._z = Number(localStorage.getItem(ZOOM_KEY)) || 1; } catch (e) { this._z = 1; }
    q('bOut').onclick = () => setZoom(this, (this._z || 1) - 0.1);
    q('bZoom').onclick = () => setZoom(this, 1);
    q('bIn').onclick = () => setZoom(this, (this._z || 1) + 0.1);
    q('bFit').onclick = () => {
      const cv = this._el.cv, [mx, my] = size(this);
      if (!mx) return;
      setZoom(this, Math.min(1, cv.clientWidth / (mx + 30), cv.clientHeight / (my + 30)));
      cv.scrollLeft = 0; cv.scrollTop = 0;
    };
    q('bArr').onclick = () => arrange(this);
    q('cv').addEventListener('wheel', (e) => { if (!e.ctrlKey) return; e.preventDefault(); setZoom(this, (this._z || 1) * (e.deltaY < 0 ? 1.1 : 0.9)); }, { passive: false });
    q('bExp').onclick = () => this._export();
    q('bImp').onclick = () => q('fImp').click();
    q('fImp').onchange = (e) => { const file = e.target.files && e.target.files[0]; e.target.value = ''; if (file) this._import(file); };
    this._el.sel.onchange = () => { this._cur = this._el.sel.value; this._sel = null; this._selSet = new Set(); this._refresh(); };
    this._el.name.oninput = () => { this._flow.name = this._el.name.value; this._save(); this._fillSelect(); this._updInfo(); };
    this._el.en.onchange = () => { this._flow.enabled = this._el.en.checked; this._save(); this._updInfo(); };
    this._el.svg.addEventListener('pointerdown', (e) => this._down(e));
    window.addEventListener('pointermove', (this._mv = (e) => this._move(e)));
    window.addEventListener('pointerup', (this._up = (e) => this._end(e)));
    window.addEventListener('keydown', (this._key = (e) => this._onKey(e)));
    this._el.cv.addEventListener('keydown', (e) => { if ((e.key === 'Delete' || e.key === 'Backspace') && this._selSet.size) this._removeSelected(); });
    this._el.ins.addEventListener('input', (e) => this._field(e));
    this._el.ins.addEventListener('change', (e) => this._field(e));
    this._el.ins.addEventListener('focusin', (e) => { if (e.target.matches('[data-k],[data-day],[data-devop],[data-devbri]')) this._snapshot(); });
    this._el.ins.addEventListener('click', (e) => { const rm = e.target.closest('[data-rmk]'); if (rm) { this._snapshot(); const n = this._flow.nodes.find((k) => k.id === this._sel); const arr = n && n.cfg[rm.dataset.rmk]; if (arr) { const ri = Number(rm.dataset.i), gone = arr.splice(ri, 1)[0]; if (n.cfg.dev && gone) delete n.cfg.dev[gone]; if (T[n.type] && T[n.type].multi) { const fw = this._flow; fw.wires = fw.wires.filter((w) => !(w.from === n.id && (w.out || 0) === ri + 1)); fw.wires.forEach((w) => { if (w.from === n.id && (w.out || 0) > ri + 1) w.out = w.out - 1; }); } this._save(); this._render(); this._renderIns(); } return; } if (e.target.id === 'delNode') { if (this._selSet.size > 1) this._removeSelected(); else this._removeNode(this._sel); } });
  }
  disconnectedCallback() {
    window.removeEventListener('pointermove', this._mv); window.removeEventListener('pointerup', this._up); window.removeEventListener('keydown', this._key);
    clearTimeout(this._registryReloadTimer);
    this._registryUnsubs.forEach((unsub) => { try { unsub(); } catch (e) {} });
    this._registryUnsubs = [];
  }
  _subscribeRegistry() {
    if (typeof this._hass.connection?.subscribeEvents !== 'function') return;
    const reload = () => {
      clearTimeout(this._registryReloadTimer);
      this._registryReloadTimer = setTimeout(() => this._loadIntegrationsData(), 1000);
    };
    for (const ev of ['entity_registry_updated', 'device_registry_updated', 'area_registry_updated']) {
      this._hass.connection.subscribeEvents(reload, ev)
        .then((unsub) => this._registryUnsubs.push(unsub))
        .catch(() => {});
    }
  }
  _onKey(e) {
    const typing = ['INPUT', 'SELECT', 'TEXTAREA'].includes((e.target && e.target.tagName) || '');
    const meta = e.ctrlKey || e.metaKey;
    if (meta && e.key.toLowerCase() === 'z' && !e.shiftKey && !typing) { e.preventDefault(); this._undo(); return; }
    if (meta && e.key.toLowerCase() === 'c' && !typing) { e.preventDefault(); this._copy(); return; }
    if (meta && e.key.toLowerCase() === 'v' && !typing) { e.preventDefault(); this._paste(); return; }
  }
  // Flows liegen fuer alle Admins gemeinsam in HA (frontend/*_system_data).
  // Aeltere HA-Versionen ohne diesen Speicher: wie bisher je Benutzer.
  _isAdmin() { return !!(this._hass.user && this._hass.user.is_admin); }
  async _readStore(type) { const r = await this._hass.callWS({ type, key: STORE_KEY }); return (r && r.value) || null; }
  async _load() {
    let shared = null, user = null, userOk = true;
    this._shared = false;
    try { shared = await this._readStore('frontend/get_system_data'); this._shared = true; } catch (e) {}
    try { user = await this._readStore('frontend/get_user_data'); } catch (e) { userOk = false; }
    let own = user && user.flows;
    if (!own && !(user && user.moved)) { try { own = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch (e) {} }
    let flows = own;
    if (this._shared) {
      flows = shared && shared.flows;
      // einmalige Uebernahme der eigenen Flows in den gemeinsamen Speicher
      if (this._isAdmin() && userOk && !(user && user.moved)) {
        const ids = new Set((flows || []).map((f) => f.id));
        const add = (own || []).filter((f) => !ids.has(f.id));
        try {
          if (add.length) { flows = [...(flows || []), ...add]; await this._hass.callWS({ type: 'frontend/set_system_data', key: STORE_KEY, value: { flows } }); }
          await this._hass.callWS({ type: 'frontend/set_user_data', key: STORE_KEY, value: { flows: own || [], moved: true } });
        } catch (e) { this._say(tr('Speichern fehlgeschlagen: ') + (e.message || e), 1); }
      }
      if (!flows && !this._isAdmin()) flows = own;
    }
    this._base = new Map((flows || []).map((f) => [f.id, JSON.stringify(f)]));
    this._flows = flows && flows.length ? flows : [sampleFlow()];
    let removed = 0;
    for (const f of this._flows) {
      if (!Array.isArray(f.nodes)) continue;
      const before = f.nodes.length;
      f.nodes = f.nodes.filter((n) => !!T[n.type]);
      removed += before - f.nodes.length;
      const ids = new Set(f.nodes.map((n) => n.id));
      if (Array.isArray(f.wires)) f.wires = f.wires.filter((w) => ids.has(w.from) && ids.has(w.to));
    }
    if (removed) { this._save(); this._say(tr('{0} veraltete(r) Node(s) mit unbekanntem Typ entfernt (z.B. ein gelöschter Baustein) - Flow repariert.', removed), 1); }
    this._cur = this._flows[0].id;
    this._refresh();
  }
  // Aenderungen anderer Admins uebernehmen: nur selbst geaenderte Flows ueberschreiben
  _merge(remote) {
    const theirs = new Map(remote.map((f) => [f.id, f])), mine = new Set(this._flows.map((f) => f.id)), out = [];
    let changed = false;
    for (const f of this._flows) {
      const base = this._base.get(f.id), r = theirs.get(f.id);
      if (base === undefined || JSON.stringify(f) !== base) { out.push(f); continue; }
      if (!r) { changed = true; continue; } // von anderen geloescht
      if (JSON.stringify(r) !== base) { out.push(r); changed = true; } else out.push(f);
    }
    for (const r of remote) if (!mine.has(r.id) && !this._base.has(r.id)) { out.push(r); changed = true; }
    if (!out.length) out.push({ id: 'f' + Date.now().toString(36), name: tr('Neuer Flow'), enabled: true, seq: 0, nodes: [], wires: [] });
    this._flows = out;
    if (!out.some((f) => f.id === this._cur)) { this._cur = out[0].id; this._sel = null; this._selSet = new Set(); }
    return changed;
  }
  async _persist() {
    if (!this._shared) {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(this._flows)); } catch (e) {}
      await this._hass.callWS({ type: 'frontend/set_user_data', key: STORE_KEY, value: { flows: this._flows } });
      return;
    }
    if (!this._isAdmin()) { this._say(tr('Nur Administratoren können Flows speichern.'), 1); return; }
    const remote = await this._readStore('frontend/get_system_data');
    const changed = remote && remote.flows ? this._merge(remote.flows) : false;
    const sent = this._flows.map((f) => [f.id, JSON.stringify(f)]);
    await this._hass.callWS({ type: 'frontend/set_system_data', key: STORE_KEY, value: { flows: this._flows } });
    this._base = new Map(sent);
    if (changed) this._refresh();
  }
  _save() {
    clearTimeout(this._timer);
    this._timer = setTimeout(() => {
      this._saving = (this._saving || Promise.resolve())
        .then(() => this._persist())
        .catch((e) => this._say(tr('Speichern fehlgeschlagen: ') + (e.message || e), 1));
    }, 500);
  }
  _say(t, err) { this._el.status.textContent = t; this._el.status.className = 'status' + (err ? ' err' : ''); }
  async _loadIntegrationsData() {
    try {
      this._registry = await this._hass.callWS({ type: 'config/entity_registry/list' });
    } catch (e) {
      this._registry = null;
    }
    let deviceReg = null;
    try {
      deviceReg = await this._hass.callWS({ type: 'config/device_registry/list' });
    } catch (e) {}
    let areaReg = null;
    try {
      areaReg = await this._hass.callWS({ type: 'config/area_registry/list' });
    } catch (e) {}
    const devById = {};
    if (deviceReg) for (const d of deviceReg) devById[d.id] = d;
    const areaById = {};
    if (areaReg) for (const a of areaReg) areaById[a.area_id] = a;
    this._entityMeta = {};
    if (this._registry) {
      for (const e of this._registry) {
        const dev = e.device_id && devById[e.device_id];
        const areaId = e.area_id || (dev && dev.area_id);
        const area = areaId && areaById[areaId] ? areaById[areaId].name : null;
        this._entityMeta[e.entity_id] = { platform: e.platform, manufacturer: dev && dev.manufacturer, model: dev && dev.model, area };
      }
    }
    const counts = {};
    if (this._registry) for (const e of this._registry) { if (e.platform) counts[e.platform] = (counts[e.platform] || 0) + 1; }
    this._allPlatforms = Object.entries(counts).map(([id, count]) => ({ id, count })).sort((a, b) => a.id.localeCompare(b.id, 'de'));
    await this._loadPlatformSelection();
    this._recomputeAllowed();
    this._renderPalette();
    this._renderIns();
  }
  _areaLabel(id) {
    const m = this._entityMeta && this._entityMeta[id];
    return (m && m.area) || '';
  }
  _integrationLabel(id) {
    const m = this._entityMeta && this._entityMeta[id];
    if (!m) return '';
    return m.manufacturer || m.platform || '';
  }
  async _loadPlatformSelection() {
    let sel = null;
    try { const r = await this._hass.callWS({ type: 'frontend/get_user_data', key: PLATFORMS_KEY }); sel = r && r.value && r.value.platforms; } catch (e) {}
    if (!sel) { try { sel = JSON.parse(localStorage.getItem(PLATFORMS_KEY) || 'null'); } catch (e) {} }
    if (!sel) {
      const present = new Set(this._allPlatforms.map((p) => p.id));
      sel = DEFAULT_PLATFORMS.filter((p) => present.has(p));
    }
    this._selectedPlatforms = new Set(sel);
  }
  _savePlatforms() {
    const platforms = Array.from(this._selectedPlatforms);
    try { localStorage.setItem(PLATFORMS_KEY, JSON.stringify(platforms)); } catch (e) {}
    this._hass.callWS({ type: 'frontend/set_user_data', key: PLATFORMS_KEY, value: { platforms } }).catch(() => {});
  }
  _recomputeAllowed() {
    if (!this._registry || !this._selectedPlatforms) { this._allowedIds = null; return; }
    this._allowedIds = new Set(this._registry.filter((e) => this._selectedPlatforms.has(e.platform)).map((e) => e.entity_id));
  }
  _notifyServices() {
    const all = (this._hass.services && this._hass.services.notify) ? Object.keys(this._hass.services.notify) : [];
    return all.filter((x) => x !== 'notify' && x !== 'persistent_notification' && x !== 'send_message').sort();
  }
  _typeAvailable(type) {
    const t = T[type];
    if (!t || !Array.isArray(t.fields)) return true;
    if (t.asSwitch && !this._alexa) return false; // braucht Home Assistant Cloud mit aktiviertem Alexa
    for (const f of t.fields) {
      if (!f.r) continue;
      if (f.t === 'notify_service' && !this._notifyServices().length) return false;
      if (f.t !== 'entity' && f.t !== 'entities') continue;
      if (f.d && f.d.length && !domainHasEntity(this._hass, f.d, f.dc)) return false;
    }
    return true;
  }
  _availSig() { return Object.keys(T).filter((k) => this._typeAvailable(k)).join(); }
  async _loadCloud() {
    let ok = false;
    try { const r = await this._hass.callWS({ type: 'cloud/status' }); ok = !!(r && r.logged_in && r.prefs && r.prefs.alexa_enabled); } catch (e) {}
    this._alexa = ok;
    if (this._el) this._renderPalette();
  }
  // Einstellungen ausblenden, die das gewaehlte Geraet nicht kann
  _fieldVisible(fl, c) {
    const ids = [].concat(c.entity || [], c.entities || []);
    if (fl.k === 'brightness') return ids.some((id) => dom(id) === 'light');
    if (fl.k === 'position') return ids.some((id) => this._supports(id, 4));
    return true;
  }
  _supports(id, bit) {
    const x = this._hass.states[id];
    return !!(x && ((x.attributes || {}).supported_features & bit));
  }
  _fieldOptions(fl, c, v) {
    if (fl.evFrom) return this._evOptions(c[fl.evFrom], v, fl.o);
    if (fl.k !== 'op' || dom(c.entity) !== 'cover') return fl.o;
    const need = { open_cover: 1, close_cover: 2, set_cover_position: 4, stop_cover: 8 };
    if (!this._hass.states[c.entity]) return fl.o;
    return fl.o.filter(([val]) => !need[val] || val === v || this._supports(c.entity, need[val]));
  }
  _renderPalette() {
    const groups = { note: tr('Notiz'), trigger: tr('Auslöser (Wenn)'), cond: tr('Bedingung (Falls)'), action: tr('Aktion (Dann)') };
    this._paletteSig = this._availSig();
    this._el.pal.innerHTML = Object.entries(groups).map(([cat, title]) => {
      const list = Object.entries(T).filter(([k, t]) => t.cat === cat && this._typeAvailable(k));
      return list.length ? `<h4>${title}</h4>` + list.map(([k, t]) => `<button data-add="${k}" style="border-left-color:${t.color}">${t.icon} ${esc(t.label)}</button>`).join('') : '';
    }).join('');
  }
  _openIntegrationsDialog() {
    const sel = this._selectedPlatforms || new Set();
    const rows = this._allPlatforms.length
      ? this._allPlatforms.map((p) => `<label class="modrow" data-name="${esc(p.id.toLowerCase())}"><input type="checkbox" data-platform="${esc(p.id)}"${sel.has(p.id) ? ' checked' : ''}> ${esc(p.id)} <span class="cnt">(${p.count})</span></label>`).join('')
      : '<p style="opacity:.7">' + tr('Keine Integrationen gefunden (Entity-Registry konnte nicht geladen werden, es werden derzeit alle Entitäten angezeigt).') + '</p>';
    const searchHtml = this._allPlatforms.length
      ? '<input type="text" id="intSearch" placeholder="' + tr('Integration suchen …') + '" style="width:100%;box-sizing:border-box;margin:6px 0 4px">'
      : '';
    const wrap = document.createElement('div');
    wrap.className = 'fe-modal-backdrop';
    wrap.innerHTML = `<div class="fe-modal">
      <h3>${tr("Integrationen für Geräteauswahl")}</h3>
      <p style="opacity:.75;font-size:.9em;margin-top:-4px">${tr("Nur Entitäten der hier angehakten Integrationen werden in den Auswahlfeldern (Bewegungsmelder, Gerät schalten, usw.) angeboten.")}</p>
      ${searchHtml}
      <div class="modlist">${rows}</div>
      <div class="modbtns"><button id="modClear">${tr("Alle löschen")}</button><button id="modCancel">${tr("Abbrechen")}</button><button id="modApply" class="pri">${tr("Übernehmen")}</button></div>
    </div>`;
    this.querySelector('.fe').appendChild(wrap);
    wrap.querySelector('#modCancel').onclick = () => wrap.remove();
    wrap.addEventListener('click', (e) => { if (e.target === wrap) wrap.remove(); });
    const clearBtn = wrap.querySelector('#modClear');
    if (clearBtn) clearBtn.onclick = () => { Array.from(wrap.querySelectorAll('[data-platform]')).forEach((i) => { i.checked = false; }); };
    const searchInput = wrap.querySelector('#intSearch');
    if (searchInput) {
      searchInput.oninput = () => {
        const q = searchInput.value.trim().toLowerCase();
        wrap.querySelectorAll('.modrow').forEach((row) => {
          row.style.display = !q || (row.dataset.name || '').includes(q) ? '' : 'none';
        });
      };
      searchInput.focus();
    }
    const applyBtn = wrap.querySelector('#modApply');
    if (applyBtn) applyBtn.onclick = () => {
      const checked = Array.from(wrap.querySelectorAll('[data-platform]')).filter((i) => i.checked).map((i) => i.dataset.platform);
      this._selectedPlatforms = new Set(checked);
      this._savePlatforms();
      this._recomputeAllowed();
      this._renderIns();
      wrap.remove();
    };
  }
  _snapshot() {
    const f = this._flow; if (!f) return;
    const st = this._undoStacks[f.id] || (this._undoStacks[f.id] = []);
    st.push(JSON.stringify({ nodes: f.nodes, wires: f.wires }));
    if (st.length > 50) st.shift();
  }
  _undo() {
    const f = this._flow; if (!f) return;
    const st = this._undoStacks[f.id];
    if (!st || !st.length) { this._say(tr('Nichts zum Rückgängigmachen')); return; }
    const snap = JSON.parse(st.pop());
    f.nodes = snap.nodes; f.wires = snap.wires;
    this._sel = null; this._selSet = new Set();
    this._save(); this._render(); this._renderIns();
    this._say(tr('Rückgängig gemacht'));
  }
  _copy() {
    const f = this._flow; if (!f || !this._selSet.size) return;
    const ids = this._selSet;
    const nodes = f.nodes.filter((n) => ids.has(n.id)).map((n) => JSON.parse(JSON.stringify(n)));
    if (!nodes.length) return;
    const wires = f.wires.filter((w) => ids.has(w.from) && ids.has(w.to)).map((w) => ({ ...w }));
    this._clipboard = { nodes, wires };
    this._say(tr('{0} Node(s) kopiert', nodes.length));
  }
  _paste() {
    const f = this._flow; if (!f || !this._clipboard || !this._clipboard.nodes.length) return;
    this._snapshot();
    const idMap = {};
    const newNodes = this._clipboard.nodes.map((n) => {
      f.seq = (f.seq || 0) + 1;
      const nid = 'n' + f.seq;
      idMap[n.id] = nid;
      return { ...n, id: nid, x: n.x + 30, y: n.y + 30, cfg: JSON.parse(JSON.stringify(n.cfg || {})) };
    });
    const newWires = this._clipboard.wires.map((w) => ({ from: idMap[w.from], out: w.out, to: idMap[w.to] })).filter((w) => w.from && w.to);
    f.nodes.push(...newNodes);
    f.wires.push(...newWires);
    this._selSet = new Set(newNodes.map((n) => n.id));
    this._sel = newNodes.length === 1 ? newNodes[0].id : null;
    this._save(); this._render(); this._renderIns();
    this._say(tr('{0} Node(s) eingefügt', newNodes.length));
  }
  _fillSelect() { this._el.sel.innerHTML = this._flows.map((f) => `<option value="${esc(f.id)}"${f.id === this._cur ? ' selected' : ''}>${esc(f.name || f.id)}</option>`).join(''); }
  _refresh() {
    this._fillSelect();
    const f = this._flow;
    this._el.name.value = f ? f.name : ''; this._el.en.checked = !!(f && f.enabled);
    this._el.prev.hidden = true;
    this._activeNodeId = null; this._activePrevId = null;
    this._render(); this._renderIns();
  }
  _outPos(n, o) { const h = nh(n), t = T[n.type]; if (t && t.multi) return [n.x + NW, n.y + multiPortY(n, o)]; return [n.x + NW, n.y + (t && (t.cat === 'cond' || t.twoOut) ? [h * 0.3, h * 0.7][o] : h / 2)]; }
  _friendly(id) {
    if (!id) return '';
    const s = this._hass && this._hass.states[id];
    return s ? (s.attributes.friendly_name || id) : id;
  }
  _actValue(id) {
    if (!id) return '';
    const s = this._hass && this._hass.states[id];
    if (!s) return '';
    const LABELS = { on: 'An', off: tr('Aus'), open: tr('Offen'), closed: 'Zu', unavailable: tr('n. verf.'), unknown: 'unbekannt', home: tr('Zuhause'), not_home: tr('Abwesend') };
    const lbl = Object.prototype.hasOwnProperty.call(LABELS, s.state) ? tr(LABELS[s.state]) : s.state;
    const unit = (s.attributes && s.attributes.unit_of_measurement) || '';
    return unit ? `${lbl} ${unit}` : lbl;
  }
  _lastChg(id) {
    const s = id && this._hass && this._hass.states[id];
    const t = s && s.last_changed ? new Date(s.last_changed) : null;
    if (!t || isNaN(t)) return '';
    const hm = t.toLocaleTimeString(loc(), { hour: '2-digit', minute: '2-digit' });
    return t.toDateString() === new Date().toDateString() ? hm : t.toLocaleDateString(loc(), { day: '2-digit', month: '2-digit' }) + ' ' + hm;
  }
  _evInfo(id) {
    const s = id && this._hass && this._hass.states[id];
    if (!s || dom(id) !== 'event') return '';
    const t = new Date(s.state);
    if (isNaN(t)) return s.state === 'unknown' ? tr('noch nie') : String(s.state);
    const hm = t.toLocaleTimeString(loc(), { hour: '2-digit', minute: '2-digit' });
    const when = t.toDateString() === new Date().toDateString() ? hm : t.toLocaleDateString(loc(), { day: '2-digit', month: '2-digit' }) + ' ' + hm;
    const ty = s.attributes && s.attributes.event_type;
    return when + (ty ? ' · ' + ty : '');
  }
  _unit(id) {
    if (!id) return '';
    const s = this._hass && this._hass.states[id];
    return (s && s.attributes && s.attributes.unit_of_measurement) || '';
  }
  _platformStyle(id) {
    const m = this._entityMeta && this._entityMeta[id];
    if (!m) return null;
    if (m.manufacturer && /ikea/i.test(m.manufacturer)) return IKEA_STYLE;
    if (!m.platform) return null;
    if (PLATFORM_STYLE[m.platform]) return PLATFORM_STYLE[m.platform];
    return { color: `hsl(${hashHue(m.platform)}, 62%, 38%)`, icon: '●' };
  }
  _render() {
    const f = this._flow; if (!f) { this._el.svg.innerHTML = ''; return; }
    const byId = Object.fromEntries(f.nodes.map((n) => [n.id, n]));
    let h = '<defs><pattern id="g" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#9e9e9e" opacity=".5"/></pattern></defs><rect width="100%" height="100%" fill="url(#g)"/>';
    const boxes = f.nodes.filter((n) => T[n.type] && !isNote(n)).map((n) => [n.x, n.y, n.x + NW, n.y + nh(n)]), used = [];
    // Rahmen ganz hinten, große zuerst; kleine Notizen liegen später obenauf
    const notes = f.nodes.filter(isNote).map((n) => ({ n, box: noteBox(n) })).sort((a, b) => b.box.w * b.box.h - a.box.w * a.box.h);
    notes.filter((k) => k.box.frame).forEach((k) => { h += noteSvg(k.n, this._selSet.has(k.n.id)); });
    let top = ''; // Linien des ausgewaehlten Bausteins liegen obenauf
    f.wires.forEach((w, i) => {
      const a = byId[w.from], b = byId[w.to]; if (!a || !b) return;
      const [x1, y1] = this._outPos(a, w.out || 0);
      const activeWire = this._activeNodeId && w.to === this._activeNodeId && w.from === this._activePrevId;
      const flow = activeWire ? ' active' : this._selSet.has(w.to) ? ' in' : this._selSet.has(w.from) ? ' out' : '';
      const p = `<path class="wire${flow}" data-wire="${i}" d="${wirePath(x1, y1, b.x, b.y + nh(b) / 2, boxes, used, [w.from + ':' + (w.out || 0), w.to])}"><title>${tr("Klicken zum Löschen")}</title></path>`;
      if (flow) top += p; else h += p;
    });
    h += top;
    if (this._conn) { const a = byId[this._conn.from]; const [x1, y1] = this._outPos(a, this._conn.out); h += `<path d="${curve(x1, y1, this._conn.x, this._conn.y)}" fill="none" stroke="#ff9800" stroke-width="3" stroke-dasharray="6"/>`; }
    notes.filter((k) => !k.box.frame).forEach((k) => { h += noteSvg(k.n, this._selSet.has(k.n.id)); });
    for (const n of f.nodes) {
      const t = T[n.type]; if (!t || isNote(n)) continue;
      const hh = nh(n), gap = catGap(n), showVal = nhShowsVal(n);
      const [subL1, subL2] = subParts(t, n.cfg || {}, (id) => this._friendly(id), 33);
      const subY1 = 19 + gap, subY2 = subY1 + gap;
      const ttl = t.label.length > 28 ? t.label.slice(0, 27) + '…' : t.label;
      const isActive = n.id === this._activeNodeId;
      const miss = this._missing(n), ml = multiOf(n);
      const mlBody = (nn, list, y1, g) => {
        const c = nn.cfg || {}, op = c.op || 'turn_on';
        let b = `<text class="ns" x="10" y="${y1}">${tr("Standard")}: ${OP_LBL[op]}${op === 'turn_on' && num(c.brightness) !== undefined ? ` (${c.brightness}%)` : ''}${list.length ? '' : tr(' - noch keine Geräte')}</text>`;
        list.forEach((id, i) => {
          const y = y1 + g * (i + 1), dv = devOf(c, id);
          const al = `${OP_LBL[dv.op]}${dv.op === 'turn_on' && dom(id) === 'light' && dv.bri !== undefined ? ` ${dv.bri}%` : ''}`;
          b += `<text class="ns" x="10" y="${y}">${esc(trimLine(this._friendly(id), 17))}</text><text class="nv" text-anchor="end" x="${NW - 10}" y="${y}">${esc(al)} · ${esc(this._actValue(id) || '–')}</text>`;
        });
        return b;
      };
      h += `<g class="node${this._selSet.has(n.id) ? ' sel' : ''}${isActive ? ' active' : ''}${miss.length ? ' miss' : ''}" data-id="${n.id}" transform="translate(${n.x},${n.y})">${miss.length ? `<title>${tr("Entität nicht gefunden")}: ${esc(miss.join(', '))}</title>` : (ml && ml.length ? `<title>${esc(ml.map((id) => this._friendly(id) + ': ' + (this._actValue(id) || '–') + (this._lastChg(id) ? tr(' seit ') + this._lastChg(id) : '')).join('\n'))}</title>` : '')}
        <rect class="body" width="${NW}" height="${hh}" rx="7" fill="${t.color}"/>
        <text class="nt" x="10" y="19">${t.icon} ${esc(ttl)}</text>${ml ? mlBody(n, ml, subY1, gap) : `<text class="ns" x="10" y="${subY1}">${esc(subL1)}</text>${subL2 ? `<text class="ns" x="10" y="${subY2}">${esc(subL2)}</text>` : ''}`}`;
      if (showVal) h += `<text class="nv" x="10" y="${hh - 9}">${dom(nhEntity(n)) === 'event' ? tr('Zuletzt: ') + esc(this._evInfo(nhEntity(n)) || '–') : tr('Aktuell: ') + esc(this._actValue(nhEntity(n)) || '–') + (this._lastChg(nhEntity(n)) ? tr(' · seit ') + esc(this._lastChg(nhEntity(n))) : '')}</text>`;
      if (t.cat !== 'trigger') h += `<circle class="port" data-in="${n.id}" cx="0" cy="${hh / 2}" r="6"/>`;
      if (t.cat === 'cond' || t.twoOut) {
        const [l0, l1] = t.outLabels || [tr('Ja'), tr('Nein')];
        h += `<circle class="port" data-out="${n.id}" data-o="0" cx="${NW}" cy="${hh * 0.3}" r="6"/><circle class="port" data-out="${n.id}" data-o="1" cx="${NW}" cy="${hh * 0.7}" r="6"/><text class="plab" text-anchor="end" x="${NW - 12}" y="${hh * 0.3 + 3}">${esc(l0)}</text><text class="plab" text-anchor="end" x="${NW - 12}" y="${hh * 0.7 + 3}">${esc(l1)}</text>`;
      } else if (ml) {
        h += `<circle class="port" data-out="${n.id}" data-o="0" cx="${NW}" cy="${multiPortY(n, 0)}" r="6"/><text class="plab" text-anchor="end" x="${NW - 12}" y="${multiPortY(n, 0) + 3}">${tr("danach")}</text>`;
        ml.forEach((id, i) => { h += `<circle class="port" data-out="${n.id}" data-o="${i + 1}" cx="${NW}" cy="${multiPortY(n, i + 1)}" r="5"><title>${tr("Nur für dieses Gerät weiter")}</title></circle>`; });
      } else h += `<circle class="port" data-out="${n.id}" data-o="0" cx="${NW}" cy="${hh / 2}" r="6"/>`;
      if (miss.length) h += `<text class="wm" x="${NW - 22}" y="19">⚠️</text>`;
      h += '</g>';
    }
    if (this._band) {
      const { x0, y0, x1, y1 } = this._band;
      const bx = Math.min(x0, x1), by = Math.min(y0, y1), bw = Math.abs(x1 - x0), bh = Math.abs(y1 - y0);
      h += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" style="fill:none;stroke:#fff;stroke-width:6"/><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" style="fill:#2196f3;fill-opacity:.28;stroke:#0d47a1;stroke-width:3;stroke-dasharray:9 5"/>`;
    }
    this._el.svg.innerHTML = h;
    applyZoom(this); paint(this);
    this._updInfo();
  }
  _pt(e) { const r = this._el.cv.getBoundingClientRect(), z = this._z || 1; return [(e.clientX - r.left + this._el.cv.scrollLeft) / z, (e.clientY - r.top + this._el.cv.scrollTop) / z]; }
  _down(e) {
    const f = this._flow; if (!f) return;
    const out = e.target.closest('[data-out]'), wire = e.target.closest('[data-wire]'), node = e.target.closest('.node');
    const [x, y] = this._pt(e);
    const grip = e.target.closest('[data-rs]'), rn = grip && f.nodes.find((k) => k.id === grip.getAttribute('data-rs'));
    if (rn) {
      this._snapshot();
      const box = noteBox(rn);
      this._rs = { n: rn, dx: box.w - x, dy: box.h - y };
      this._sel = rn.id; this._selSet = new Set([rn.id]); this._render(); this._renderIns(); e.preventDefault(); return;
    }
    if (out) { this._conn = { from: out.dataset.out, out: Number(out.dataset.o), x, y }; e.preventDefault(); return; }
    if (wire) { this._snapshot(); f.wires.splice(Number(wire.dataset.wire), 1); this._save(); this._render(); return; }
    if (node) {
      const id = node.dataset.id;
      if (e.shiftKey) {
        if (this._selSet.has(id)) this._selSet.delete(id); else this._selSet.add(id);
        this._sel = this._selSet.size === 1 ? Array.from(this._selSet)[0] : null;
        this._render(); this._renderIns(); e.preventDefault(); return;
      }
      if (!this._selSet.has(id)) this._selSet = new Set([id]);
      this._sel = id;
      this._snapshot();
      const anchors = new Map();
      for (const nid of this._selSet) { const nn = f.nodes.find((k) => k.id === nid); if (nn) anchors.set(nid, { dx: x - nn.x, dy: y - nn.y }); }
      this._drag = { anchors };
      // Rahmen verschieben: alles, dessen Mitte darin liegt, wandert mit
      const fr = anchors.size === 1 && f.nodes.find((k) => k.id === id);
      if (fr && isNote(fr) && noteBox(fr).frame) {
        f.nodes.filter((m) => m !== fr && inside(m, fr, noteBox(fr))).forEach((m) => anchors.set(m.id, { dx: x - m.x, dy: y - m.y }));
        this._drag.group = true;
      }
      this._render(); this._renderIns(); this._el.cv.focus(); e.preventDefault(); return;
    }
    if (e.shiftKey) return;
    this._band = { x0: x, y0: y, x1: x, y1: y };
    if (this._run && !this._run.live) { this._run = null; this.querySelector('#bRun').classList.remove('pri'); this._say(''); }
    this._sel = null; this._selSet = new Set(); this._render(); this._renderIns();
  }
  _move(e) {
    if (this._rs) {
      const [mx, my] = this._pt(e), { n, dx, dy } = this._rs;
      n.cfg.w = Math.max(NW, Math.round((mx + dx) / 10) * 10);
      n.cfg.h = Math.max(60, Math.round((my + dy) / 10) * 10);
      this._render(); return;
    }
    if (!this._drag && !this._conn && !this._band) return;
    const [x, y] = this._pt(e), f = this._flow;
    if (this._drag) {
      // Rahmen mit Inhalt gemeinsam am linken/oberen Rand anhalten
      const all = Array.from(this._drag.anchors.values());
      const cx = this._drag.group ? Math.max(x, ...all.map((a) => a.dx)) : x, cy = this._drag.group ? Math.max(y, ...all.map((a) => a.dy)) : y;
      for (const [id, a] of this._drag.anchors) {
        const n = f.nodes.find((k) => k.id === id); if (!n) continue;
        n.x = Math.max(0, Math.round((cx - a.dx) / 10) * 10);
        n.y = Math.max(0, Math.round((cy - a.dy) / 10) * 10);
      }
    }
    if (this._conn) { this._conn.x = x; this._conn.y = y; }
    if (this._band) { this._band.x1 = x; this._band.y1 = y; }
    this._render();
  }
  _end(e) {
    if (this._rs) { this._rs = null; this._save(); this._render(); return; }
    if (!this._drag && !this._conn && !this._band) return;
    const f = this._flow;
    if (this._conn && f) {
      const el = this._el.svg.getRootNode().elementFromPoint(e.clientX, e.clientY), inp = el && el.closest && el.closest('[data-in]');
      const c = this._conn;
      if (inp && inp.dataset.in !== c.from && !f.wires.some((w) => w.from === c.from && (w.out || 0) === c.out && w.to === inp.dataset.in)) {
        this._snapshot();
        f.wires.push({ from: c.from, out: c.out, to: inp.dataset.in }); this._save();
      }
    }
    if (this._drag) this._save();
    if (this._band && f) {
      const { x0, y0, x1, y1 } = this._band;
      const bx0 = Math.min(x0, x1), bx1 = Math.max(x0, x1), by0 = Math.min(y0, y1), by1 = Math.max(y0, y1);
      if (bx1 - bx0 > 4 || by1 - by0 > 4) {
        const sel = new Set();
        for (const n of f.nodes) {
          const b = boxOf(n);
          // ein Rahmen zählt nur, wenn er komplett umfahren wurde
          const hit = isNote(n) && b.frame ? n.x >= bx0 && n.y >= by0 && n.x + b.w <= bx1 && n.y + b.h <= by1 : n.x < bx1 && n.x + b.w > bx0 && n.y < by1 && n.y + b.h > by0;
          if (hit) sel.add(n.id);
        }
        this._selSet = sel;
        this._sel = sel.size === 1 ? Array.from(sel)[0] : null;
      }
    }
    this._drag = null; this._conn = null; this._band = null; this._render(); this._renderIns();
  }
  _addNode(type) {
    const f = this._flow; if (!f) return;
    this._snapshot();
    f.seq = (f.seq || 0) + 1;
    const cv = this._el.cv, cfg = {};
    T[type].fields.forEach((fl) => { if (fl.v !== undefined) cfg[fl.k] = fl.v; });
    const off = (f.nodes.length % 8) * 20;
    const z = this._z || 1;
    const n = { id: 'n' + f.seq, type, x: Math.round((cv.scrollLeft / z + 60 + off) / 10) * 10, y: Math.round((cv.scrollTop / z + 60 + off) / 10) * 10, cfg };
    f.nodes.push(n); this._sel = n.id; this._selSet = new Set([n.id]); this._save(); this._render(); this._renderIns();
  }
  _removeNode(id) {
    const f = this._flow; if (!f) return;
    this._snapshot();
    f.nodes = f.nodes.filter((n) => n.id !== id); f.wires = f.wires.filter((w) => w.from !== id && w.to !== id);
    this._selSet.delete(id);
    this._sel = null; this._save(); this._render(); this._renderIns();
  }
  _removeSelected() {
    const f = this._flow; if (!f || !this._selSet.size) return;
    this._snapshot();
    const ids = this._selSet;
    f.nodes = f.nodes.filter((n) => !ids.has(n.id)); f.wires = f.wires.filter((w) => !ids.has(w.from) && !ids.has(w.to));
    this._sel = null; this._selSet = new Set();
    this._save(); this._render(); this._renderIns();
  }
  _entityIds(domains, deviceClasses, skipAllowed) {
    return Object.keys(this._hass.states).filter((id) => {
      if (domains && !domains.includes(dom(id))) return false;
      if (deviceClasses) {
        const s = this._hass.states[id];
        if (!deviceClasses.includes((s.attributes || {}).device_class)) return false;
      }
      if (!skipAllowed && this._allowedIds && dom(id) !== 'sun' && !HELPER_DOMAINS.includes(dom(id)) && !this._allowedIds.has(id)) return false;
      return true;
    }).sort();
  }
  _renderIns() {
    const f = this._flow;
    if (this._selSet.size > 1) {
      this._el.ins.innerHTML = `<p>${tr('{0} Nodes ausgewählt.', this._selSet.size)}</p><button id="delNode">${tr('Ausgewählte löschen')}</button><p style="opacity:.7;font-size:.85em;margin-top:14px">${tr("Kopieren: Strg+C oder „⧉ Kopieren“.<br>Einfügen: Strg+V oder „📋 Einfügen“.<br>Rückgängig: Strg+Z oder „↶ Rückgängig“.")}</p>`;
      return;
    }
    const n = f && f.nodes.find((k) => k.id === this._sel);
    if (!n) { this._el.ins.innerHTML = '<p style="opacity:.7">' + tr('Node wählen oder links einen neuen hinzufügen.<br><br>Verbinden: vom runden Ausgang rechts zum Eingang links ziehen.<br>Mehrere Nodes markieren: Shift-Klick oder Rahmen mit der Maus aufziehen.<br>Markierte Nodes gemeinsam verschieben: ziehen.<br>Verbindung löschen: anklicken.<br>Node(s) löschen: Entf-Taste.<br>Kopieren/Einfügen: Strg+C / Strg+V.<br>Rückgängig: Strg+Z.') + '</p>'; return; }
    const t = T[n.type], c = n.cfg || (n.cfg = {});
    let h = `<h3>${t.icon} ${esc(t.label)}</h3>`;
    t.fields.forEach((fl) => {
      if (!this._fieldVisible(fl, c)) return;
      const v = c[fl.k] ?? fl.v ?? (fl.t === 'entities' ? [] : '');
      let labelText = fl.l;
      if (fl.unitFrom) {
        const u = this._unit(c[fl.unitFrom]);
        if (u) labelText += ` (${u})`;
      }
      if (fl.t === 'check') { h += `<label><input type="checkbox" data-k="${fl.k}"${v === true ? ' checked' : ''}> ${esc(labelText)}</label>`; return; }
      h += `<label>${esc(labelText)}${fl.r ? ' *' : ''}</label>`;
      if (fl.hint) h += `<div class="hint" style="margin:-2px 0 4px">${esc(fl.hint)}</div>`;
      if (fl.t === 'textarea') h += `<textarea data-k="${fl.k}" rows="10" placeholder="${tr('Hier den Info-Text eintragen ...')}" style="width:100%;box-sizing:border-box;resize:vertical;font:inherit">${esc(v)}</textarea>`;
      else if (fl.t === 'select') h += `<select data-k="${fl.k}">${this._fieldOptions(fl, c, v).map(([val, lab]) => `<option value="${esc(val)}"${String(v) === val ? ' selected' : ''}>${esc(lab)}</option>`).join('')}</select>`;
      else if (fl.t === 'days') h += `<div class="days">${DAYS.map(([d, l]) => `<label><input type="checkbox" data-day="${d}"${(c.days || fl.v).includes(d) ? ' checked' : ''}> ${l}</label>`).join('')}</div>`;
      else if (fl.t === 'entity' || fl.t === 'entities') {
        const multi = fl.t === 'entities', vv = multi ? '' : v;
        const skipInt = !fl.filterInt;
        let ids = this._entityIds(fl.d, fl.dc, skipInt);
        let note = '';
        if (fl.dc && !ids.length) {
          ids = this._entityIds(fl.d, undefined, skipInt);
          if (ids.length) note = '<div class="hint">' + tr('Keine Entität mit passender Geräteklasse gefunden, zeige alle passenden Domains der ausgewählten Integrationen.') + '</div>';
        }
        if (fl.filterInt) {
          if (!ids.length && this._allowedIds instanceof Set) {
            note = '<div class="hint">' + tr('Keine passende Entität in den ausgewählten Integrationen gefunden. Über „⚙ Integrationen“ oben lässt sich die Auswahl erweitern.') + '</div>';
          } else if (this._allowedIds === null) {
            note += '<div class="hint">' + tr('Hinweis: Integrations-Filter konnte nicht geladen werden, zeige alle Entitäten.') + '</div>';
          }
        }
        const opts = ids.map((id) => [id, this._friendly(id), this._integrationLabel(id), this._unit(id), this._platformStyle(id), this._areaLabel(id)]);
        if (vv && !ids.includes(vv)) opts.unshift([vv, this._friendly(vv) + tr(' (nicht gefunden)'), this._integrationLabel(vv), this._unit(vv), this._platformStyle(vv), this._areaLabel(vv)]);
        const byBadge = new Map();
        for (const opt of opts) {
          const key = opt[2] || tr('Ohne Integration');
          if (!byBadge.has(key)) byBadge.set(key, []);
          byBadge.get(key).push(opt);
        }
        const badgeKeys = Array.from(byBadge.keys()).sort((a, b) => a.localeCompare(b, 'de'));
        for (const bk of badgeKeys) byBadge.get(bk).sort((a, b) => a[1].localeCompare(b[1], 'de'));
        const optionsHtml = badgeKeys.map((bk) => {
          const items = byBadge.get(bk).map(([id, lab, badge, unit, style, area]) => {
            const labU = unit ? `${lab} (${unit})` : lab;
            const labA = area ? `${labU} [${area}]` : labU;
            const icon = style ? style.icon + ' ' : '';
            const colorAttr = style ? ` style="color:${style.color}"` : '';
            return `<option value="${esc(id)}"${id === vv ? ' selected' : ''}${colorAttr}>${esc(icon + labA)}</option>`;
          }).join('');
          return `<optgroup label="${esc(bk)}">${items}</optgroup>`;
        }).join('');
        if (multi) {
          const cur = Array.isArray(v) ? v : [];
          h += cur.map((id, i) => {
            const dv = devOf(c, id), dd = (c.dev && c.dev[id]) || {};
            const ops = [['', tr('wie Standard')], ['turn_on', 'An'], ['turn_off', tr('Aus')], ['toggle', 'Um']];
            return `<div class="chip" style="flex-direction:column;align-items:stretch;gap:3px;margin:8px 0"><div style="display:flex;align-items:center;gap:4px"><span style="word-break:normal;overflow-wrap:anywhere">${esc(this._friendly(id))}${this._hass.states[id] ? '' : tr(' (nicht gefunden)')}</span><button data-rmk="${fl.k}" data-i="${i}" title="${tr('Entfernen')}">✕</button></div>`
              + `<div style="display:flex;gap:4px"><select data-devop="${esc(id)}" style="flex:1;min-width:0;width:auto">${ops.map(([val, lab]) => `<option value="${val}"${(dd.op || '') === val ? ' selected' : ''}>${lab}</option>`).join('')}</select>`
              + (dom(id) === 'light' && dv.op === 'turn_on' ? `<input data-devbri="${esc(id)}" type="number" min="0" max="100" placeholder="${tr('Hell. %')}" value="${esc(dd.brightness ?? '')}" style="width:80px">` : '') + '</div></div>';
          }).join('');
          h += `<select data-addk="${fl.k}"><option value="">${tr("+ Gerät hinzufügen")}</option>${optionsHtml}</select>${note}`;
        } else h += `<select data-k="${fl.k}"><option value="">${tr('- wählen -')}</option>${optionsHtml}</select>${note}<div class="hint" data-hint="${fl.k}">${this._hintFor(v)}</div>`;
      }
      else if (fl.t === 'notify_service') {
        const svcs = this._notifyServices();
        const note = svcs.length ? '' : '<div class="hint">' + tr('Keine Push-Dienste gefunden. In HA unter Mobile App / Companion App einrichten.') + '</div>';
        const optionsHtml = svcs.map((s) => `<option value="${esc(s)}"${s === v ? ' selected' : ''}>${esc(s)}</option>`).join('');
        h += `<select data-k="${fl.k}"><option value="">${tr('- wählen -')}</option>${optionsHtml}</select>${note}`;
      }
      else h += `<input data-k="${fl.k}" type="${fl.t === 'number' ? 'number' : fl.t === 'time' ? 'time' : 'text'}" value="${esc(v)}">`;
    });
    h += '<br><br><button id="delNode">' + tr('Node löschen') + '</button>';
    this._el.ins.innerHTML = h;
    t.fields.forEach((fl) => { if (fl.v !== undefined && c[fl.k] === undefined) c[fl.k] = fl.v; });
  }
  _evTypes(id) {
    const s = id && this._hass && this._hass.states[id];
    const l = s && s.attributes && s.attributes.event_types;
    return Array.isArray(l) && l.length ? l : null;
  }
  _evOptions(id, cur, fallback) {
    const types = this._evTypes(id);
    if (!types) return fallback;
    const o = [['', tr('Beliebig')]].concat(types.map((x) => [x, EV_LABELS[x] ? `${EV_LABELS[x]} (${x})` : x]));
    if (cur && !types.includes(cur)) o.push([cur, tr('⚠ {0} – sendet diese Taste nicht', EV_LABELS[cur] || cur)]);
    return o;
  }
  _evWarnings(flow) {
    return flow.nodes.filter((n) => n.type === 'trig_button').reduce((w, n) => {
      const c = n.cfg || {}, types = this._evTypes(c.entity);
      if (types && c.event_type && !types.includes(c.event_type)) w.push(tr('{0} sendet nie „{1}“ – bitte anderes Ereignis wählen', this._friendly(c.entity), c.event_type));
      return w;
    }, []);
  }
  _hintFor(id) {
    const s = this._hass.states[id]; if (!s) return '';
    const a = s.attributes || {};
    let h = `${esc(a.friendly_name || id)} - ${dom(id) === 'event' ? tr('zuletzt: ') + esc(this._evInfo(id)) : tr('aktuell: ') + esc(s.state)}${a.unit_of_measurement ? ' ' + esc(a.unit_of_measurement) : ''}`;
    const badge = this._integrationLabel(id);
    if (badge) h += ` | Integration: ${esc(badge)}`;
    const area = this._areaLabel(id);
    if (area) h += `${tr(' | Raum: ')}${esc(area)}`;
    if (Array.isArray(a.event_types)) h += `${tr(' | Ereignisse: ')}${esc(a.event_types.join(', '))}`;
    if (Array.isArray(a.options)) h += `${tr(' | Werte: ')}${esc(a.options.join(', '))}`;
    return h;
  }
  _field(e) {
    const f = this._flow, n = f && f.nodes.find((k) => k.id === this._sel); if (!n) return;
    const t = e.target, c = n.cfg || (n.cfg = {});
    let entityChanged = false;
    if (t.dataset.addk) {
      if (t.value) { const arr = c[t.dataset.addk] = c[t.dataset.addk] || []; if (!arr.includes(t.value)) arr.push(t.value); this._save(); this._render(); this._renderIns(); }
      return;
    }
    if (t.dataset.devop !== undefined || t.dataset.devbri !== undefined) {
      const id = t.dataset.devop !== undefined ? t.dataset.devop : t.dataset.devbri;
      const d = ((c.dev = c.dev || {})[id] = c.dev[id] || {});
      if (t.dataset.devop !== undefined) d.op = t.value; else d.brightness = t.value;
      this._save(); this._render();
      if (t.dataset.devop !== undefined) this._renderIns();
      return;
    }
    if (t.dataset.day) c.days = Array.from(this._el.ins.querySelectorAll('[data-day]')).filter((i) => i.checked).map((i) => i.dataset.day);
    else if (t.dataset.k) {
      c[t.dataset.k] = t.type === 'checkbox' ? t.checked : t.value;
      const hint = this._el.ins.querySelector(`[data-hint="${t.dataset.k}"]`); if (hint) hint.innerHTML = this._hintFor(t.value);
      const fl = T[n.type].fields.find((x) => x.k === t.dataset.k);
      entityChanged = fl && fl.t === 'entity';
    } else return;
    this._save(); this._render();
    if (entityChanged) this._renderIns();
  }
  _preview() {
    const f = this._flow, p = this._el.prev, v = validate(f);
    v.warnings.push(...this._evWarnings(f));
    f.nodes.filter((n) => T[n.type] && !this._typeAvailable(n.type)).forEach((n) => v.warnings.push(tr('{0} ist in diesem Home Assistant nicht verfügbar', T[n.type].label)));
    try { p.textContent = JSON.stringify(compileFlow(f), null, 2) + (v.warnings.length ? tr('\n\nHinweise:\n- ') + v.warnings.join('\n- ') : '') + (v.errors.length ? tr('\n\nFehler:\n- ') + v.errors.join('\n- ') : ''); } catch (err) { p.textContent = tr('Fehler: ') + err.message; }
    p.hidden = !p.hidden;
  }
  async _setAlexaExposed(entityIds, expose) {
    if (!entityIds.length || typeof this._hass.callWS !== 'function') return;
    try { await this._hass.callWS({ type: 'homeassistant/expose_entity', assistants: ['cloud.alexa'], entity_ids: entityIds, should_expose: expose }); } catch (e) {}
  }
  async _ensureSwitchHelper(flow, node, name) {
    if (!node) return null;
    const cfg = node.cfg || (node.cfg = {});
    flow.deployedSwitchHelpers = flow.deployedSwitchHelpers || {};
    if (cfg._helperEntity && this._hass.states[cfg._helperEntity]) {
      const bareId = cfg._helperEntity.split('.')[1];
      try { await this._hass.callWS({ type: 'input_boolean/update', input_boolean_id: bareId, name }); } catch (e) {}
      flow.deployedSwitchHelpers[node.id] = cfg._helperEntity;
      return cfg._helperEntity;
    }
    try {
      const r = await this._hass.callWS({ type: 'input_boolean/create', name, icon: 'mdi:amazon-alexa' });
      const entityId = 'input_boolean.' + r.id;
      cfg._helperEntity = entityId;
      flow.deployedSwitchHelpers[node.id] = entityId;
      return entityId;
    } catch (e) {
      this._say(tr('Alexa-Schalter-Helfer "') + name + tr('" konnte nicht angelegt werden: ') + ((e && e.message) || e), 1);
      return null;
    }
  }
  _legacyAlexaFree(flow, nodeId) {
    if (flow.deployedAlexaV2) return false;
    return !this._flows.some((o) => o !== flow && !o.deployedAlexaV2 && o.deployedSwitchHelpers && o.deployedSwitchHelpers[nodeId]);
  }
  async _removeLegacyAlexa(nodeId) {
    try { await this._hass.callApi('DELETE', 'config/automation/config/flowcraft_alexasw_' + nodeId); } catch (e) {}
    try { await this._hass.callApi('DELETE', 'config/script/config/flowcraft_alexasw_on_' + nodeId); } catch (e) {}
    try { await this._hass.callApi('DELETE', 'config/script/config/flowcraft_alexasw_off_' + nodeId); } catch (e) {}
  }
  async _removeSwitchHelper(flow, nodeId, helperEntity) {
    if (helperEntity) {
      await this._setAlexaExposed([helperEntity], false);
      try { await this._hass.callWS({ type: 'input_boolean/delete', input_boolean_id: helperEntity.split('.')[1] }); } catch (e) {}
    }
    const pre = flow.id + '_' + nodeId;
    try { await this._hass.callApi('DELETE', 'config/automation/config/flowcraft_alexasw_' + pre); } catch (e) {}
    try { await this._hass.callApi('DELETE', 'config/script/config/flowcraft_alexasw_on_' + pre); } catch (e) {}
    try { await this._hass.callApi('DELETE', 'config/script/config/flowcraft_alexasw_off_' + pre); } catch (e) {}
    if (this._legacyAlexaFree(flow, nodeId)) await this._removeLegacyAlexa(nodeId);
  }
  async _deploy() {
    const f = this._flow, v = validate(f);
    const evw = this._evWarnings(f);
    if (v.errors.length || evw.length) { this._say(v.errors[0] || evw[0], 1); return; }
    let result;
    try { result = compileFlow(f); } catch (err) { this._say(err.message, 1); return; }
    try {
      this._say(tr('Deploy läuft ...'));
      if (result.automation) await this._hass.callApi('POST', 'config/automation/config/' + result.automation.id, result.automation);
      let switchCount = 0;
      for (const sw of result.switches) {
        const node = f.nodes.find((n) => n.id === sw.nodeId);
        const helperId = await this._ensureSwitchHelper(f, node, sw.name);
        if (!helperId) continue;
        await this._hass.callApi('POST', 'config/script/config/' + sw.onScript.id, sw.onScript.cfg);
        await this._hass.callApi('POST', 'config/script/config/' + sw.offScript.id, sw.offScript.cfg);
        const autoId = 'flowcraft_alexasw_' + f.id + '_' + sw.nodeId;
        await this._hass.callApi('POST', 'config/automation/config/' + autoId, {
          id: autoId,
          alias: tr('FlowCraft Alexa-Schalter: ') + sw.name,
          description: tr('Erzeugt von FlowCraft (Alexa-Schalter-Node). Änderungen bitte in FlowCraft machen, sie werden beim nächsten Deploy überschrieben.'),
          triggers: [
            { trigger: 'event', event_type: 'call_service', event_data: { domain: 'input_boolean', service: 'turn_on' }, id: 'on' },
            { trigger: 'event', event_type: 'call_service', event_data: { domain: 'input_boolean', service: 'turn_off' }, id: 'off' },
          ],
          conditions: [{ condition: 'template', value_template: "{% set d = trigger.event.data.service_data.entity_id | default([], true) %}{{ '" + helperId + "' in ([d] if d is string else d) }}" }],
          actions: [{ choose: [
            { conditions: [{ condition: 'trigger', id: 'on' }], sequence: [{ action: 'script.turn_on', target: { entity_id: 'script.' + sw.onScript.id } }] },
            { conditions: [{ condition: 'trigger', id: 'off' }], sequence: [{ action: 'script.turn_on', target: { entity_id: 'script.' + sw.offScript.id } }] },
          ] }],
          mode: 'queued',
        });
        await this._setAlexaExposed([helperId], true);
        if (this._legacyAlexaFree(f, sw.nodeId)) await this._removeLegacyAlexa(sw.nodeId);
        switchCount++;
      }
      const subIds = result.subs.map((x) => x.id);
      for (const sb of result.subs) await this._hass.callApi('POST', 'config/script/config/' + sb.id, sb.cfg);
      const staleSubs = (f.deployedSubs || []).filter((id) => !subIds.includes(id));
      for (const id of staleSubs) { try { await this._hass.callApi('DELETE', 'config/script/config/' + id); } catch (e) {} }
      f.deployedSubs = subIds;
      const curSwitchIds = result.switches.map((s) => s.nodeId);
      const deployedHelpers = f.deployedSwitchHelpers || {};
      const removedSwitchIds = Object.keys(deployedHelpers).filter((id) => !curSwitchIds.includes(id));
      for (const id of removedSwitchIds) { await this._removeSwitchHelper(f, id, deployedHelpers[id]); delete deployedHelpers[id]; }
      f.deployedSwitchHelpers = deployedHelpers;
      f.deployedAlexaV2 = true;
      if (result.automation) await this._hass.callService('automation', 'reload');
      if (switchCount || removedSwitchIds.length || subIds.length || staleSubs.length) {
        await this._hass.callService('script', 'reload');
        await this._hass.callService('automation', 'reload');
      }
      await sleep(1500);
      await this._setAlexaExposed(result.switches.flatMap((x) => ['script.' + x.onScript.id, 'script.' + x.offScript.id]).concat(subIds.map((id) => 'script.' + id)).filter((id) => this._hass.states[id]), false);
      if (result.automation) {
        const st = Object.values(this._hass.states).find((s) => s.entity_id.startsWith('automation.') && s.attributes.id === result.automation.id);
        if (st) await this._hass.callService('automation', f.enabled ? 'turn_on' : 'turn_off', { entity_id: st.entity_id });
      }
      f.deployedAt = new Date().toISOString(); f.deployedSig = this._sig(f); this._save(); this._updInfo();
      const t = new Date().toLocaleTimeString(loc());
      const switchNote = switchCount ? tr(' - {0} Alexa-Schalter aktualisiert und bei Alexa freigegeben (natives "an"/"aus", erscheint idR. automatisch bei Alexa)', switchCount) : '';
      const removedSwitchNote = removedSwitchIds.length ? tr(' - {0} entfernte(r) Alexa-Schalter gelöscht und Alexa-Freigabe zurückgenommen', removedSwitchIds.length) : '';
      this._say(`Deployed ${t}${subIds.length ? tr(' - {0} Teilablauf/-abläufe', subIds.length) : ''}${switchNote}${removedSwitchNote}${v.warnings.length ? tr(' ({0} Hinweis/e, siehe Vorschau)', v.warnings.length) : ''}`);
    } catch (err) { this._say(tr('Deploy fehlgeschlagen: ') + ((err && (err.body && err.body.message || err.message)) || err), 1); }
  }
  async _testRun() {
    const f = this._flow;
    if (!f) return;
    const trigs = testTriggers(f);
    if (!testConds(f).length && trigs.length <= 1) { const plan = testPlan(f); await (plan ? this._testCustom(f, plan) : this._testDeployed(f)); return; }
    this._openTestDialog(f);
  }
  // kleines Fenster: Ausloeser und Bedingungen fuer diesen Testlauf waehlen
  _openTestDialog(f) {
    this.querySelector('.fe-test')?.remove();
    this._testChoice = this._testChoice || {};
    const last = this._testChoice[f.id] || {}, want = last.cond || {};
    const L = (id) => this._friendly(id);
    const name = (n) => `${T[n.type].icon} ${esc(T[n.type].label)} <span class="cnt">${esc(subFlat(T[n.type], n.cfg || {}, L))}</span>`;
    const trigs = testTriggers(f), conds = testConds(f);
    const start = trigs.some((n) => n.id === last.start) ? last.start : (trigs[0] && trigs[0].id);
    // beim Dunkel-Baustein nur den Helligkeitswert zeigen, nicht die ganze Ersatz-Verknuepfung
    const nowText = (n, r) => {
      const s = n.type === 'cond_dark' && this._hass.states[(n.cfg || {}).entity];
      return s && !isNaN(parseFloat(s.state)) ? tr('aktuell: {0}', s.state + ' lx') : r.detail;
    };
    const now = (n) => {
      if (n.type === 'cond_template') return '';
      try {
        const r = evalConditionLocal(T[n.type].cond(n.cfg || {}), this._hass);
        return `<div class="cnt">${r.ok ? '✅ ' + tr('jetzt erfüllt') : '❌ ' + tr('jetzt nicht erfüllt')} (${esc(nowText(n, r))})</div>`;
      } catch (e) { return ''; }
    };
    let h = '';
    if (trigs.length > 1) h += `<h4>${tr('Welcher Auslöser?')}</h4>` + trigs.map((n) => `<label class="modrow"><input type="radio" name="teststart" value="${n.id}"${n.id === start ? ' checked' : ''}> <span>${name(n)}</span></label>`).join('');
    if (conds.length) h += `<h4>${tr('Bedingungen')}</h4>` + conds.map((n) => `<div style="margin:10px 0"><div>${name(n)}</div>${now(n)}<select data-testcond="${n.id}" style="width:100%">${[['', tr('echt prüfen')], ['yes', tr('als erfüllt annehmen')], ['no', tr('als nicht erfüllt annehmen')]].map(([val, lab]) => `<option value="${val}"${(want[n.id] || '') === val ? ' selected' : ''}>${lab}</option>`).join('')}</select></div>`).join('');
    const wrap = document.createElement('div');
    wrap.className = 'fe-modal-backdrop fe-test';
    wrap.innerHTML = `<div class="fe-modal">
      <h3>▶ ${tr('Test')}</h3>
      ${h}
      <p style="opacity:.75;font-size:.85em">${tr('Geräte werden wirklich geschaltet.')}</p>
      <div class="modbtns"><button id="testCancel">${tr('Abbrechen')}</button><button id="testGo" class="pri">${tr('Test starten')}</button></div>
    </div>`;
    this.querySelector('.fe').appendChild(wrap);
    wrap.querySelector('#testCancel').onclick = () => wrap.remove();
    wrap.addEventListener('click', (e) => { if (e.target === wrap) wrap.remove(); });
    wrap.querySelector('#testGo').onclick = () => {
      const choice = { cond: {} };
      const radio = wrap.querySelector('input[name="teststart"]:checked');
      if (radio) choice.start = radio.value;
      wrap.querySelectorAll('[data-testcond]').forEach((x) => { if (x.value) choice.cond[x.dataset.testcond] = x.value; });
      this._testChoice[f.id] = choice;
      wrap.remove();
      const plan = testPlan(f, choice);
      if (plan) this._testCustom(f, plan); else this._testDeployed(f);
    };
  }
  async _testDeployed(f) {
    let result = null;
    try { result = compileFlow(f); } catch (e) {}
    const autoSt = Object.values(this._hass.states).find((s) => s.entity_id.startsWith('automation.') && s.attributes.id === 'flowcraft_' + f.id);
    const switchOnEnts = (result && result.switches || []).map((s) => 'script.' + s.onScript.id).filter((id) => this._hass.states[id]);
    if (!autoSt && !switchOnEnts.length) { this._say(tr('Bitte zuerst „Deploy" klicken, danach kann getestet werden.'), 1); return; }
    const res = compileTagged(f), src = [];
    if (autoSt && res.automation) src.push({ domain: 'automation', item: res.automation.id, root: 'action', list: res.automation.actions });
    res.switches.filter((sw) => switchOnEnts.includes('script.' + sw.onScript.id)).forEach((sw) => src.push({ domain: 'script', item: sw.onScript.id, root: 'sequence', list: sw.onScript.cfg.sequence, trig: sw.nodeId }));
    const start = async () => {
      // automation.trigger antwortet erst, wenn der ganze Ablauf fertig ist
      const calls = switchOnEnts.map((id) => this._hass.callService('script', 'turn_on', { entity_id: id }));
      if (autoSt) calls.push(this._hass.callService('automation', 'trigger', { entity_id: autoSt.entity_id, skip_condition: false }));
      await Promise.all(calls);
    };
    const failed = (err) => this._say(tr('Test fehlgeschlagen: ') + ((err && (err.body && err.body.message || err.message)) || err), 1);
    this._say(tr('Test läuft ...'));
    try {
      await followTest(this, src, start, { cancel: () => this._stopDeployed(src) });
    } catch (err) { failed(err); }
  }
  // Test mit Vorgaben: voruebergehende Automation aus dem Stand auf der Flaeche, danach wieder loeschen
  async _testCustom(f, plan) {
    const id = 'flowcraft_test_' + f.id;
    const entity = () => Object.values(this._hass.states).find((s) => s.entity_id.startsWith('automation.') && s.attributes.id === id);
    const errText = (err) => (err && ((err.body && err.body.message) || err.message)) || err;
    const v = validate(f), evw = this._evWarnings(f);
    if (v.errors.length || evw.length) { this._say(v.errors[0] || evw[0], 1); return; }
    this._testing = this._testing || {};
    const prev = this._testing[f.id];
    let release;
    const mine = new Promise((r) => { release = r; });
    this._testing[f.id] = mine;
    let started = null, saved = false;
    try {
      if (prev) { // laufenden Test abbrechen
        const st = entity();
        if (st) await this._hass.callService('automation', 'turn_off', { entity_id: st.entity_id });
        await prev;
      }
      const config = {
        id, alias: 'FlowCraft Test: ' + (f.name || f.id),
        description: tr('Vorübergehende Test-Automation von FlowCraft, wird nach dem Test gelöscht.'),
        triggers: [{ trigger: 'event', event_type: 'flowcraft_test_never' }],
        conditions: [], actions: skippable(testSteps(compileFlow(plan.flow)), 'flowcraft_test_skip_' + f.id), mode: 'single',
      };
      const src = [{ domain: 'automation', item: id, root: 'action', list: testSteps(compileTagged(plan.flow)), trig: plan.start }];
      this._say(tr('Test wird vorbereitet ...'));
      await this._hass.callApi('POST', 'config/automation/config/' + id, config);
      saved = true;
      for (let i = 0; i < 40 && !entity(); i++) await sleep(250);
      const st = entity();
      if (!st) throw new Error(tr('Test-Automation wurde nicht angelegt'));
      this._say(tr('Test läuft ...'));
      await followTest(this, src, () => (started = this._hass.callService('automation', 'trigger', { entity_id: st.entity_id })), {
        cancel: () => this._hass.callService('automation', 'turn_off', { entity_id: st.entity_id }),
        skip: () => this._hass.callApi('POST', 'events/flowcraft_test_skip_' + f.id),
      });
    } catch (err) {
      this._say(tr('Test fehlgeschlagen: ') + errText(err), 1);
    } finally {
      // erst loeschen, wenn der Lauf wirklich fertig ist (auch wenn inzwischen ein anderer Flow offen ist)
      if (started) await started.catch(() => {});
      if (saved) { try { await this._hass.callApi('DELETE', 'config/automation/config/' + id); } catch (e) { /* beim naechsten Test ueberschrieben */ } }
      release();
      if (this._testing[f.id] === mine) delete this._testing[f.id];
    }
  }
  // Abbrechen beim Test der deployten Automation: Ablauf stoppen, Ein/Aus-Zustand wiederherstellen
  async _stopDeployed(src) {
    for (const s of src) {
      if (s.domain === 'script') { await this._hass.callService('script', 'turn_off', { entity_id: 'script.' + s.item }); continue; }
      const st = Object.values(this._hass.states).find((x) => x.entity_id.startsWith('automation.') && x.attributes.id === s.item);
      if (!st) continue;
      const wasOn = st.state === 'on';
      await this._hass.callService('automation', 'turn_off', { entity_id: st.entity_id });
      if (wasOn) await this._hass.callService('automation', 'turn_on', { entity_id: st.entity_id });
    }
  }
  _outsTrace(id, o, path) {
    const f = this._flow;
    return f.wires.filter((w) => w.from === id && (w.out || 0) === o)
      .map((w) => f.nodes.find((n) => n.id === w.to)).filter(Boolean)
      .flatMap((n) => this._buildTrace(n, path));
  }
  _buildTrace(n, path) {
    const t = T[n.type]; if (!t) return [];
    if (path.includes(n.id)) return [{ id: n.id, text: tr('⚠️ Schleife erkannt bei „{0}“ - Simulation an dieser Stelle abgebrochen', t.label) }];
    const p = path.concat(n.id), c = n.cfg || {}, L = (id) => this._friendly(id);
    if (t.wrapRepeat) {
      const count = num(c.count) || 1;
      return [{ id: n.id, text: `${t.icon} ${t.label}: ${tr('würde {0}x wiederholen (Inhalt wird hier nur 1x simuliert)', count)}` }, ...this._outsTrace(n.id, 0, p)];
    }
    if (t.cat === 'cond') {
      const res = evalConditionLocal(t.cond(c), this._hass);
      const line = `${t.icon} ${t.label} (${subFlat(t, c, L)}) — ${res.detail} → ${res.ok ? tr('JA') : tr('NEIN')}${res.approx ? tr(' (näherungsweise/angenommen)') : ''}`;
      return [{ id: n.id, text: line }, ...this._outsTrace(n.id, res.ok ? 0 : 1, p)];
    }
    const act = t.act(c);
    if (t.multi) { const extra = (c.entities || []).flatMap((e, i) => this._outsTrace(n.id, i + 1, p)); return [{ id: n.id, text: `${t.icon} ${t.label} (${subFlat(t, c, L)}${tr(') — würde ausgeführt [SIMULIERT, nicht gesendet]: ')}${JSON.stringify(act)}` }, ...extra, ...this._outsTrace(n.id, 0, p)]; }
    return [{ id: n.id, text: `${t.icon} ${t.label} (${subFlat(t, c, L)}${tr(') — würde ausgeführt [SIMULIERT, nicht gesendet]: ')}${JSON.stringify(act)}` }, ...this._outsTrace(n.id, 0, p)];
  }
  async _toggleRun() {
    const b = this.querySelector('#bRun');
    if (this._run) { this._run = null; b.classList.remove('pri'); this._say(''); this._render(); return; }
    try {
      const run = await loadRun(this);
      if (!run) { this._say(tr('Für diesen Flow ist noch kein Lauf gespeichert'), 1); return; }
      this._run = run; b.classList.add('pri'); this._render();
      const changed = this._flow.deployedSig && this._flow.deployedSig !== this._sig(this._flow);
      this._say(`${tr('Letzter Lauf: ')}${run.at.toLocaleString(loc())}${run.error ? tr(' - Fehler: ') + run.error : ''}${changed ? tr(' (Flow seit dem Deploy geändert, Anzeige evtl. ungenau)') : ''}`, !!run.error);
    } catch (e) { this._say(tr('Lauf konnte nicht geladen werden: ') + (e.message || e), 1); }
  }
  async _simulate() {
    if (this._simRunning) return;
    const f = this._flow, v = validate(f);
    if (v.errors.length) { this._say(v.errors[0], 1); return; }
    let triggers = f.nodes.filter((n) => T[n.type] && T[n.type].cat === 'trigger');
    if (!triggers.length) { this._say(tr('Kein Auslöser vorhanden'), 1); return; }
    // ausgewaehlter Baustein: nur die Straenge abspielen, die dorthin bzw. von ihm weg fuehren
    const pick = this._sel, up = new Set([pick]);
    f.wires.forEach(() => f.wires.forEach((w) => { if (up.has(w.to)) up.add(w.from); }));
    const mine = triggers.filter((n) => up.has(n.id));
    if (mine.length) triggers = mine;
    this._simRunning = true;
    this._el.prev.hidden = false;
    let out = tr('Simulation von „{0}“ ({1}) - es wird NICHTS an Geräte gesendet:\n', f.name, new Date().toLocaleTimeString(loc()));
    this._el.prev.textContent = out;
    this._say(tr('Simulation läuft ... (Ablauf wird auf dem Canvas animiert)'));
    const playBranch = async (tr, o, label) => {
      if (mine.length && pick !== tr.id && !f.wires.some((w) => w.from === tr.id && (w.out || 0) === o && up.has(w.to))) return;
      if (label) { out += tr('(Zweig „{0}“)\n', label); this._el.prev.textContent = out; }
      const steps = this._outsTrace(tr.id, o, [tr.id]);
      if (!steps.length) { out += tr('(nicht verbunden)\n'); this._el.prev.textContent = out; return; }
      let prevId = tr.id;
      for (let i = 0; i < steps.length; i++) {
        const st = steps[i];
        this._activeNodeId = st.id; this._activePrevId = prevId; this._render();
        out += `${i + 1}. ${st.text}\n`;
        this._el.prev.textContent = out;
        this._el.prev.scrollTop = this._el.prev.scrollHeight;
        await sleep(900);
        prevId = st.id;
      }
    };
    try {
      for (const tr of triggers) {
        const t = T[tr.type];
        out += `\n=== ${tr('Auslöser')}: ${t.icon} ${t.label} (${subFlat(t, tr.cfg || {}, (id) => this._friendly(id))}) ===\n`;
        this._el.prev.textContent = out;
        this._activeNodeId = tr.id; this._activePrevId = null; this._render();
        await sleep(700);
        if (t.twoOut) {
          const [l0, l1] = t.outLabels || [tr('Ja'), tr('Nein')];
          await playBranch(tr, 0, l0);
          await playBranch(tr, 1, l1);
        } else {
          await playBranch(tr, 0, null);
        }
      }
      this._say(tr('Simulation abgeschlossen - keine Aktoren angesprochen (siehe Vorschau unten)'));
    } finally {
      this._activeNodeId = null; this._activePrevId = null; this._render();
      this._simRunning = false;
    }
  }
  async _deleteFlow() {
    const f = this._flow; if (!f || !confirm(tr('Flow „{0}“ und die zugehörige Automation/Skripte löschen?', f.name))) return;
    try { await this._hass.callApi('DELETE', 'config/automation/config/flowcraft_' + f.id); } catch (e) {}
    try { await this._hass.callApi('DELETE', 'config/automation/config/flowcraft_test_' + f.id); } catch (e) {}
    for (const [nodeId, helperEntity] of Object.entries(f.deployedSwitchHelpers || {})) {
      await this._removeSwitchHelper(f, nodeId, helperEntity);
    }
    for (const id of f.deployedSubs || []) { try { await this._hass.callApi('DELETE', 'config/script/config/' + id); } catch (e) {} }
    try { await this._hass.callService('automation', 'reload'); } catch (e) {}
    try { await this._hass.callService('script', 'reload'); } catch (e) {}
    this._flows = this._flows.filter((x) => x.id !== f.id);
    if (!this._flows.length) this._flows.push({ id: 'f' + Date.now().toString(36), name: tr('Neuer Flow'), enabled: true, seq: 0, nodes: [], wires: [] });
    this._cur = this._flows[0].id; this._sel = null; this._selSet = new Set(); this._save(); this._refresh();
  }
}
if (!customElements.get('flowcraft-editor')) customElements.define('flowcraft-editor', FlowCraftEditor);
window.customCards = window.customCards || [];
window.customCards.push({ type: 'flowcraft-editor', name: 'FlowCraft', description: typeof navigator !== 'undefined' && !String(navigator.language).startsWith('de') ? 'Node-RED-style flow editor that creates HA automations' : 'Node-RED-artiger Flow-Editor, erzeugt HA-Automationen' });
