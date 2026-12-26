# IN HRA Exemption Calc (`in-hra-exempt`)

**Live App**: https://peterkuo.github.io/in-hra-exempt/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable House Rent Allowance (HRA) tax exemption calculator for salaried taxpayers in India (`IN` region only). Implements **Section 10(13A) read with Rule 2A** (Old Tax Regime) minimum-of-3 comparison and checks the **Landlord PAN (> ₹1,00,000 / year)** requirement.

> **Disclaimer**: For local estimation reference only — not official tax, legal, or financial advice. Calculations follow India Income Tax Act Section 10(13A), Rule 2A, and CBDT Circular No. 8/2013 / Form 12BB constants (FY 2025–26 / AY 2026–27, Old Tax Regime).

## Features

- **Minimum-of-3 Rule 2A Engine**: Computes exempt HRA as the lowest of:
  1. Actual HRA received
  2. Actual rent paid minus 10% of Salary (`Basic + DA`)
  3. **50% of Salary** for Metro cities (**Delhi, Mumbai, Kolkata, Chennai**) or **40% of Salary** for Non-Metro cities (**Bengaluru, Hyderabad, Pune & others**)
- **Monthly / Annual Input Toggle**: Enter monthly payslip figures or annual Form 16 figures seamlessly, with Indian Rupee (`₹`, `en-IN` lakh/crore) grouping and `tabular-nums`.
- **Landlord PAN & Section 194-IB Checks**: Automatically flags when annual rent exceeds **₹1,00,000** (Landlord PAN mandatory for employer TDS exemption) and notes **Section 194-IB** when monthly rent exceeds ₹50,000.
- **Visual Comparison & Optimal Rent Hint**: Proportional breakdown bars highlight the binding Rule 2A ceiling and calculate the rent threshold needed to claim maximum possible exemption.
- **100% Local & Offline**: All preferences and inputs stay in browser `localStorage` on your device. Zero tracking of inputs, zero runtime CDN dependencies.
- **Languages**: Supports Hindi (`hi`) and English (`en`) UI per `(A)`-class region-specific Beta rules (`IN`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/in-hra-exempt/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
