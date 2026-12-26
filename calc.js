'use strict';

// Income Tax Act, 1961 — Section 10(13A) read with Rule 2A (Old Tax Regime).
// CBDT Circular No. 8/2013 & Rule 26C (Form 12BB): Landlord PAN mandatory if annual rent > ₹1,00,000.
// Section 194-IB: Tenant TDS check if monthly rent > ₹50,000.
const PAN_ANNUAL_THRESHOLD = 100000;
const TDS_194IB_MONTHLY_THRESHOLD = 50000;
const MAX_AMOUNT = 100000000;

const DEFAULT_CONFIG = Object.freeze({
  schemaVersion: 1,
  period: 'monthly',
  cityTier: 'metro',
  annualBasic: 600000,
  annualHra: 300000,
  annualRent: 264000
});

function clampAmount(val, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.min(MAX_AMOUNT, Math.round(n));
}

function normalizeConfig(raw = {}) {
  const source = raw && typeof raw === 'object' ? raw : {};
  return {
    schemaVersion: 1,
    period: source.period === 'annual' ? 'annual' : 'monthly',
    cityTier: source.cityTier === 'nonMetro' ? 'nonMetro' : 'metro',
    annualBasic: clampAmount(source.annualBasic, DEFAULT_CONFIG.annualBasic),
    annualHra: clampAmount(source.annualHra, DEFAULT_CONFIG.annualHra),
    annualRent: clampAmount(source.annualRent, DEFAULT_CONFIG.annualRent)
  };
}

function computeHraExemption(rawConfig = {}) {
  const config = normalizeConfig(rawConfig);
  const { annualBasic, annualHra, annualRent, cityTier } = config;

  const leg1ActualHra = annualHra;
  const tenPercentBasic = annualBasic * 0.10;
  const leg2RentMinus10Pct = Math.max(0, annualRent - tenPercentBasic);
  const cityRate = cityTier === 'metro' ? 0.50 : 0.40;
  const leg3CityCap = annualBasic * cityRate;

  const exemptAnnual = Math.min(leg1ActualHra, leg2RentMinus10Pct, leg3CityCap);
  const taxableAnnual = Math.max(0, annualHra - exemptAnnual);

  const legs = [
    { key: 'hra', annual: leg1ActualHra },
    { key: 'rent', annual: leg2RentMinus10Pct },
    { key: 'city', annual: leg3CityCap }
  ];

  let bindingLeg = 'hra';
  const bindingLegs = [];
  if (annualHra === 0) {
    bindingLeg = 'hra';
    bindingLegs.push('hra');
  } else {
    for (const leg of legs) {
      if (Math.abs(leg.annual - exemptAnnual) < 0.01) {
        bindingLegs.push(leg.key);
      }
    }
    if (bindingLegs.includes('rent')) bindingLeg = 'rent';
    else if (bindingLegs.includes('hra')) bindingLeg = 'hra';
    else if (bindingLegs.includes('city')) bindingLeg = 'city';
  }

  const maxPossibleExemptAnnual = Math.min(leg1ActualHra, leg3CityCap);
  const optimalAnnualRent = maxPossibleExemptAnnual > 0 ? maxPossibleExemptAnnual + tenPercentBasic : 0;
  const rentGapAnnual = Math.max(0, optimalAnnualRent - annualRent);

  const panRequired = annualRent > PAN_ANNUAL_THRESHOLD;
  const monthlyRent = annualRent / 12;
  const tds194IBApplies = monthlyRent > TDS_194IB_MONTHLY_THRESHOLD;
  const effectiveExemptPct = annualHra > 0 ? (exemptAnnual / annualHra) * 100 : 0;

  return {
    config,
    cityRate,
    tenPercentBasic,
    leg1ActualHra,
    leg2RentMinus10Pct,
    leg3CityCap,
    exemptAnnual,
    exemptMonthly: exemptAnnual / 12,
    taxableAnnual,
    taxableMonthly: taxableAnnual / 12,
    bindingLeg,
    bindingLegs,
    maxPossibleExemptAnnual,
    optimalAnnualRent,
    rentGapAnnual,
    panRequired,
    hasRent: annualRent > 0,
    tds194IBApplies,
    effectiveExemptPct
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    PAN_ANNUAL_THRESHOLD,
    TDS_194IB_MONTHLY_THRESHOLD,
    DEFAULT_CONFIG,
    normalizeConfig,
    computeHraExemption
  };
}
