const assert = require('node:assert/strict');
const test = require('node:test');
const path = require('node:path');
const { mkdirSync } = require('node:fs');
const { buildSync } = require('esbuild');

const root = path.resolve(__dirname, '../../..');
const output = path.join(root, '.test-build', 'multiplayer-center');
mkdirSync(output, { recursive: true });
const bundle = path.join(output, 'component.cjs');
const stubs = path.join(__dirname, '../maintenance-preview');
buildSync({ entryPoints: [path.join(root, 'src/ui/MultiplayerCenter.tsx')], outfile: bundle,
  bundle: true, platform: 'node', format: 'cjs', jsx: 'automatic',
  alias: { react: path.join(stubs, 'react-stub.cjs'), 'react/jsx-runtime': path.join(stubs, 'jsx-stub.cjs') } });
const { MultiplayerCenter } = require(bundle);

test('a delayed visible poll cannot restore a closed room, and hidden panels pause polling', async () => {
  const slots = [];
  let cursor = 0;
  let cleanup;
  globalThis.__hooks = {
    useState(initial) {
      const index = cursor++;
      if (!(index in slots)) slots[index] = initial;
      return [slots[index], value => { slots[index] = value; }];
    },
    useRef(initial) { const index = cursor++; return slots[index] ??= { current: initial }; },
    useEffect(effect) { if (!cleanup) cleanup = effect(); },
  };
  const document = new globalThis.EventTarget();
  document.hidden = false;
  globalThis.document = document;
  const open = { supported: true, relay: null, engineInstalled: true, games: [],
    room: { role: 'host', phase: 'waiting', transport: 'unknown', members: [] } };
  const closed = { ...open, room: null };
  let polls = 0;
  let leaves = 0;
  let returnOld;
  const deferred = new Promise(resolve => { returnOld = resolve; });
  globalThis.window = { oucl: { async multiplayer(input) {
    if (input.action === 'leave') { leaves++; return { ok: true, data: closed }; }
    polls++;
    return polls === 2 ? deferred : { ok: true, data: polls === 1 ? open : closed };
  } } };
  const render = () => { cursor = 0; return MultiplayerCenter({ enabled: true }); };
  const findClose = node => node?.type === 'button' && node.props.children === '关闭房间' ? node
    : [node?.props?.children].flat(Infinity).filter(child => child && typeof child === 'object').map(findClose).find(Boolean);
  const flush = async () => { for (let step = 0; step < 10; step++) await Promise.resolve(); };
  const visible = value => { document.hidden = !value; document.dispatchEvent(new globalThis.Event('visibilitychange')); };
  try {
    render();
    await flush();
    const close = findClose(render());
    assert.ok(close);
    visible(false);
    assert.equal(polls, 1);
    visible(true);
    assert.equal(polls, 2);
    close.props.onClick();
    close.props.onClick();
    await flush();
    assert.equal(leaves, 1);
    returnOld({ ok: true, data: open });
    await flush();
    assert.equal(findClose(render()), undefined);
    visible(false);
    assert.equal(polls, 2);
    visible(true);
    assert.equal(polls, 3);
    await flush();
  } finally { cleanup?.(); }
});
