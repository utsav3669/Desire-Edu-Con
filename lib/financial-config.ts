/**
 * Verified financial values can be supplied here when Desire approves them.
 * Empty defaults are intentional: the public calculator must not invent costs
 * or exchange rates.
 */
export const financialDefaults = {
  reviewedAt: "2026-12-08",
  rates: {
    NZD: { nprPerUnit: "", effectiveDate: "", sourceUrl: "" },
    USD: { nprPerUnit: "", effectiveDate: "", sourceUrl: "" },
  },
  costs: {
    tuitionPerYear: "",
    tuitionDeposit: "",
    livingPerYear: "",
    accommodationPerYear: "",
    insurancePerYear: "",
    visaFee: "",
    medicalExam: "",
    englishTest: "",
    documents: "",
    airfare: "",
    settlement: "",
    otherOneTime: "",
    otherAnnual: "",
  },
} as const;
