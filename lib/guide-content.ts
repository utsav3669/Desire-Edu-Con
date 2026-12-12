export type GuideBlock = { heading: string; body: string; bullets?: string[] };
export type GuidePageContent = {
  slug: string;
  title: string;
  eyebrow: string;
  intro: string;
  blocks: GuideBlock[];
  officialLinks: { label: string; href: string }[];
  landing?: boolean;
};

const nzStudy = "https://www.studywithnewzealand.govt.nz/en/study-options/study-options";
const nzVisa = "https://www.immigration.govt.nz/visas/fee-paying-student-visa/";
const nzFunds = "https://www.immigration.govt.nz/process-to-apply/applying-for-a-visa/providing-evidence-and-documents-to-support-your-visa-application/student-fund-requirements/";
const nzWork = "https://www.immigration.govt.nz/visas/post-study-work-visa/";
const nzDeclaration = "https://www.travellerdeclaration.govt.nz/";
const usStudy = "https://educationusa.state.gov/your-5-steps-us-study";
const usVisa = "https://travel.state.gov/content/travel/en/us-visas/study/student-visa.html";
const sevp = "https://studyinthestates.dhs.gov/students";

const NZ: GuidePageContent[] = [
  { slug: "bachelors", title: "Bachelor’s study in New Zealand", eyebrow: "Undergraduate planning", intro: "Compare undergraduate study by subject, qualification, provider, entry requirements, campus and cost. The right starting point is a shortlist built around your academic record and goals.", landing: true, blocks: [
    { heading: "Start with the qualification", body: "New Zealand bachelor’s degrees are offered by universities and other approved providers. Course length, structure, entry criteria and professional recognition depend on the programme. Check the qualification and course page directly with the provider." },
    { heading: "Build a realistic shortlist", body: "Compare a small number of courses using the same criteria so that differences are visible.", bullets: ["Required subjects and academic results", "English language evidence and accepted tests", "Tuition, location, course duration and intake", "Provider support and official application steps"] },
    { heading: "Prepare the next step", body: "Keep a list of open questions and check the current programme page before applying. Desire can help you organise the research and application checklist; the provider decides admission." },
  ], officialLinks: [{ label: "Study with New Zealand: study options", href: nzStudy }, { label: "Immigration New Zealand: student visa", href: nzVisa }] },
  { slug: "masters", title: "Master’s study in New Zealand", eyebrow: "Postgraduate planning", intro: "A postgraduate shortlist should connect your previous study and experience with the entry criteria, structure and outcome of each programme.", landing: true, blocks: [
    { heading: "Match your prior study", body: "Master’s admission rules vary by subject and provider. Some programmes ask for a related degree, specific coursework, work experience, a portfolio or research preparation. Read the exact course page." },
    { heading: "Compare course structure", body: "Check whether the programme is coursework, research, professional or mixed; note the duration, delivery mode, thesis requirements and campus." },
    { heading: "Plan funding and timing", body: "Compare published tuition and scholarship conditions with your own funding plan. Confirm the current intake, application deadline and visa requirements from official sources." },
  ], officialLinks: [{ label: "Study with New Zealand: study options", href: nzStudy }, { label: "Immigration New Zealand: student visa", href: nzVisa }] },
  { slug: "universities", title: "Universities in New Zealand", eyebrow: "Provider research", intro: "Use official provider pages to compare course fit, location, academic environment and student support. A listing here is a research starting point and does not indicate a recruitment partnership.", blocks: [
    { heading: "Compare by programme", body: "Begin with the subject and qualification. Provider names alone do not show whether a course meets your academic, professional or budget goals." },
    { heading: "Check official details", body: "Confirm the campus, delivery mode, entry criteria, fees, application dates and international student support on the university’s own site." },
    { heading: "Ask for clarification", body: "If course pages conflict or do not explain a requirement, ask the provider for written clarification before making a decision." },
  ], officialLinks: [{ label: "Study with New Zealand: study options", href: nzStudy }, { label: "University of Auckland: international applications", href: "https://www.auckland.ac.nz/en/study/international-students/how-to-apply.html" }] },
  { slug: "polytechnics", title: "Polytechnics and institutes", eyebrow: "Applied learning", intro: "New Zealand has providers with applied and vocational learning options as well as university programmes. Compare the exact qualification, provider status and progression pathway before applying.", blocks: [
    { heading: "Check the qualification and provider", body: "Read the qualification level, learning outcomes, practical components and any registration or professional recognition details directly from the provider." },
    { heading: "Understand progression", body: "If a course is part of a pathway, confirm in writing which later programme it can lead to and what conditions apply." },
    { heading: "Review delivery and support", body: "Check campus, teaching format, practical placement expectations, academic support and the provider’s international learner information." },
  ], officialLinks: [{ label: "Study with New Zealand: study options", href: nzStudy }, { label: "NZQA: qualifications and providers", href: "https://www2.nzqa.govt.nz/" }] },
  { slug: "popular-courses", title: "Course areas to explore", eyebrow: "Subject discovery", intro: "Explore subject areas as a starting point, then narrow the search to specific programmes whose requirements and outcomes match your plans.", blocks: [
    { heading: "Start with a subject question", body: "Which topics do you enjoy, what have you already studied, and what skills do you want to develop? Use these answers to focus the course search." },
    { heading: "Research the actual programme", body: "Course names can sound similar while the content differs. Compare modules, prerequisites, study mode, assessment and any placement requirements." },
    { heading: "Confirm outcomes", body: "Check the qualification awarded and any professional recognition on the provider’s official site. Do not assume that a course leads to a particular job or visa outcome." },
  ], officialLinks: [{ label: "Study with New Zealand: study options", href: nzStudy }] },
  { slug: "tuition-and-living-costs", title: "Tuition and living costs in New Zealand", eyebrow: "Budget planning", intro: "There is no single cost that fits every programme or city. Use provider fee information and a personal monthly budget to estimate the full commitment.", blocks: [
    { heading: "Build a course-specific estimate", body: "Record tuition, deposit, course duration, accommodation, food, transport, insurance, travel and one-time setup expenses. Check whether a quoted fee applies to your intake and study load." },
    { heading: "Use official financial guidance", body: "Immigration New Zealand publishes student fund evidence rules. The amount and evidence that apply depend on the study and applicant; check the live official page before applying." },
    { heading: "Leave room for changes", body: "Keep the source URL and the date beside every cost. Fees and exchange rates can change; use the calculator as a planning worksheet rather than an official quote." },
  ], officialLinks: [{ label: "Immigration New Zealand: student fund requirements", href: nzFunds }, { label: "Study with New Zealand: cost of living", href: "https://www.studywithnewzealand.govt.nz/en/live-work/cost-of-living" }] },
  { slug: "scholarships", title: "Scholarships in New Zealand", eyebrow: "Funding research", intro: "Scholarships can be competitive and may cover only part of the cost. Confirm eligibility, award terms and deadlines with the institution or scholarship administrator.", blocks: [
    { heading: "Search provider award pages", body: "Check awards by nationality, study level, subject, academic record and intake. Note whether a separate application is required." },
    { heading: "Read award conditions", body: "Compare amount, duration, renewal criteria, exclusions and whether the award can be combined with other funding." },
    { heading: "Keep a backup plan", body: "Do not commit to a study budget on the assumption that an unconfirmed award will be granted." },
  ], officialLinks: [{ label: "University of Auckland: international scholarships", href: "https://www.auckland.ac.nz/en/study/scholarships-and-awards/scholarship-types/scholarships-for-international-students.html" }, { label: "Study with New Zealand: scholarships", href: "https://www.studywithnewzealand.govt.nz/en/study-options/scholarships" }] },
  { slug: "admission-requirements", title: "Admission requirements", eyebrow: "Application planning", intro: "Admission criteria are set by each provider and programme. Check the exact course page and intake before collecting documents or paying an application fee.", blocks: [
    { heading: "Check academic prerequisites", body: "Record required subjects, minimum grades, prior qualifications, work experience and any portfolio, interview or test requirement." },
    { heading: "Confirm English evidence", body: "Accepted test types, minimum scores and validity periods vary. Verify the current rule with the institution." },
    { heading: "Organise a complete application", body: "Prepare certified academic records, identity information, references or statements where requested, and any required translations." },
  ], officialLinks: [{ label: "Study with New Zealand: how to apply", href: "https://www.studywithnewzealand.govt.nz/en/study-options/how-to-apply" }, { label: "Immigration New Zealand: student visa", href: nzVisa }] },
  { slug: "financial-documentation", title: "Financial documentation for New Zealand", eyebrow: "Evidence organisation", intro: "Financial evidence should be accurate, traceable and consistent with the applicant’s circumstances. Immigration New Zealand may ask for evidence of both funds and their source.", blocks: [
    { heading: "Gather records that explain the funds", body: "Potential evidence can include bank statements, fixed-term deposits, scholarship letters or education loan records. The live INZ guidance describes accepted evidence and can change." },
    { heading: "Explain unusual transactions", body: "If an account has recent or large deposits, prepare a truthful explanation and supporting records showing where the funds came from." },
    { heading: "Keep every document genuine", body: "Desire does not recommend fabricated income, artificial bank balances, temporary borrowed funds or misleading documents. Ask a counsellor how to organise genuine records." },
  ], officialLinks: [{ label: "Immigration New Zealand: student fund requirements", href: nzFunds }, { label: "Immigration New Zealand: fee-paying student visa", href: nzVisa }] },
  { slug: "student-visa", title: "Student visa guidance", eyebrow: "Official process", intro: "Use the official Immigration New Zealand visa page for current eligibility, evidence and application steps. A consultancy can help organise information but cannot predict or guarantee a decision.", blocks: [
    { heading: "Read the current visa conditions", body: "Requirements can depend on study type, provider, applicant circumstances and the date of application. Follow the live official page and its linked evidence guides." },
    { heading: "Prepare clear supporting records", body: "Keep the offer of place, tuition evidence, financial records, identity documents and health or character documents requested for your case." },
    { heading: "Check before submission", body: "Use the application checklist on the official site, confirm details are consistent and submit through the channel specified by Immigration New Zealand." },
  ], officialLinks: [{ label: "Immigration New Zealand: fee-paying student visa", href: nzVisa }, { label: "Immigration New Zealand: student fund requirements", href: nzFunds }] },
  { slug: "post-study-work", title: "Post-study work information", eyebrow: "Understand possible pathways", intro: "Post-study work options depend on the qualification completed, where it was studied and current immigration rules. Eligibility is not automatic and should be checked on the official site.", blocks: [
    { heading: "Match the qualification", body: "Immigration New Zealand lists eligible qualifications and conditions for a Post-Study Work Visa. Review the current qualification table and application timing." },
    { heading: "Do not choose a course on assumption", body: "A study programme does not guarantee a work visa, job or residence outcome. Check current rules before enrolling." },
    { heading: "Recheck close to graduation", body: "Rules and qualifying lists may change during a multi-year programme. Revisit the official source when planning your next step." },
  ], officialLinks: [{ label: "Immigration New Zealand: Post-Study Work Visa", href: nzWork }] },
  { slug: "pre-departure", title: "Before you leave for New Zealand", eyebrow: "Departure preparation", intro: "Use a calm checklist to prepare travel, documents, accommodation details and arrival information. Keep originals and accessible copies of important records.", blocks: [
    { heading: "Travel and entry documents", body: "Check passport validity, visa conditions, offer and enrolment documents, travel details and any instructions from your provider." },
    { heading: "Health, insurance and essentials", body: "Review provider insurance requirements, medication and prescription arrangements, accommodation contact details and essential emergency numbers." },
    { heading: "Pack with biosecurity in mind", body: "Declare items when required. New Zealand has strict customs and biosecurity rules; check current official guidance before packing food, plant or animal products." },
  ], officialLinks: [{ label: "New Zealand Traveller Declaration", href: nzDeclaration }, { label: "New Zealand Customs: arriving in New Zealand", href: "https://www.customs.govt.nz/personal/travel-to-and-from-new-zealand/arriving-in-new-zealand/" }] },
  { slug: "arrival-settlement", title: "Arrival and settling in New Zealand", eyebrow: "Your first days", intro: "Plan the practical first steps before travel and confirm local instructions with your provider. This guide offers information and does not promise accommodation, airport pickup or other services.", blocks: [
    { heading: "Complete the traveller declaration", body: "The New Zealand Traveller Declaration is free and required for each traveller. Check the official site for when and how to submit it." },
    { heading: "Follow customs and biosecurity rules", body: "Declare goods when required and check the latest rules for food, plant, animal and outdoor equipment items." },
    { heading: "Settle into study", body: "Confirm provider check-in, enrolment, transport, SIM, banking and healthcare instructions. Keep your accommodation address and emergency contacts accessible." },
  ], officialLinks: [{ label: "New Zealand Traveller Declaration", href: nzDeclaration }, { label: "New Zealand Customs: arriving in New Zealand", href: "https://www.customs.govt.nz/personal/travel-to-and-from-new-zealand/arriving-in-new-zealand/" }] },
];

const USA: GuidePageContent[] = [
  { slug: "bachelors", title: "Bachelor’s study in the United States", eyebrow: "Undergraduate planning", intro: "U.S. undergraduate programmes differ in academic structure, campus setting, costs and admissions. Compare each institution and course using its official information.", landing: true, blocks: [
    { heading: "Explore the academic structure", body: "Many U.S. bachelor’s programmes allow a mix of general education and major study, but degree requirements differ by institution. Confirm the curriculum and total credits for the course." },
    { heading: "Compare admission requirements", body: "Check school records, English evidence, test policies, essays, recommendations, portfolio requirements and application rounds for the exact institution." },
    { heading: "Understand the full cost", body: "Review the school’s published cost of attendance and the estimate it issues for your student record. Costs vary by school, location and personal circumstances." },
  ], officialLinks: [{ label: "EducationUSA: five steps to U.S. study", href: usStudy }, { label: "U.S. Department of State: student visa", href: usVisa }] },
  { slug: "masters", title: "Master’s study in the United States", eyebrow: "Postgraduate planning", intro: "Graduate study is specialised. Compare academic prerequisites, programme format, faculty or research fit, funding and application timing before making a shortlist.", landing: true, blocks: [
    { heading: "Match the programme to your background", body: "Requirements may include a related bachelor’s degree, prerequisites, work experience, writing samples, a portfolio or standardised tests. Check the department’s page." },
    { heading: "Compare programme structure", body: "Note course credits, thesis or capstone options, duration, teaching format and the campus where study takes place." },
    { heading: "Plan funding with the institution", body: "Ask the school about current tuition, living estimates and any assistantship or scholarship process. Do not assume aid is guaranteed." },
  ], officialLinks: [{ label: "EducationUSA: five steps to U.S. study", href: usStudy }, { label: "U.S. Department of State: student visa", href: usVisa }] },
  { slug: "universities", title: "U.S. university directory and profiles", eyebrow: "Provider research", intro: "The U.S. higher education system includes universities, colleges and specialist institutions. Use official school pages to verify details; this directory is not a partner list.", blocks: [
    { heading: "Compare providers by fit", body: "Consider the academic programme, campus size, location, support services, accreditation information and total cost. A familiar name alone is not enough." },
    { heading: "Read each profile at the source", body: "Confirm admissions criteria, English requirements, tuition estimates, deadlines, scholarships and the steps for international applicants on the official school site." },
    { heading: "Distinguish research from partnership", body: "Institution names shown on this site are provided for research. Desire will identify a formal partner only after current written approval and logo permission are supplied." },
  ], officialLinks: [{ label: "EducationUSA: find a U.S. institution", href: "https://educationusa.state.gov/your-5-steps-us-study/research-your-options" }, { label: "U.S. Department of State: student visa", href: usVisa }] },
  { slug: "verified-partners", title: "Institution relationships", eyebrow: "Clear status information", intro: "No institution is presented here as a verified recruitment partner unless Desire provides current written confirmation and permission to display its name or logo.", blocks: [
    { heading: "Research listings are not partnerships", body: "A school may appear in public directory content for research purposes. That does not imply a contract, commission arrangement, preferred status or admission relationship." },
    { heading: "What confirmation requires", body: "Partner claims should be supported by an approved agreement, current dates, a named institution contact and permission for public branding." },
    { heading: "Check directly with the institution", body: "Students can confirm whether an adviser is recognised by asking the school through its official admissions or agent contact." },
  ], officialLinks: [{ label: "EducationUSA: research your U.S. study options", href: "https://educationusa.state.gov/your-5-steps-us-study/research-your-options" }] },
  { slug: "scholarships-and-financial-aid", title: "Scholarships and financial aid", eyebrow: "Funding research", intro: "Funding varies by institution, course, study level, applicant profile and deadlines. Verify current availability and terms with the institution’s official award page.", blocks: [
    { heading: "Search institution award pages", body: "Check eligibility by nationality, academic history, subject and level. Confirm whether international applicants are included and whether a separate form is needed." },
    { heading: "Read the award conditions", body: "Record amount, coverage, renewal criteria, minimum academic conditions and any restrictions on combining awards." },
    { heading: "Plan for the remaining cost", body: "A scholarship may cover only part of tuition or living expenses. Do not treat an award as confirmed until the institution provides written notice." },
  ], officialLinks: [{ label: "University of New Mexico: scholarships and cost of attendance", href: "https://international.unm.edu/misc/scholarship-and-cost-of-attendance.html" }, { label: "EducationUSA: funding your U.S. studies", href: "https://educationusa.state.gov/your-5-steps-us-study/finance-your-studies" }] },
  { slug: "stem", title: "STEM study options", eyebrow: "Programme research", intro: "Science, technology, engineering and mathematics programmes range from broad degrees to highly specialised study. Check the exact curriculum and any professional or practical requirements.", blocks: [
    { heading: "Compare curriculum and facilities", body: "Review course modules, laboratories, research options, projects, academic advising and campus resources on the institution’s site." },
    { heading: "Check prerequisites", body: "Some programmes require mathematics, science or computing preparation, portfolios or prior coursework. Entry rules are programme-specific." },
    { heading: "Keep immigration details separate", body: "Any work authorisation or practical training depends on current U.S. immigration rules and the student’s circumstances. Verify with official sources and the school’s designated official." },
  ], officialLinks: [{ label: "EducationUSA: research your options", href: "https://educationusa.state.gov/your-5-steps-us-study/research-your-options" }, { label: "Study in the States: students", href: sevp }] },
  { slug: "business-accounting", title: "Business and accounting study", eyebrow: "Programme research", intro: "Compare business and accounting programmes by curriculum, accreditation information, practical learning and the academic pathway that fits your goals.", blocks: [
    { heading: "Look beyond the programme title", body: "Review course requirements, elective choices, quantitative preparation, internships and the degree’s learning outcomes." },
    { heading: "Check professional pathways", body: "If you are considering a professional credential, confirm current education and licensing rules with the relevant professional body. A degree alone may not meet every requirement." },
    { heading: "Compare costs and deadlines", body: "Use each school’s current tuition estimate and admissions calendar. Ask whether extra course, testing or materials costs apply." },
  ], officialLinks: [{ label: "EducationUSA: research your options", href: "https://educationusa.state.gov/your-5-steps-us-study/research-your-options" }] },
  { slug: "admission-requirements", title: "U.S. admission requirements", eyebrow: "Application planning", intro: "U.S. admissions are set by each institution and programme. Build a checklist from the official application page for the specific intake.", blocks: [
    { heading: "Academic records", body: "Check transcript format, credential evaluation needs, subject prerequisites, grade expectations and translation rules." },
    { heading: "Application materials", body: "The school may request essays, recommendations, a CV, a portfolio, test results or an interview. Requirements differ by level and course." },
    { heading: "Deadlines and decisions", body: "Record the application deadline, supporting document deadline and decision timeline. Ask the institution to clarify any conflicting dates." },
  ], officialLinks: [{ label: "EducationUSA: complete your application", href: "https://educationusa.state.gov/your-5-steps-us-study/complete-your-application" }, { label: "EducationUSA: five steps", href: usStudy }] },
  { slug: "tuition-and-costs", title: "Tuition and living costs in the United States", eyebrow: "Budget planning", intro: "Costs depend on the institution, location, programme and student. Use the school’s current cost estimate and keep a record of what the estimate includes.", blocks: [
    { heading: "Use school-specific estimates", body: "Review tuition, fees, housing, meals, books, insurance, local transport and personal expenses. The school’s Form I-20 estimate is a key reference for the student’s record." },
    { heading: "Build a funding plan", body: "Compare the school’s estimate with confirmed family funds, sponsor support, scholarships or education loans. Identify any gap before committing." },
    { heading: "Keep the evidence current", body: "Fees and cost estimates change. Use the latest institution source and ask the international student office what evidence it needs." },
  ], officialLinks: [{ label: "EducationUSA: finance your studies", href: "https://educationusa.state.gov/your-5-steps-us-study/finance-your-studies" }, { label: "U.S. Department of State: student visa", href: usVisa }] },
  { slug: "financial-documentation", title: "Financial documentation for U.S. study", eyebrow: "Evidence organisation", intro: "Schools and consular officers may ask how educational, living and travel costs will be paid. Keep evidence genuine, understandable and aligned with the school’s estimate.", blocks: [
    { heading: "Confirm school requirements", body: "Ask the institution which sponsor forms and financial records it needs before issuing the Form I-20. The requested format can vary by school." },
    { heading: "Explain the funding sources", body: "Organise bank, employment, business, loan or scholarship records so the source and availability of funds are clear. The documents must reflect real circumstances." },
    { heading: "Use truthful records only", body: "Desire does not recommend fabricated income, artificial bank balances, temporary borrowed funds or misleading documents." },
  ], officialLinks: [{ label: "U.S. Department of State: student visa documents", href: usVisa }, { label: "Study in the States: Form I-20", href: "https://studyinthestates.dhs.gov/students/prepare/students-and-the-form-i-20" }] },
  { slug: "f1-visa", title: "F-1 student visa guidance", eyebrow: "Official process", intro: "The U.S. Department of State and the student’s school provide the controlling instructions for an F-1 application. Requirements and availability vary; a visa decision is made by a consular officer.", blocks: [
    { heading: "Follow the school’s process", body: "After admission, the school’s designated official explains its student record steps and the Form I-20. Confirm all personal and programme details with the institution." },
    { heading: "Check official visa instructions", body: "Read the Department of State’s current student visa page and the instructions for the U.S. Embassy or Consulate handling your application." },
    { heading: "Prepare to explain your plan", body: "Be ready to discuss your study choice, academic preparation and funding accurately. Do not memorise false answers or submit misleading evidence." },
  ], officialLinks: [{ label: "U.S. Department of State: student visa", href: usVisa }, { label: "Study in the States: students", href: sevp }] },
  { slug: "pre-departure", title: "Before you leave for the United States", eyebrow: "Departure preparation", intro: "Use your school’s current instructions and official travel guidance to prepare documents, check-in and practical arrangements before departure.", blocks: [
    { heading: "Keep immigration documents accessible", body: "Carry the documents required by your school and official travel guidance. Confirm that your passport, visa, Form I-20 and travel plans are consistent." },
    { heading: "Confirm the school arrival process", body: "Ask the international student office about reporting, orientation, arrival windows, housing, insurance and emergency contacts." },
    { heading: "Plan for the first week", body: "Organise transport, banking, phone access and essential purchases using the information provided by your school and host community." },
  ], officialLinks: [{ label: "Study in the States: getting started", href: "https://studyinthestates.dhs.gov/students" }, { label: "U.S. Department of State: student visa", href: usVisa }] },
  { slug: "arrival-and-support", title: "Arriving and settling in the United States", eyebrow: "Your first days", intro: "Your school’s international office is the primary source for check-in and student record instructions. Desire can help you prepare questions and organise your next steps.", blocks: [
    { heading: "Check in with the institution", body: "Follow the exact reporting, orientation and enrolment instructions provided by the school and its designated official." },
    { heading: "Understand student responsibilities", body: "Keep your documents current, follow the terms of your status and contact your designated official before making changes that could affect your record." },
    { heading: "Arrange practical essentials", body: "Confirm housing, transport, banking, phone service, healthcare and campus safety information with the institution and local providers." },
  ], officialLinks: [{ label: "Study in the States: student responsibilities", href: "https://studyinthestates.dhs.gov/students" }, { label: "U.S. Department of State: student visa", href: usVisa }] },
];

export const destinationGuides: Record<string, GuidePageContent[]> = {
  "new-zealand": NZ,
  usa: USA,
};

export function getDestinationGuide(country: string, slug: string) {
  return destinationGuides[country]?.find((item) => item.slug === slug);
}

export const financeSections = [
  { slug: "study-cost-calculator", title: "Study cost calculator", description: "Build an editable estimate from your own tuition, living and setup figures. NPR conversion stays off until you enter a verified exchange rate and date." },
  { slug: "financial-readiness", title: "Financial readiness assessment", description: "Work through a short, private planning check. It does not assess visa eligibility or store your answers." },
  { slug: "financial-documents", title: "Financial documentation centre", description: "Organise bank, loan, employment, business, tax, property and source-of-funds records truthfully." },
  { slug: "sponsor-and-family-income", title: "Sponsor and family income guide", description: "Plan how family support and multiple funding sources can be explained with clear relationship and income records." },
  { slug: "new-zealand-finances", title: "New Zealand financial requirements", description: "Review official Immigration New Zealand guidance for fees, living-cost evidence and source-of-funds documentation." },
  { slug: "usa-finances", title: "USA financial requirements", description: "Use the school’s current I-20 cost estimate and official visa guidance to organise sponsor funding evidence." },
];

export const financeDocumentTopics = [
  ["Bank statements", "Use statements that identify the account holder and show the history requested by the relevant institution or authority. Keep original bank-issued copies."],
  ["Bank balance certificates", "Ask the bank for a dated certificate that matches the account details and amount shown in supporting statements."],
  ["Fixed deposits", "Keep deposit certificates and records showing who owns the deposit, when it was opened, its maturity and how it can be accessed."],
  ["Education loans", "Collect the sanction and disbursement terms, repayment plan, collateral records and evidence that explains how the loan will be used."],
  ["Salary and employment", "Use employer letters, payslips, tax records and bank credits that are consistent with one another."],
  ["Business income", "Organise registration, tax filings, business accounts, ownership details and records that explain income available to the sponsor."],
  ["Tax clearance", "Include official tax records requested for the application and ensure the period and identity details are clear."],
  ["Land and property", "Property valuation or ownership can support context but is not the same as accessible cash. Confirm what the relevant authority accepts."],
  ["Rental income", "Keep ownership evidence, rental agreements, receipts and bank records that show the income trail."],
  ["Agricultural income", "Use genuine ownership or lease records, sales receipts, tax records where available and a clear explanation of seasonal income."],
  ["Source of funds", "Prepare a simple timeline that connects income, savings, transfers and the amount now available for study."],
  ["Large deposits", "Explain unusual or recent deposits with genuine supporting records that show where the funds came from and whether they are repayable."],
];
