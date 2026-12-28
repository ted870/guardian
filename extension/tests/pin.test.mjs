// Code parent : empreinte seulement, et blocage qui double après chaque série de mauvais
// codes (1 min, 2, 4… jusqu'à 1 h). Sans navigateur : chrome.storage et l'horloge sont simulés.
// Lancer : node --test extension/tests/pin.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';

const store = {};
globalThis.chrome = {
  runtime: { getManifest: () => ({ version: 'test' }) },
  storage: {
    local: {
      get: async (keys) => Object.fromEntries([keys].flat().filter((k) => k in store).map((k) => [k, structuredClone(store[k])])),
      set: async (values) => Object.assign(store, structuredClone(values)),
    },
  },
};
let now = Date.UTC(2026, 11, 28, 10);
Date.now = () => now;

const { checkPin, savePin } = await import('../common.js');

async function fiveWrong() {
  let last;
  for (let i = 0; i < 5; i++) last = await checkPin('0000');
  return last;
}

test('seule l\'empreinte du code est gardée', async () => {
  await savePin('1234');
  assert.ok(!JSON.stringify(store.pin).includes('1234'));
  assert.deepEqual(await checkPin('1234'), { ok: true });
});

test('5 mauvais codes bloquent 1 minute, même le bon code', async () => {
  for (let i = 0; i < 4; i++) assert.deepEqual(await checkPin('0000'), { ok: false, waitS: 0 });
  assert.deepEqual(await checkPin('0000'), { ok: false, waitS: 60 });
  const locked = await checkPin('1234');
  assert.equal(locked.ok, false);
  assert.ok(locked.waitS > 0);
});

test('chaque nouveau blocage dure deux fois plus longtemps, jusqu\'à 1 heure', async () => {
  const waits = [];
  for (let round = 0; round < 8; round++) {
    now += 61 * 60_000; // le blocage précédent est fini
    waits.push((await fiveWrong()).waitS);
  }
  assert.deepEqual(waits, [120, 240, 480, 960, 1920, 3600, 3600, 3600]);
});

test('le bon code efface les blocages', async () => {
  now += 61 * 60_000;
  assert.deepEqual(await checkPin('1234'), { ok: true });
  assert.equal(store.pinFails, null);
  assert.equal((await fiveWrong()).waitS, 60);
});
