const assert = require('node:assert/strict');
const { mkdirSync, mkdtempSync } = require('node:fs');
const path = require('node:path');
const { app } = require('electron');

const output = path.resolve('.test-build', 'multiplayer-electron');
mkdirSync(output, { recursive: true });
app.setPath('userData', mkdtempSync(path.join(output, 'userdata-')));
app.disableHardwareAcceleration();
delete process.env.OUCL_PORTABLE_ROOT;

const timeout = setTimeout(() => {
  console.error('MULTIPLAYER_ELECTRON_TIMEOUT');
  app.exit(1);
}, 30_000);

app.once('browser-window-created', (_event, window) => {
  window.webContents.once('did-finish-load', () => { void verify(window); });
});

async function verify(window) {
  try {
    const result = await window.webContents.executeJavaScript(`(async () => {
      const waitFor = async (get) => {
        for (let attempt = 0; attempt < 100; attempt++) {
          const value = get();
          if (value) return value;
          await new Promise(resolve => setTimeout(resolve, 50));
        }
        throw new Error('MULTIPLAYER_UI_NOT_READY');
      };
      await waitFor(() => document.querySelector('[data-status="connected"]'));
      const button = (selector, label) => Array.from(document.querySelectorAll(selector))
        .find(item => item.textContent.trim() === label);
      (await waitFor(() => button('.top-nav button', '工具箱'))).click();
      const roomTab = await waitFor(() => button('.feature-center-tabs button', '联机中心'));
      roomTab.click();
      await waitFor(() => roomTab.getAttribute('aria-pressed') === 'true');
      return {
        handshake: await window.oucl.handshake(),
        room: await window.oucl.multiplayer({ action: 'snapshot' }),
        noNode: typeof require === 'undefined' && typeof process === 'undefined',
        tabs: Array.from(document.querySelectorAll('.feature-center-tabs button'), item => item.textContent.trim()),
      };
    })()`);
    assert.equal(result.noNode, true);
    assert.equal(result.handshake.ok, true);
    assert.ok(result.handshake.data.capabilities.includes('multiplayer.v1'));
    for (const capability of ['accounts.online.v1', 'skin.v1', 'web-extensions.v1']) {
      assert.ok(!result.handshake.data.capabilities.includes(capability), capability);
    }
    assert.equal(result.room.ok, true);
    assert.deepEqual(result.tabs, ['工具箱', '联机中心']);
    clearTimeout(timeout);
    console.log('MULTIPLAYER_ELECTRON_PASS', process.versions.electron);
    app.quit();
  } catch (error) {
    clearTimeout(timeout);
    console.error(error);
    app.exit(1);
  }
}

require('../dist/main/index.cjs');
