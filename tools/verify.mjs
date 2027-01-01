import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v004');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="en"[^>]*\bdata-region="IN"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msExemptVal"/);
  assert.match(html, /id="msTaxableVal"/);
  assert.match(html, /id="msMonthlyVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Trilingual en + hi + zh-TW dictionary completeness (including update & recovery keys)', () => {
  const enKeys = Object.keys(messages.en).sort();
  const hiKeys = Object.keys(messages.hi).sort();
  const zhKeys = Object.keys(messages['zh-TW']).sort();
  assert.deepStrictEqual(hiKeys, enKeys);
  assert.deepStrictEqual(zhKeys, enKeys);
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages.en[field], `Missing en.${field}`);
    assert.ok(messages.hi[field], `Missing hi.${field}`);
    assert.ok(messages['zh-TW'][field], `Missing zh-TW.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel']) {
    assert.ok(messages.en[k] && messages.hi[k] && messages['zh-TW'][k], `missing key ${k}`);
  }
});

test('T1-URGENT statutory regression guard: Case 5 New Tax Regime (Sec 115BAC) strictly disallows HRA exemption (₹0)', () => {
  const oldRegime = calc.computeInHraExempt({ ...BASE_DEFAULTS, taxRegime: 'old' }, { evaluationDate: '2026-06-01' });
  assert.equal(oldRegime.ok, true);
  assert.equal(oldRegime.exemptHraInr, 18000000);
  assert.equal(oldRegime.taxableHraInr, 6000000);
  assert.equal(oldRegime.isNewRegimeDisallowed, false);

  const newRegime = calc.computeInHraExempt({ ...BASE_DEFAULTS, taxRegime: 'new' }, { evaluationDate: '2026-06-01' });
  assert.equal(newRegime.ok, true);
  assert.equal(newRegime.exemptHraInr, 0, 'New Tax Regime u/s 115BAC must return ₹0 exempt HRA');
  assert.equal(newRegime.taxableHraInr, 24000000, 'Full HRA must be taxable under New Tax Regime');
  assert.equal(newRegime.isNewRegimeDisallowed, true);
});

test('All 34 independent-hand-calculation Oracles match BOTH computeInHraExempt AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computeInHraExempt(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects malformed dates, out-of-window dates, grouped/3-decimal INR, Basic<=0, and invalid enums', () => {
  const engine = createCalculatorEngine(descriptor);

  const badCases = [
    [{ ...BASE_DEFAULTS, annualBasicDaInr: '0.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, annualBasicDaInr: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, annualBasicDaInr: '500000000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, annualBasicDaInr: '600,000.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, annualBasicDaInr: '600000.123' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, annualHraReceivedInr: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, annualHraReceivedInr: '240,000.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, annualRentPaidInr: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, annualRentPaidInr: '240,000.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, isMetroCity: 'metro' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, taxRegime: '115bac' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS }, '2026-02-30'],
    [{ ...BASE_DEFAULTS }, '2025-12-31'],
    [{ ...BASE_DEFAULTS }, '2027-01-01']
  ];

  for (const [inp, dt] of badCases) {
    assert.equal(calc.computeInHraExempt(inp, { evaluationDate: dt }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${dt}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: dt }).actionsAllowed, false, `native engine should reject ${JSON.stringify(inp)} @ ${dt}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('in-hra-exempt', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/in-hra-exempt/');
  assert.equal(shell.getCleanShareUrl('in-hra-exempt', { protocol: 'https:', origin: 'https://example.test', pathname: '/in-hra-exempt/' }), 'https://example.test/in-hra-exempt/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, taxRegime: 'invalid' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computeInHraExempt(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});
