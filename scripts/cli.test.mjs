import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import test from 'node:test';

const { scripts } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
const hs = new URL('../node_modules/@hubspot/cli/bin/hs.js', import.meta.url);

for (const command of ['fetch', 'upload', 'watch']) {
  test(`${command} uses the installed CMS CLI and the DEV theme path`, () => {
    const [invocation] = scripts[`${command}:hubspot`].split(' && ');
    const [binary, namespace, action, ...args] = invocation.split(' ');
    assert.equal(binary, 'hs');
    assert.equal(namespace, 'cms');
    assert.equal(action, command);
    assert.ok(args.includes('/FreshJuiceDEV'));
    assert.ok(args.includes('./theme'));
    if (command === 'fetch') assert.ok(args.includes('--overwrite'));
    if (command === 'watch') assert.ok(args.includes('--initial-upload'));
    const result = spawnSync(process.execPath, [hs.pathname, namespace, action, ...args, '--help'], {
      encoding: 'utf8',
      timeout: 30_000,
    });
    assert.equal(result.status, 0, result.error?.message || result.stderr);
    assert.match(result.stdout, new RegExp(`^hs(?:\\.js)? cms ${command}`));
  });
}

test('builds bundled assets before starting or uploading', () => {
  assert.equal(scripts.prestart, 'run-s build:js build:tailwind');
  assert.equal(scripts['preupload:hubspot'], scripts.prestart);
});
