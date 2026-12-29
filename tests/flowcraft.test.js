// Version: 0.9.72 (2026-12-29 05:55 UTC) - first tests: compiler and shared storage
// Run: node --test tests/flowcraft.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function load() {
  const elements = {};
  const ctx = {
    window: {}, console, setTimeout, clearTimeout,
    localStorage: { getItem: () => null, setItem() {} },
    customElements: { get: (n) => elements[n], define: (n, c) => { elements[n] = c; } },
    HTMLElement: class {},
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'flowcraft.js'), 'utf8'), ctx);
  return { testing: ctx.window.FlowCraftTest, compiler: ctx.window.FlowCraftCompiler, Editor: elements['flowcraft-editor'] };
}
const { testing, compiler, Editor } = load();
const plain = (v) => JSON.parse(JSON.stringify(v));

const flow = (id, name = id) => ({
  id, name, enabled: true,
  nodes: [
    { id: 'n1', type: 'trig_motion', cfg: { entity: 'binary_sensor.a', to: 'on' } },
    { id: 'n2', type: 'act_device', cfg: { entity: 'light.a', op: 'turn_on' } },
  ],
  wires: [{ from: 'n1', out: 0, to: 'n2' }],
});

test('a simple flow is valid', () => {
  assert.deepStrictEqual(plain(compiler.validate(flow('a'))), { errors: [], warnings: [] });
});

test('a note does not change the compiled automation', () => {
  const noted = flow('a');
  noted.nodes.push({ id: 'n3', type: 'note_info', cfg: { title: 'x', text: 'y' } });
  assert.strictEqual(JSON.stringify(compiler.compileFlow(noted)), JSON.stringify(compiler.compileFlow(flow('a'))));
});

// one Home Assistant instance, several users
function server({ legacy = false } = {}) {
  const system = {}, users = {};
  return {
    system, users,
    editor(name, admin = true) {
      const ed = Object.create(Editor.prototype);
      ed._say = () => {};
      ed._refresh = () => {};
      ed._hass = {
        user: { is_admin: admin },
        callWS: async (m) => {
          if (legacy && m.type.endsWith('system_data')) throw new Error('unknown command');
          const store = m.type.endsWith('system_data') ? system : (users[name] = users[name] || {});
          if (m.type.includes('/set_')) {
            if (store === system && !admin) throw new Error('unauthorized');
            store[m.key] = plain(m.value);
            return null;
          }
          return { value: store[m.key] ? plain(store[m.key]) : null };
        },
      };
      return ed;
    },
  };
}
const KEY = 'flowcraft_flows';
const ids = (list) => Array.from(list, (f) => f.id).sort();

test('existing flows of all admins are moved to the shared store once', async () => {
  const s = server();
  s.users.anna = { [KEY]: { flows: [flow('a')] } };
  s.users.ben = { [KEY]: { flows: [flow('b')] } };
  await s.editor('anna')._load();
  const ben = s.editor('ben');
  await ben._load();
  assert.deepStrictEqual(ids(ben._flows), ['a', 'b']);
  assert.deepStrictEqual(ids(s.system[KEY].flows), ['a', 'b']);
});

test('a deleted flow does not come back from the old user data', async () => {
  const s = server();
  s.users.anna = { [KEY]: { flows: [flow('a'), flow('b')] } };
  const first = s.editor('anna');
  await first._load();
  first._flows = first._flows.filter((f) => f.id !== 'a');
  await first._persist();
  const again = s.editor('anna');
  await again._load();
  assert.deepStrictEqual(ids(again._flows), ['b']);
});

test('two admins working at the same time keep both changes', async () => {
  const s = server();
  s.system[KEY] = { flows: [flow('a'), flow('b'), flow('c')] };
  const anna = s.editor('anna'), ben = s.editor('ben');
  await anna._load();
  await ben._load();
  anna._flows[0].name = 'from anna';
  anna._flows.push(flow('d'));
  await anna._persist();
  ben._flows[1].name = 'from ben';
  ben._flows = ben._flows.filter((f) => f.id !== 'c');
  await ben._persist();
  assert.deepStrictEqual(ids(s.system[KEY].flows), ['a', 'b', 'd']);
  assert.deepStrictEqual(Array.from(s.system[KEY].flows, (f) => f.name).sort(), ['d', 'from anna', 'from ben']);
});

test('users without admin rights can read but not write', async () => {
  const s = server();
  s.system[KEY] = { flows: [flow('a')] };
  const kid = s.editor('kid', false);
  await kid._load();
  assert.deepStrictEqual(ids(kid._flows), ['a']);
  kid._flows[0].name = 'changed';
  await kid._persist();
  assert.strictEqual(s.system[KEY].flows[0].name, 'a');
});

test('older Home Assistant without shared storage keeps flows per user', async () => {
  const s = server({ legacy: true });
  s.users.anna = { [KEY]: { flows: [flow('a')] } };
  const anna = s.editor('anna');
  await anna._load();
  anna._flows.push(flow('b'));
  await anna._persist();
  assert.deepStrictEqual(ids(s.users.anna[KEY].flows), ['a', 'b']);
});

test('English and German texts switch, the compiled automation stays valid', () => {
  const motion = () => compiler.T.trig_motion.label;
  compiler.setLanguage('en-GB');
  assert.strictEqual(motion(), 'Motion');
  assert.deepStrictEqual(plain(compiler.validate({ ...flow('a'), nodes: [] })).errors.length > 0, true);
  compiler.setLanguage('fr');
  assert.strictEqual(motion(), 'Motion');
  compiler.setLanguage('de');
  assert.strictEqual(motion(), 'Bewegung');
});

test('every node type has an English name', () => {
  const same = ['Person', 'Zone', 'Sensor', 'Cover', 'Indigo', 'Mint'];
  const german = Object.values(compiler.T).map((t) => t.label);
  compiler.setLanguage('en');
  const english = Object.values(compiler.T).map((t) => t.label);
  compiler.setLanguage('de');
  english.forEach((label, i) => { if (!same.includes(label)) assert.notStrictEqual(label, german[i], label); });
});

const dark = () => ({
  id: 'd', name: 'd', enabled: true,
  nodes: [
    { id: 't1', type: 'trig_motion', cfg: { entity: 'binary_sensor.a', to: 'on' } },
    { id: 'c1', type: 'cond_state', cfg: { entity: 'sun.sun', state: 'below_horizon' } },
    { id: 'a1', type: 'act_device', cfg: { entity: 'light.a', op: 'turn_on' } },
  ],
  wires: [{ from: 't1', out: 0, to: 'c1' }, { from: 'c1', out: 0, to: 'a1' }],
});

test('without test settings the deployed automation is tested', () => {
  assert.strictEqual(testing.testPlan(dark()), null);
});

test('a forced condition only changes the test copy', () => {
  const f = dark();
  const before = JSON.stringify(compiler.compileFlow(f));
  const yes = testing.testPlan(f, { cond: { c1: 'yes' } });
  assert.strictEqual(JSON.stringify(compiler.compileFlow(f)), before);
  const steps = testing.testSteps(compiler.compileFlow(yes.flow));
  assert.strictEqual(steps[0].if[0].value_template, '{{ true }}');
  assert.strictEqual(testing.testSteps(compiler.compileFlow(testing.testPlan(f, { cond: { c1: 'no' } }).flow))[0].if[0].value_template, '{{ false }}');
});

test('with several triggers only the chosen branch runs', () => {
  const f = dark();
  f.nodes.push({ id: 't2', type: 'trig_motion', cfg: { entity: 'binary_sensor.b', to: 'on' } }, { id: 'a2', type: 'act_device', cfg: { entity: 'light.b', op: 'turn_on' } });
  f.wires.push({ from: 't2', out: 0, to: 'a2' });
  const steps = testing.testSteps(compiler.compileFlow(testing.testPlan(f, { start: 't2' }).flow));
  assert.deepStrictEqual(plain(steps).map((s) => s.target.entity_id), ['light.b']);
});

test('delays in the test automation can be skipped', () => {
  const out = plain(testing.skippable([{ if: [{}], then: [{ delay: '00:05:00' }] }], 'x'));
  assert.deepStrictEqual(out[0].then[0], { wait_for_trigger: [{ trigger: 'event', event_type: 'x' }], timeout: '00:05:00', continue_on_timeout: true });
});

test('several wires from one output run in parallel', () => {
  const f = flow('a');
  f.nodes.push({ id: 'n3', type: 'act_device', cfg: { entity: 'light.b', op: 'turn_on' } }, { id: 'n4', type: 'act_device', cfg: { entity: 'light.c', op: 'turn_on' } });
  f.wires.push({ from: 'n1', out: 0, to: 'n3' }, { from: 'n1', out: 0, to: 'n4' });
  const actions = plain(compiler.compileFlow(f).automation.actions);
  assert.deepStrictEqual(actions[0].parallel.map((b) => b.sequence[0].target.entity_id), ['light.a', 'light.b', 'light.c']);
});
