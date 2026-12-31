'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "in-hra-exempt",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "IN",
    "jurisdiction": "India — Income Tax Department / CBDT",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-04-01",
    "authority": "Income Tax Department of India (CBDT) — Income Tax Act 1961 Section 10(13A), Rule 2A, Section 115BAC, Form 12BB & Section 194-IB",
    "officialUrl": "https://www.incometaxindia.gov.in/Pages/tools/house-rent-allowance-calculator.aspx",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Kolkata",
    "sources": [
      "Income Tax Department of India — House Rent Allowance (HRA) Exemption Calculator: Section 10(13A) & Rule 2A (least of Actual HRA, Rent Paid minus 10% of Basic+DA, and 50% Metro / 40% Non-Metro).",
      "Income Tax Department of India (CBDT) — Section 115BAC New Tax Regime: Section 10(13A) HRA exemption is strictly disallowed (₹0 exempt) under the New Tax Regime.",
      "CBDT Circular No. 8/2013 & Rule 26C (Form 12BB) / Section 194-IB: Landlord PAN mandatory if annual rent > ₹1,00,000; tenant TDS u/s 194-IB applies if monthly rent > ₹50,000 (> ₹6,00,000/yr)."
    ],
    "exclusions": [
      "Excludes Section 80GG rent deduction for self-employed or salaried employees not receiving HRA.",
      "Excludes month-by-month mid-year salary, rent, or city changes (computed on uniform annual Basic+DA, HRA, and Rent totals)."
    ],
    "assumptions": [
      "All INR amounts are computed in exact integer paise (₹1.00 = 100 paise; zero IEEE-754 floats) with HALF_UP rounding to 2 decimal places.",
      "Metro 50% cap applies strictly to Delhi, Mumbai, Kolkata, and Chennai per Income Tax Rule 2A; Bengaluru, Hyderabad, Pune, and other cities use 40%."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "in-hra-exempt-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "in2026"
    }
  ],
  "format": {
    "currency": "INR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "annualBasicDaInr",
      "type": "money",
      "min": "100",
      "max": "50000000000",
      "default": "600000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "annualHraReceivedInr",
      "type": "money",
      "min": "0",
      "max": "50000000000",
      "default": "240000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "annualRentPaidInr",
      "type": "money",
      "min": "0",
      "max": "50000000000",
      "default": "240000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "isMetroCity",
      "type": "enum",
      "options": [
        "true",
        "false"
      ],
      "default": "true",
      "privacy": "private",
      "required": true
    },
    {
      "id": "taxRegime",
      "type": "enum",
      "options": [
        "old",
        "new"
      ],
      "default": "old",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "in2026": {
      "zero": "0",
      "one": "1",
      "ten": "10",
      "twelve": "12",
      "forty": "40",
      "fifty": "50",
      "hundred": "100",
      "tenThousand": "10000",
      "panThresholdPaise": "10000000",
      "tds194IbAnnualThresholdPaise": "60000000",
      "validMetroTable": {
        "true": "1",
        "false": "1"
      },
      "isMetroTable": {
        "true": "1",
        "false": "0"
      },
      "validRegimeTable": {
        "old": "1",
        "new": "1"
      },
      "isNewRegimeTable": {
        "old": "0",
        "new": "1"
      }
    }
  },
  "nodes": [
    {
      "id": "guardBasic",
      "op": "round.clamp",
      "args": [
        "$in.annualBasicDaInr"
      ],
      "hardMin": "100",
      "hardMax": "50000000000",
      "errorField": "annualBasicDaInr"
    },
    {
      "id": "guardHra",
      "op": "round.clamp",
      "args": [
        "$in.annualHraReceivedInr"
      ],
      "hardMin": "0",
      "hardMax": "50000000000",
      "errorField": "annualHraReceivedInr"
    },
    {
      "id": "guardRent",
      "op": "round.clamp",
      "args": [
        "$in.annualRentPaidInr"
      ],
      "hardMin": "0",
      "hardMax": "50000000000",
      "errorField": "annualRentPaidInr"
    },
    {
      "id": "metroValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validMetroTable",
        "$in.isMetroCity"
      ]
    },
    {
      "id": "guardMetro",
      "op": "round.clamp",
      "args": [
        "$n.metroValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "isMetroCity"
    },
    {
      "id": "regimeValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validRegimeTable",
        "$in.taxRegime"
      ]
    },
    {
      "id": "guardRegime",
      "op": "round.clamp",
      "args": [
        "$n.regimeValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "taxRegime"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ],
      "requires": [
        "$n.guardBasic",
        "$n.guardHra",
        "$n.guardRent",
        "$n.guardMetro",
        "$n.guardRegime"
      ]
    },
    {
      "id": "isMetroNum",
      "op": "lookup.exact",
      "args": [
        "$p.isMetroTable",
        "$in.isMetroCity"
      ],
      "requires": [
        "$n.guardMetro"
      ]
    },
    {
      "id": "isMetroBool",
      "op": "logic.eq",
      "args": [
        "$n.isMetroNum",
        "$p.one"
      ]
    },
    {
      "id": "isNewRegimeNum",
      "op": "lookup.exact",
      "args": [
        "$p.isNewRegimeTable",
        "$in.taxRegime"
      ],
      "requires": [
        "$n.guardRegime"
      ]
    },
    {
      "id": "isNewRegimeDisallowed",
      "op": "logic.eq",
      "args": [
        "$n.isNewRegimeNum",
        "$p.one"
      ]
    },
    {
      "id": "cityRatePctRaw",
      "op": "logic.if",
      "args": [
        "$n.isMetroBool",
        "$p.fifty",
        "$p.forty"
      ]
    },
    {
      "id": "cityRatePct",
      "op": "math.add",
      "args": [
        "$n.cityRatePctRaw",
        "$n.zeroVal"
      ]
    },
    {
      "id": "tenPercentBasicInr",
      "op": "math.mulDivRound",
      "args": [
        "$in.annualBasicDaInr",
        "$p.ten",
        "$p.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "cap1ActualHraInr",
      "op": "math.add",
      "args": [
        "$in.annualHraReceivedInr",
        "$n.zeroVal"
      ]
    },
    {
      "id": "rentMinusTenRaw",
      "op": "math.sub",
      "args": [
        "$in.annualRentPaidInr",
        "$n.tenPercentBasicInr"
      ]
    },
    {
      "id": "cap2RentMinus10Inr",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.rentMinusTenRaw"
      ]
    },
    {
      "id": "cap3CityCapInr",
      "op": "math.mulDivRound",
      "args": [
        "$in.annualBasicDaInr",
        "$n.cityRatePct",
        "$p.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "minCap1Cap2",
      "op": "math.min",
      "args": [
        "$n.cap1ActualHraInr",
        "$n.cap2RentMinus10Inr"
      ]
    },
    {
      "id": "oldRegimeExemptInr",
      "op": "math.min",
      "args": [
        "$n.minCap1Cap2",
        "$n.cap3CityCapInr"
      ]
    },
    {
      "id": "exemptHraInr",
      "op": "logic.if",
      "args": [
        "$n.isNewRegimeDisallowed",
        "$n.zeroVal",
        "$n.oldRegimeExemptInr"
      ]
    },
    {
      "id": "taxableHraInr",
      "op": "math.sub",
      "args": [
        "$in.annualHraReceivedInr",
        "$n.exemptHraInr"
      ]
    },
    {
      "id": "monthlyExemptHraInr",
      "op": "math.mulDivRound",
      "args": [
        "$n.exemptHraInr",
        "$p.one",
        "$p.twelve"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "monthlyTaxableHraInr",
      "op": "math.mulDivRound",
      "args": [
        "$n.taxableHraInr",
        "$p.one",
        "$p.twelve"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "hasHra",
      "op": "logic.gt",
      "args": [
        "$in.annualHraReceivedInr",
        "$n.zeroVal"
      ]
    },
    {
      "id": "safeHraDenom",
      "op": "logic.if",
      "args": [
        "$n.hasHra",
        "$in.annualHraReceivedInr",
        "$p.one"
      ]
    },
    {
      "id": "exemptPctRawBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.exemptHraInr",
        "$p.tenThousand",
        "$n.safeHraDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "exemptPctBps",
      "op": "logic.if",
      "args": [
        "$n.hasHra",
        "$n.exemptPctRawBps",
        "$n.zeroVal"
      ]
    },
    {
      "id": "maxPossibleOldInr",
      "op": "math.min",
      "args": [
        "$n.cap1ActualHraInr",
        "$n.cap3CityCapInr"
      ]
    },
    {
      "id": "maxPossibleExemptInr",
      "op": "logic.if",
      "args": [
        "$n.isNewRegimeDisallowed",
        "$n.zeroVal",
        "$n.maxPossibleOldInr"
      ]
    },
    {
      "id": "hasMaxPossible",
      "op": "logic.gt",
      "args": [
        "$n.maxPossibleExemptInr",
        "$n.zeroVal"
      ]
    },
    {
      "id": "optimalRentSum",
      "op": "math.add",
      "args": [
        "$n.maxPossibleExemptInr",
        "$n.tenPercentBasicInr"
      ]
    },
    {
      "id": "optimalAnnualRentInr",
      "op": "logic.if",
      "args": [
        "$n.hasMaxPossible",
        "$n.optimalRentSum",
        "$n.zeroVal"
      ]
    },
    {
      "id": "rentGapRaw",
      "op": "math.sub",
      "args": [
        "$n.optimalAnnualRentInr",
        "$in.annualRentPaidInr"
      ]
    },
    {
      "id": "rentGapForMaxExemptInr",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.rentGapRaw"
      ]
    },
    {
      "id": "landlordPanRequired",
      "op": "logic.gt",
      "args": [
        "$in.annualRentPaidInr",
        "$p.panThresholdPaise"
      ]
    },
    {
      "id": "tds194IbFlag",
      "op": "logic.gt",
      "args": [
        "$in.annualRentPaidInr",
        "$p.tds194IbAnnualThresholdPaise"
      ]
    }
  ],
  "outputs": [
    {
      "id": "exemptHraInr",
      "ref": "$n.exemptHraInr",
      "type": "money",
      "primary": true
    },
    {
      "id": "taxableHraInr",
      "ref": "$n.taxableHraInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "monthlyExemptHraInr",
      "ref": "$n.monthlyExemptHraInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "monthlyTaxableHraInr",
      "ref": "$n.monthlyTaxableHraInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "cap1ActualHraInr",
      "ref": "$n.cap1ActualHraInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "cap2RentMinus10Inr",
      "ref": "$n.cap2RentMinus10Inr",
      "type": "money",
      "primary": false
    },
    {
      "id": "cap3CityCapInr",
      "ref": "$n.cap3CityCapInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "tenPercentBasicInr",
      "ref": "$n.tenPercentBasicInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "cityRatePct",
      "ref": "$n.cityRatePct",
      "type": "integer",
      "primary": false
    },
    {
      "id": "exemptPctBps",
      "ref": "$n.exemptPctBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "maxPossibleExemptInr",
      "ref": "$n.maxPossibleExemptInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "optimalAnnualRentInr",
      "ref": "$n.optimalAnnualRentInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "rentGapForMaxExemptInr",
      "ref": "$n.rentGapForMaxExemptInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "landlordPanRequired",
      "ref": "$n.landlordPanRequired",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "tds194IbFlag",
      "ref": "$n.tds194IbFlag",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "isNewRegimeDisallowed",
      "ref": "$n.isNewRegimeDisallowed",
      "type": "boolean",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
