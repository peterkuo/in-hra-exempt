/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.inHraExemptCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('in-hra-exempt: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "in-hra-exempt-2026",
    region: "IN",
    taxYear: 2026,
    effectiveFrom: "2026-01-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-04-01",
    authority: "Income Tax Department of India (CBDT) — Income Tax Act 1961 Section 10(13A), Rule 2A, Section 115BAC, Form 12BB & Section 194-IB",
    officialUrl: "https://www.incometaxindia.gov.in/Pages/tools/house-rent-allowance-calculator.aspx",
    currency: "INR",
    timeZone: "Asia/Kolkata"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'in-hra-exempt-state-v2',
    mirrorV2: 'in-hra-exempt-mirror-v2',
    optIn: 'in-hra-exempt-optin-v2',
    optInGen: 'in-hra-exempt-optingen-v2',
    lang: 'in-hra-exempt-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "annualBasicDaInr": "600000.00",
  "annualHraReceivedInr": "240000.00",
  "annualRentPaidInr": "240000.00",
  "isMetroCity": "true",
  "taxRegime": "old"
});

  const PRESETS = Object.freeze({
  "metroOld": {
    "annualBasicDaInr": "600000.00",
    "annualHraReceivedInr": "240000.00",
    "annualRentPaidInr": "240000.00",
    "isMetroCity": "true",
    "taxRegime": "old"
  },
  "nonMetroCap": {
    "annualBasicDaInr": "600000.00",
    "annualHraReceivedInr": "300000.00",
    "annualRentPaidInr": "360000.00",
    "isMetroCity": "false",
    "taxRegime": "old"
  },
  "newRegimeZero": {
    "annualBasicDaInr": "600000.00",
    "annualHraReceivedInr": "240000.00",
    "annualRentPaidInr": "240000.00",
    "isMetroCity": "true",
    "taxRegime": "new"
  },
  "highRentTds": {
    "annualBasicDaInr": "1800000.00",
    "annualHraReceivedInr": "720000.00",
    "annualRentPaidInr": "660000.00",
    "isMetroCity": "false",
    "taxRegime": "old"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeInHraExempt: evaluate,
    evaluateRuntimeWithDrafts
  });
});
