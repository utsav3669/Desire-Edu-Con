export type CourseRecord = {
  id: string;
  title: string;
  countrySlug: "new-zealand" | "usa";
  country: string;
  level: string;
  subject: string;
  institution: string;
  location: string;
  qualification: string;
  duration: string;
  intake: string;
  tuitionMin: number;
  tuitionMax: number;
  currency: "NZD" | "USD";
  tuitionYear?: string;
  tuitionLabel: string;
  tuitionNote: string;
  officialUrl: string;
  admissionsUrl: string;
  englishRequirementsUrl?: string;
  tuitionUrl: string;
  durationUrl?: string;
  intakeUrl?: string;
  reviewedAt: string;
};

/** Starter records verified against the linked institutions' official pages. */
export const courseCatalogue: CourseRecord[] = [
  {
    id: "uoa-bcom-2027",
    title: "Bachelor of Commerce",
    countrySlug: "new-zealand",
    country: "New Zealand",
    level: "Bachelor's",
    subject: "Business and Commerce",
    institution: "University of Auckland",
    location: "Auckland City campus",
    qualification: "BCom",
    duration: "3 years full time",
    intake: "2027 Semester 1 or 2",
    tuitionMin: 51020,
    tuitionMax: 51020,
    currency: "NZD",
    tuitionYear: "2027",
    tuitionLabel: "NZD 51,020 estimated tuition for 2027 (120 points)",
    tuitionNote: "Indicative tuition only. Student Services Fee, books, travel, insurance and living costs are additional.",
    officialUrl: "https://www.auckland.ac.nz/en/study/study-options/find-a-study-option/bachelor-of-commerce-bcom.html",
    admissionsUrl: "https://www.auckland.ac.nz/en/study/study-options/find-a-study-option/bachelor-of-commerce-bcom.html",
    tuitionUrl: "https://www.auckland.ac.nz/en/study/fees-and-money-matters/tuition-fees/international-student-fees/undergraduate-international-fees.html",
    reviewedAt: "2026-12-08",
  },
  {
    id: "uoa-behons-2027",
    title: "Bachelor of Engineering (Honours)",
    countrySlug: "new-zealand",
    country: "New Zealand",
    level: "Bachelor's",
    subject: "Engineering",
    institution: "University of Auckland",
    location: "Auckland City campus",
    qualification: "BE(Hons)",
    duration: "4 years full time",
    intake: "2027 Semester 1 or 2",
    tuitionMin: 60910,
    tuitionMax: 60910,
    currency: "NZD",
    tuitionYear: "2027",
    tuitionLabel: "NZD 60,910 estimated tuition for 2027 (120 points)",
    tuitionNote: "Indicative tuition only. Student Services Fee, books, travel, insurance and living costs are additional.",
    officialUrl: "https://www.auckland.ac.nz/en/study/study-options/find-a-study-option/bachelor-of-engineering-honours-behons.html",
    admissionsUrl: "https://www.auckland.ac.nz/en/study/study-options/find-a-study-option/bachelor-of-engineering-honours-behons.html",
    tuitionUrl: "https://www.auckland.ac.nz/en/study/fees-and-money-matters/tuition-fees/international-student-fees/undergraduate-international-fees.html",
    reviewedAt: "2026-12-08",
  },
  {
    id: "uoa-bsc-compsci-2027",
    title: "Bachelor of Science (Computer Science major)",
    countrySlug: "new-zealand",
    country: "New Zealand",
    level: "Bachelor's",
    subject: "Science and Computer Science",
    institution: "University of Auckland",
    location: "Auckland City or Grafton campus",
    qualification: "BSc",
    duration: "3 years full time",
    intake: "2027 Semester 1 or 2",
    tuitionMin: 49582,
    tuitionMax: 60910,
    currency: "NZD",
    tuitionYear: "2027",
    tuitionLabel: "NZD 49,582–60,910 estimated tuition for 2027 (120 points; varies by courses)",
    tuitionNote: "The university publishes a range for the BSc because fees vary by courses. Student Services Fee, books, travel, insurance and living costs are additional.",
    officialUrl: "https://www.auckland.ac.nz/en/study/study-options/find-a-study-option/bachelor-of-science-bsc.html",
    admissionsUrl: "https://www.auckland.ac.nz/en/study/study-options/find-a-study-option/bachelor-of-science-bsc.html",
    tuitionUrl: "https://www.auckland.ac.nz/en/study/fees-and-money-matters/tuition-fees/international-student-fees/undergraduate-international-fees.html",
    reviewedAt: "2026-12-08",
  },
  {
    id: "suu-bs-cs-2026",
    title: "Bachelor of Science in Computer Science",
    countrySlug: "usa",
    country: "United States",
    level: "Bachelor's",
    subject: "Computer Science",
    institution: "Southern Utah University",
    location: "Cedar City, Utah",
    qualification: "BS",
    duration: "4-year bachelor's programme (institution brochure)",
    intake: "Fall or Spring; confirm current dates",
    tuitionMin: 22630,
    tuitionMax: 22630,
    currency: "USD",
    tuitionYear: "Current estimate page; recheck for intake",
    tuitionLabel: "USD 22,630 estimated tuition per academic year",
    tuitionNote: "The university's bachelor's annual-cost estimate. Student fees, course fees, books, housing and personal expenses are separate; estimate may change.",
    officialUrl: "https://www.suu.edu/degrees/bachelor/computer-science.html",
    admissionsUrl: "https://www.suu.edu/international/undergraduate-admission-requirements.html",
    tuitionUrl: "https://www.suu.edu/international/estimated-costs.html",
    durationUrl: "https://www.suu.edu/international/pdf/international-brochure.pdf",
    intakeUrl: "https://www.suu.edu/international/",
    reviewedAt: "2026-12-08",
  },
  {
    id: "unm-bs-cs-2027",
    title: "Bachelor of Science in Computer Science",
    countrySlug: "usa",
    country: "United States",
    level: "Bachelor's",
    subject: "Computer Science",
    institution: "University of New Mexico",
    location: "Albuquerque, New Mexico",
    qualification: "BSCS",
    duration: "120 semester credit hours; completion time varies by study plan",
    intake: "Fall 2027; check international deadlines",
    tuitionMin: 38850,
    tuitionMax: 38850,
    currency: "USD",
    tuitionYear: "2027–2028 academic year",
    tuitionLabel: "USD 38,850 estimated tuition and fees for 2027–28 (full time)",
    tuitionNote: "University-wide full-time estimate based on 15 credit hours. Course fees and individual costs may differ; confirm a programme-specific estimate with UNM.",
    officialUrl: "https://www.cs.unm.edu/programs-and-degrees/bachelors/graduation-requirements.html",
    admissionsUrl: "https://international.unm.edu/admission/undergraduate/requirements/academic.html",
    englishRequirementsUrl: "https://international.unm.edu/admission/undergraduate/requirements/eng_language.html",
    tuitionUrl: "https://international.unm.edu/undergraduate/scholarship-and-cost-of-attendance.html",
    intakeUrl: "https://international.unm.edu/undergraduate/application-timeline-and-steps.html",
    reviewedAt: "2026-12-08",
  },
];
