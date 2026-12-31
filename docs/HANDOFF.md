# HANDOFF — in-hra-exempt

- **Status**: `PUBLISHED_UPGRADED` (`v003`, pushed to `origin/main`)
- **Updated**: `2026-12-31`
- **Shell**: `calculator-kit v1.2` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: `docs/LAW-SPEC.md` — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS)
- **T1-URGENT #26 Fix**: Added explicit `taxRegime` (`old` vs `new`, Section 115BAC) guard so New Tax Regime strictly returns `₹0` HRA exemption and full HRA as taxable; preserved Rule 2A 50% Metro / 40% Non-Metro, Landlord PAN `> ₹1,00,000/yr` (Form 12BB), and Section 194-IB TDS `> ₹50,000/mo` (`> ₹6,00,000/yr`) checks.
- **Test Profile**: `tools/test-profile.json` (`R219 confirmed v003`)
- **Hard Gates**: All 8/8 gates PASS via `run-all-gates.mjs in-hra-exempt` (34 independent hand-calculated Oracles, 9 R230 probes, 0 lint errors/warnings, CDP desktop/mobile/print `overflow: false`)
- **Independent Jury 2.2 Audit**: **97/100 PASS** (Round 1, 0 P0 / 0 P1 / 1 minor P2)
