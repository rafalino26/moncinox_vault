const test = require('node:test');
const assert = require('node:assert/strict');
const loadModule = require('./helpers/load-ts.cjs');

const DatePicker = () => null;

function form(props) {
  const changes = [];
  const Form = loadModule('src/app/components/TransactionCompose.tsx', {
    react: { useId: () => 'form-test', useState: value => [typeof value === 'function' ? value() : value, update => changes.push(update)], useRef: value => ({ current: value }) },
    './FormCompanion': () => null, './DatePicker': DatePicker, './ComposeDialog': () => null, './StitchMotion': { StitchActionLabel: () => null },
    './ChristmasDecor': { ChristmasCardIllustration: () => null, ChristmasFieldDecoration: () => null },
  }).default;
  const tree = Form(props);
  const nodes = [];
  function visit(value) {
    if (Array.isArray(value)) return value.forEach(visit);
    if (!value || typeof value !== 'object') return;
    nodes.push(value); visit(value.props?.children);
  }
  visit(tree);
  return { tree, changes, nodes, submit: nodes.find(node => node.type === 'form').props.onSubmit };
}
const input = { jumlah: 12345, tipe: 'tabungan', sumber: 'Pacar_Saya', tanggal: '2026-11-25', keterangan: 'Liburan' };

test('shared edit form preserves amount, owner, type and date when saving unchanged data', async () => {
  let saved; let closed = 0;
  const { nodes, submit } = form({ initial: input, onClose: () => { closed++; }, onSave: async value => { saved = value; } });
  assert.equal(nodes.find(node => node.type === 'input' && node.props.inputMode === 'numeric').props.value, '12.345');
  assert.equal(nodes.find(node => node.type === DatePicker).props.value, '2026-11-25');
  assert.equal(nodes.filter(node => node.type === 'button' && node.props['aria-pressed'] === true).length, 2);
  await submit({ preventDefault() {} });
  assert.deepEqual(saved, input); assert.equal(closed, 1);
});

test('shared form blocks double submission, waits for durability, and keeps itself open on save failure', async () => {
  let release; const gate = new Promise(resolve => { release = resolve; }); let calls = 0; let closed = 0;
  const { submit } = form({ initial: input, onSave: async () => { calls++; await gate; }, onClose: () => { closed++; } });
  const saving = submit({ preventDefault() {} });
  await submit({ preventDefault() {} }); assert.equal(calls, 1); assert.equal(closed, 0);
  release(); await saving; assert.equal(closed, 1);
  const failure = form({ initial: input, onSave: async () => { throw Error('Claimed by another tab'); }, onClose: () => assert.fail('must keep form open') });
  await failure.submit({ preventDefault() {} });
  assert.ok(failure.changes.includes('Claimed by another tab'));
});

test('income shares the same amount/submit UI while hiding irrelevant transaction fields', () => {
  const { nodes } = form({ income: true, subtitle: 'Puskasw', onSave: async () => {}, onClose: () => {} });
  assert.equal(nodes.filter(node => node.type === 'fieldset').length, 0);
  assert.equal(nodes.filter(node => node.type === 'input').length, 1);
  assert.ok(nodes.some(node => node.props?.className === 'compose-submit'));
});

function device(t, initialSource) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const values = new Map(initialSource ? [['moncinox:transaction-source:v1', initialSource]] : []);
  Object.defineProperty(globalThis, 'window', { configurable: true, value: { localStorage: {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  } } });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'window', previous);
    else delete globalThis.window;
  });
  return values;
}

const people = value => value.nodes.filter(node => node.props?.className === 'compose-person');
const newForm = () => form({ onSave: async () => {}, onClose: () => {} });

test('dragging the plus to a wallet only preselects that wallet for this form', t => {
  const values = device(t, 'Saya');
  const dragged = form({ source: 'Pacar_Saya', onSave: async () => {}, onClose: () => {} });
  assert.equal(people(dragged)[1].props['aria-pressed'], true);
  assert.equal(values.get('moncinox:transaction-source:v1'), 'Saya');
  assert.equal(people(newForm())[0].props['aria-pressed'], true);
});

test('new forms remember explicit wallet choices across closing/reopening without requiring a transaction', t => {
  const values = device(t);
  assert.equal(people(newForm())[0].props['aria-pressed'], true);
  people(newForm())[1].props.onClick();
  assert.equal(values.get('moncinox:transaction-source:v1'), 'Pacar_Saya');
  assert.equal(people(newForm())[1].props['aria-pressed'], true);
  people(newForm())[0].props.onClick();
  assert.equal(people(newForm())[0].props['aria-pressed'], true);
});

test('editing uses the record owner and never overwrites the remembered device preference', t => {
  const values = device(t, 'Pacar_Saya');
  const edit = form({ initial: { ...input, sumber: 'Saya' }, onSave: async () => {}, onClose: () => {} });
  assert.equal(people(edit)[0].props['aria-pressed'], true);
  people(edit)[1].props.onClick(); people(edit)[0].props.onClick();
  assert.equal(values.get('moncinox:transaction-source:v1'), 'Pacar_Saya');
  assert.equal(people(newForm())[1].props['aria-pressed'], true);
});

test('invalid or unavailable local storage falls back safely and wallet selection still works', t => {
  device(t, 'invalid-person');
  assert.equal(people(newForm())[0].props['aria-pressed'], true);
  Object.defineProperty(window, 'localStorage', { get() { throw Error('Storage blocked'); } });
  const blocked = newForm();
  assert.equal(people(blocked)[0].props['aria-pressed'], true);
  assert.doesNotThrow(() => people(blocked)[1].props.onClick());
  assert.ok(blocked.changes.includes('Pacar_Saya'));
});
