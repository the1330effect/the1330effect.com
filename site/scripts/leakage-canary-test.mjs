#!/usr/bin/env node
// Negative test for the leakage check. Builds the TEST fixtures as if "now" were 2100-01-01
// (so the far-future canary fixture IS rendered), then runs check-leakage with the real clock.
// The check MUST fail and MUST name the canary; otherwise this test fails.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const OUT = 'dist-canary';
const env = {
  ...process.env,
  STAGING: 'true',
  PUBLIC_RELEASE_GATE_OPEN: 'true',
  CONTENT_ROOT: 'test-fixtures',
  OUT_DIR: OUT,
  RELEASE_GATE_NOW_OVERRIDE: '2100-01-01',
  MIRROR: '',
  ASTRO_TELEMETRY_DISABLED: '1',
};
const run = (cmd, args, e = env) => spawnSync(cmd, args, { env: e, encoding: 'utf8' });

let ok = false;
try {
  const b = run('npx', ['astro', 'build']);
  if (b.status !== 0) throw new Error('canary build failed:\n' + b.stdout + b.stderr);
  const p = run('npx', ['pagefind', '--site', OUT]);
  if (p.status !== 0) throw new Error('pagefind failed:\n' + p.stdout + p.stderr);
  if (!fs.existsSync(`${OUT}/episode/0099/index.html`)) throw new Error('canary page was not rendered; test is not meaningful');
  if (!fs.existsSync(`${OUT}/rama/99/index.html`)) throw new Error('collection canary page was not rendered; test is not meaningful');
  const { RELEASE_GATE_NOW_OVERRIDE, ...checkEnv } = env;
  const c = run('node', ['scripts/check-leakage.mjs', OUT], checkEnv);
  const out = c.stdout + c.stderr;
  ok = c.status === 1 && out.includes('episode 99') && out.includes('piece RAM-0099') && out.includes('rama piece 99')
    && out.includes('pagefind');
  console.log(out.split('\n').slice(0, 14).join('\n'));
  console.log(ok ? 'leakage-canary-test: PASS (check correctly failed on the future canary, incl. search index)'
    : 'leakage-canary-test: FAIL (check did not catch the canary)');
} catch (e) {
  console.error(e.message);
} finally {
  fs.rmSync(OUT, { recursive: true, force: true });
}
process.exit(ok ? 0 : 1);
