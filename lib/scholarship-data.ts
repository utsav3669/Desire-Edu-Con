export type ScholarshipRecord = {
  id: string;
  title: string;
  institution: string;
  country: string;
  level: string;
  type: string;
  coverage: string;
  eligibility: string;
  application: string;
  timing: string;
  officialUrl: string;
  reviewedAt: string;
};

/** A small dated starter set; the linked source controls current eligibility. */
export const scholarshipRecords: ScholarshipRecord[] = [
  {
    id: "vuw-undergraduate-international-2027",
    title: "VUW Undergraduate International Scholarship",
    institution: "Te Herenga Waka—Victoria University of Wellington",
    country: "New Zealand",
    level: "Undergraduate",
    type: "University award",
    coverage: "NZD 15,000 credited towards tuition for eligible international bachelor's students.",
    eligibility: "The university's current page describes the award for eligible international students enrolling in a bachelor's degree. Check the linked source for complete eligibility and any other conditions.",
    application: "The university says the scholarship is processed automatically after a programme application is accepted; confirm that the selected programme and applicant qualify.",
    timing: "No separate scholarship deadline is stated on the linked programme page. Programme application deadlines still apply.",
    officialUrl: "https://www.wgtn.ac.nz/study/sq/qualifications/undergraduate/bachelor-of-science?international=true&major=electronic-and-computer-systems",
    reviewedAt: "2026-12-08",
  },
  {
    id: "unm-international-amigo-2027",
    title: "International Amigo Scholarship",
    institution: "University of New Mexico",
    country: "United States",
    level: "Undergraduate",
    type: "Merit-based university award",
    coverage: "Reduces non-resident tuition to the resident rate. UNM lists an estimated value of over USD 27,000 per year; mandatory fees are not included.",
    eligibility: "UNM lists grade and test-score pathways for first-year and transfer applicants, non-immigrant status, and full-time undergraduate enrolment. Renewal rules apply and awards cannot be combined with certain other UNM awards.",
    application: "Undergraduate applicants are automatically considered; no separate scholarship form is listed.",
    timing: "Priority consideration dates shown for Fall: 15 March; Spring: 1 May. Confirm the dates for your intended year and make sure all materials arrive on time.",
    officialUrl: "https://international.unm.edu/undergraduate/scholarship-and-cost-of-attendance.html",
    reviewedAt: "2026-12-08",
  },
];
