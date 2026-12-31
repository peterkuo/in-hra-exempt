# LAW-SPEC: India HRA Tax Exemption (Income Tax Act Section 10(13A) & Rule 2A — Old Regime Only) (`in-hra-exempt`)

## 1. Metadata & Effective Window
- **App Slug**: `in-hra-exempt`
- **Jurisdiction**: India (IN — Income Tax Department / CBDT)
- **Statute / Scheme**: Income Tax Act 1961 Section 10(13A) & Rule 2A — Exempt HRA = Least of (1) Actual HRA Received, (2) Rent Paid Minus 10% of Basic + DA, (3) 50% of Basic + DA (Metro: Delhi/Mumbai/Kolkata/Chennai) or 40% (Non-Metro); Strictly Old Tax Regime Only (₹0 Under New Regime Section 115BAC); Landlord PAN > ₹1,00,000/yr (CBDT Circular 8/2013 & Form 12BB); Tenant TDS > ₹50,000/mo (Section 194-IB)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-04-01`
- **Currency & Rounding**: INR (₹); exact integer paise (1 INR = 100 paise), rounded half-up to 2 decimal places (`HALF_UP`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Income Tax Department of India (incometaxindia.gov.in) | House Rent Allowance (HRA) Exemption Calculator — Section 10(13A) & Rule 2A (50% Metro / 40% Non-Metro / Rent - 10% Salary) | https://www.incometaxindia.gov.in/Pages/tools/house-rent-allowance-calculator.aspx |
| S2 | Income Tax Department of India (CBDT) | Section 115BAC New Tax Regime — Disallowance of Section 10(13A) HRA Exemption & Form 12BB / Sec 194-IB Rules | https://www.incometaxindia.gov.in/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `annualBasicDaInr` | money (INR, 2dp) | `1.00` .. `500000000.00` | `600000.00` | Annual Basic Salary + Dearness Allowance (forming part of retirement benefits); strictly `> 0`. |
| `annualHraReceivedInr` | money (INR, 2dp) | `0.00` .. `500000000.00` | `240000.00` | Actual annual HRA received from employer (`>= 0`). |
| `annualRentPaidInr` | money (INR, 2dp) | `0.00` .. `500000000.00` | `240000.00` | Actual annual rent paid by employee (`<= 10%` of Basic+DA -> `₹0` exemption). |
| `isMetroCity` | enum | `true` \| `false` | `true` | `true` (Delhi, Mumbai, Kolkata, Chennai) = `50%`; `false` (all other cities incl. Bengaluru, Hyderabad, Pune) = `40%`. |
| `taxRegime` | enum | `old` \| `new` | `old` | `new` tax regime (Section 115BAC) disallows Section 10(13A) -> `exemptHraInr = 0`, `taxableHraInr = annualHraReceivedInr`. |

### 3.2 Core Statutory Constants (Sec 10(13A) / Rule 2A / Sec 115BAC / Form 12BB / Sec 194-IB, S1, S2)
- `tenPercentBasicInr = roundHalfUp(annualBasicDaInr * 10 / 100)`
- `cap1ActualHraInr = annualHraReceivedInr`
- `cap2RentMinus10Inr = max(0, annualRentPaidInr - tenPercentBasicInr)`
- `cityRatePct = (isMetroCity == 'true') ? 50 : 40`
- `cap3CityCapInr = roundHalfUp(annualBasicDaInr * cityRatePct / 100)`
- `exemptHraInr = (taxRegime == 'new') ? 0 : min(cap1ActualHraInr, cap2RentMinus10Inr, cap3CityCapInr)`
- `taxableHraInr = annualHraReceivedInr - exemptHraInr`
- `landlordPanRequired = (annualRentPaidInr > 100000.00)` (CBDT Circular 8/2013 & Rule 26C Form 12BB)
- `tds194IbFlag = (annualRentPaidInr > 600000.00)` (Section 194-IB: monthly rent > ₹50,000)

### 3.3 Exact Calculation Algorithm
```text
tenPercentBasicInr = roundHalfUp(annualBasicDaInr * 10 / 100)
cap1ActualHraInr = annualHraReceivedInr
cap2RentMinus10Inr = max(0, annualRentPaidInr - tenPercentBasicInr)
cap3CityCapInr = roundHalfUp(annualBasicDaInr * (isMetroCity == 'true' ? 50 : 40) / 100)
oldRegimeExemptInr = min(cap1ActualHraInr, cap2RentMinus10Inr, cap3CityCapInr)
exemptHraInr = (taxRegime == 'new') ? 0 : oldRegimeExemptInr
taxableHraInr = annualHraReceivedInr - exemptHraInr
landlordPanRequired = annualRentPaidInr > 100000.00
tds194IbFlag = annualRentPaidInr > 600000.00
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Metro, Old Regime: Basic ₹6,00,000, HRA ₹2,40,000, Rent ₹2,40,000 -> min(2.4L, 1.8L, 3.0L) = ₹1,80,000 exempt, ₹60,000 taxable)**: `annualBasicDaInr=600000, annualHraReceivedInr=240000, annualRentPaidInr=240000, isMetroCity=true, taxRegime=old, exemptHraInr=180000, taxableHraInr=60000` (S1).
2. **Case 2 (Non-Metro cap binds: Basic ₹6,00,000, HRA ₹3,00,000, Rent ₹3,60,000 -> min(3.0L, 3.0L, 2.4L) = ₹2,40,000 exempt)**: `annualBasicDaInr=600000, annualHraReceivedInr=300000, annualRentPaidInr=360000, isMetroCity=false, taxRegime=old, exemptHraInr=240000, taxableHraInr=60000` (S1).
3. **Case 3 (Actual HRA cap binds: Basic ₹6,00,000, HRA ₹1,50,000, Rent ₹3,00,000, Metro -> min(1.5L, 2.4L, 3.0L) = ₹1,50,000 exempt, ₹0 taxable)**: `annualBasicDaInr=600000, annualHraReceivedInr=150000, annualRentPaidInr=300000, isMetroCity=true, taxRegime=old, exemptHraInr=150000, taxableHraInr=0` (S1).
4. **Case 4 (Rent <= 10% Basic: Basic ₹6,00,000, Rent ₹50,000 -> ₹0 exempt)**: `annualBasicDaInr=600000, annualHraReceivedInr=200000, annualRentPaidInr=50000, isMetroCity=true, taxRegime=old, exemptHraInr=0, taxableHraInr=200000` (S1).
5. **Case 5 (New Tax Regime selected -> Sec 10(13A) disallowed -> ₹0 exempt)**: `annualBasicDaInr=600000, annualHraReceivedInr=240000, annualRentPaidInr=240000, isMetroCity=true, taxRegime=new, exemptHraInr=0, taxableHraInr=240000` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified India Section 10(13A) / Rule 2A HRA exemption (min of actual HRA, rent-10% salary, 50% metro/40% non-metro; Old Regime only) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T4-B6 IN | `implementation-bug` | MISMATCH (HIGH): calc.js matches Cases 1-4, but lacks taxRegime (old vs new) guard so Case 5 returns ₹1,80,000 exempt instead of ₹0 under New Regime. | S1, S2 |
| 2026-12-31 | T1-URGENT #26 v1.2 Upgrade | `verified-enacted-in-force` | Fixed Case 5 by adding explicit `taxRegime` (`old` vs `new`, Sec 115BAC) guard in `descriptor.json` + compiled `calc.js` + UI; upgraded to `calculator-kit v1.2` (`v1.1.0-shell`) with 34 independent hand-calculated Oracles. | S1, S2 |
