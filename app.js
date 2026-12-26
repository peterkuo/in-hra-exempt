'use strict';

const el = id => document.getElementById(id);
const storageKey = 'in-hra-exempt.language';
const stateKey = 'in-hra-exempt.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_CONFIG);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_CONFIG);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_CONFIG);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

const inrFmt = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
function formatINR(amount) {
  return '₹' + inrFmt.format(Math.round(amount));
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'in-hra-exempt', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function updateLegRow(rowId, valId, barId, amount, maxVal, isBinding) {
  const row = el(rowId);
  const valNode = el(valId);
  const barNode = el(barId);
  if (!row || !valNode || !barNode) return;
  row.dataset.binding = String(isBinding);
  const pill = row.querySelector('.binding-pill');
  if (pill) pill.hidden = !isBinding;
  valNode.textContent = formatINR(amount);
  const pct = maxVal > 0 ? Math.min(100, Math.max(0, (amount / maxVal) * 100)) : 0;
  barNode.style.width = pct.toFixed(1) + '%';
}

function render() {
  const t = messages[currentLang()];
  const res = computeHraExemption(state);
  state = res.config;

  // Hero card
  el('exemptValue').textContent = formatINR(res.exemptAnnual);
  el('exemptSub').textContent = t.perMonthSub
    .replace('{monthly}', inrFmt.format(Math.round(res.exemptMonthly)))
    .replace('{pct}', String(Math.round(res.effectiveExemptPct)));
  el('taxableValue').textContent = formatINR(res.taxableAnnual);

  const statusPill = el('statusPill');
  if (res.exemptAnnual <= 0) {
    statusPill.dataset.status = 'zero';
    statusPill.textContent = t.statusZero;
  } else if (res.panRequired) {
    statusPill.dataset.status = 'pan';
    statusPill.textContent = t.statusPanWarn;
  } else {
    statusPill.dataset.status = 'exempt';
    statusPill.textContent = t.statusExempt;
  }

  const panBadge = el('panBadge');
  if (!res.hasRent) {
    panBadge.dataset.pan = 'none';
    panBadge.textContent = t.panNoRent;
  } else if (res.panRequired) {
    panBadge.dataset.pan = 'required';
    panBadge.textContent = t.panRequired;
  } else {
    panBadge.dataset.pan = 'optional';
    panBadge.textContent = t.panNotRequired;
  }

  // Segmented controls
  for (const btn of document.querySelectorAll('[data-period]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.period === state.period));
  }
  for (const btn of document.querySelectorAll('[data-city]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.city === state.cityTier));
  }

  // Sync numeric inputs with current period
  const isAnnual = state.period === 'annual';
  const factor = isAnnual ? 1 : 12;
  const syncInput = (inputId, altId, annualVal, stepMonthly, stepAnnual) => {
    const input = el(inputId);
    const displayVal = isAnnual ? annualVal : Math.round(annualVal / 12);
    if (document.activeElement !== input) input.value = String(displayVal);
    input.step = String(isAnnual ? stepAnnual : stepMonthly);
    el(altId).textContent = isAnnual
      ? formatINR(annualVal / 12) + ' / mo'
      : formatINR(annualVal) + ' / yr';
  };
  syncInput('basicInput', 'basicAlt', state.annualBasic, 1000, 12000);
  syncInput('hraInput', 'hraAlt', state.annualHra, 500, 6000);
  syncInput('rentInput', 'rentAlt', state.annualRent, 500, 6000);

  // Rule 2A 3-leg comparison bars
  el('legCityName').textContent = state.cityTier === 'metro' ? t.legCityCapMetro : t.legCityCapNonMetro;
  const maxLeg = Math.max(1, res.leg1ActualHra, res.leg2RentMinus10Pct, res.leg3CityCap);
  updateLegRow('legRowHra', 'legValHra', 'legBarHra', res.leg1ActualHra, maxLeg, res.bindingLeg === 'hra');
  updateLegRow('legRowRent', 'legValRent', 'legBarRent', res.leg2RentMinus10Pct, maxLeg, res.bindingLeg === 'rent');
  updateLegRow('legRowCity', 'legValCity', 'legBarCity', res.leg3CityCap, maxLeg, res.bindingLeg === 'city');

  // Insight box
  const insight = el('insightText');
  if (res.annualHra <= 0 || res.maxPossibleExemptAnnual <= 0) {
    insight.textContent = t.insightZeroRent.replace('{tenPct}', inrFmt.format(Math.round(res.tenPercentBasic)));
  } else if (res.exemptAnnual <= 0) {
    insight.textContent = t.insightZeroRent.replace('{tenPct}', inrFmt.format(Math.round(res.tenPercentBasic)));
  } else if (res.rentGapAnnual > 0) {
    insight.textContent = t.insightOptimal
      .replace('{max}', inrFmt.format(Math.round(res.maxPossibleExemptAnnual)))
      .replace('{optRent}', inrFmt.format(Math.round(res.optimalAnnualRent)))
      .replace('{gap}', inrFmt.format(Math.round(res.rentGapAnnual)));
  } else {
    insight.textContent = t.insightOptimalReached;
  }

  const tdsNotice = el('tdsNotice');
  tdsNotice.hidden = !res.tds194IBApplies;
  void factor;
}

// Event wiring
for (const btn of document.querySelectorAll('[data-period]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, period: btn.dataset.period });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-city]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, cityTier: btn.dataset.city });
    saveState();
    render();
  };
}

function wireMoneyField(inputId, downId, upId, fieldKey, stepMonthly, stepAnnual) {
  const input = el(inputId);
  const applyDisplayed = displayed => {
    const clean = Math.max(0, Number(displayed) || 0);
    const annual = state.period === 'annual' ? clean : clean * 12;
    state = normalizeConfig({ ...state, [fieldKey]: annual });
    saveState();
    render();
  };
  el(downId).onclick = () => {
    const delta = state.period === 'annual' ? stepAnnual : stepMonthly;
    const current = state.period === 'annual' ? state[fieldKey] : Math.round(state[fieldKey] / 12);
    applyDisplayed(Math.max(0, current - delta));
  };
  el(upId).onclick = () => {
    const delta = state.period === 'annual' ? stepAnnual : stepMonthly;
    const current = state.period === 'annual' ? state[fieldKey] : Math.round(state[fieldKey] / 12);
    applyDisplayed(current + delta);
  };
  input.oninput = () => {
    const v = Number(input.value);
    if (Number.isFinite(v) && v >= 0) applyDisplayed(v);
  };
  input.onblur = () => {
    input.value = String(state.period === 'annual' ? state[fieldKey] : Math.round(state[fieldKey] / 12));
  };
}

wireMoneyField('basicInput', 'basicDown', 'basicUp', 'annualBasic', 5000, 50000);
wireMoneyField('hraInput', 'hraDown', 'hraUp', 'annualHra', 2000, 20000);
wireMoneyField('rentInput', 'rentDown', 'rentUp', 'annualRent', 2000, 20000);

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = computeHraExemption(state);
  const panLabel = !res.hasRent ? t.panNoRent : res.panRequired ? t.panRequired : t.panNotRequired;
  const text = t.summaryTemplate
    .replace('{city}', state.cityTier === 'metro' ? t.cityMetro : t.cityNonMetro)
    .replace('{basic}', inrFmt.format(Math.round(state.annualBasic)))
    .replace('{hra}', inrFmt.format(Math.round(state.annualHra)))
    .replace('{rent}', inrFmt.format(Math.round(state.annualRent)))
    .replace('{exempt}', inrFmt.format(Math.round(res.exemptAnnual)))
    .replace('{exemptMo}', inrFmt.format(Math.round(res.exemptMonthly)))
    .replace('{taxable}', inrFmt.format(Math.round(res.taxableAnnual)))
    .replace('{pan}', panLabel);
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
      return;
    }
  } catch {}
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? t.copied : t.copyFallback);
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_CONFIG);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Global keyboard shortcut '?' to open Help when not typing in an input
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

// Global error boundary fallback
window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
