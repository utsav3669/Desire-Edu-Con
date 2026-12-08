"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowRight, Check, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { site } from "@/lib/content";
import { financialDefaults } from "@/lib/financial-config";

const calculatorFields = [
  ["tuitionPerYear", "Tuition per year", "Recurring"],
  ["tuitionDeposit", "Initial tuition deposit", "One-time"],
  ["livingPerYear", "Living expenses per year", "Recurring"],
  ["accommodationPerYear", "Accommodation per year", "Recurring"],
  ["insurancePerYear", "Insurance per year", "Recurring"],
  ["visaFee", "Visa fee", "One-time"],
  ["medicalExam", "Medical examination", "One-time"],
  ["englishTest", "English language testing", "One-time"],
  ["documents", "Document preparation and translation", "One-time"],
  ["airfare", "Airfare", "One-time"],
  ["settlement", "Initial settlement expenses", "One-time"],
  ["otherOneTime", "Other one-time expenses", "One-time"],
  ["otherAnnual", "Other annual expenses", "Recurring"],
] as const;

type CostKey = (typeof calculatorFields)[number][0];
type Costs = Record<CostKey, string>;
const emptyCosts = { ...financialDefaults.costs } as Costs;
const numberFrom = (value: string) => {
  const parsed = Number(value.replaceAll(",", ""));
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
};

function money(value: number, currency: string) {
  return new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 0 }).format(value);
}

export function StudyCostCalculator() {
  const [country, setCountry] = useState("new-zealand");
  const [level, setLevel] = useState("");
  const [institution, setInstitution] = useState("");
  const [programme, setProgramme] = useState("");
  const [years, setYears] = useState("1");
  const [accommodationType, setAccommodationType] = useState("");
  const [costs, setCosts] = useState<Costs>(emptyCosts);
  const [upfrontLiving, setUpfrontLiving] = useState("");
  const [rate, setRate] = useState("");
  const [rateDate, setRateDate] = useState("");
  const [displayNpr, setDisplayNpr] = useState(false);
  const [hasCalculated, setHasCalculated] = useState(false);
  const currency = country === "usa" ? "USD" : "NZD";
  const tuition = numberFrom(costs.tuitionPerYear);
  const annual = numberFrom(costs.livingPerYear) + numberFrom(costs.accommodationPerYear) + numberFrom(costs.insurancePerYear) + numberFrom(costs.otherAnnual);
  const oneTime = numberFrom(costs.visaFee) + numberFrom(costs.medicalExam) + numberFrom(costs.englishTest) + numberFrom(costs.documents) + numberFrom(costs.airfare) + numberFrom(costs.settlement) + numberFrom(costs.otherOneTime);
  const deposit = numberFrom(costs.tuitionDeposit);
  const initialLiving = numberFrom(upfrontLiving);
  const duration = Math.max(1, numberFrom(years));
  const enteredAmount = Object.values(costs).some((value) => value.trim() !== "") || upfrontLiving.trim() !== "";
  const results = [
    ["First-year estimated cost", tuition + annual],
    ["Total programme tuition", tuition * duration],
    ["Initial cash requirement", deposit + oneTime + initialLiving],
    ["Ongoing annual expenses", annual],
  ] as const;
  const canConvert = numberFrom(rate) > 0 && Boolean(rateDate);
  function updateCost(key: CostKey, value: string) { setCosts((current) => ({ ...current, [key]: value })); }
  function displayAmount(value: number) {
    if (!enteredAmount) return "Add cost values";
    if (displayNpr) return canConvert ? money(value * numberFrom(rate), "NPR") : "Add a verified NPR rate and date";
    return money(value, currency);
  }

  return <div className="tool-panel calculator-panel">
    <div className="tool-panel-heading"><div><span className="eyebrow"><i />Planning worksheet</span><h2>Build your study budget.</h2><p>Enter costs from the institution and official guidance. Blank defaults are intentional.</p></div><button className="text-button" type="button" onClick={() => { setCosts({ ...emptyCosts }); setInstitution(""); setProgramme(""); setUpfrontLiving(""); setHasCalculated(false); }}><RotateCcw size={15} /> Clear amounts</button></div>
    <div className="calculator-context">
      <label>Destination<select value={country} onChange={(event) => { setCountry(event.target.value); setCosts({ ...emptyCosts }); setUpfrontLiving(""); setDisplayNpr(false); }}><option value="new-zealand">New Zealand</option><option value="usa">United States</option></select></label>
      <label>Study level<select value={level} onChange={(event) => setLevel(event.target.value)}><option value="">Choose a level</option><option>Bachelor’s</option><option>Master’s</option><option>Doctoral</option><option>Other</option></select></label>
      <label>Institution<input value={institution} onChange={(event) => setInstitution(event.target.value)} placeholder="Optional" /></label>
      <label>Programme<input value={programme} onChange={(event) => setProgramme(event.target.value)} placeholder="Optional" /></label>
      <label>Programme duration (years)<input inputMode="decimal" min="1" type="number" value={years} onChange={(event) => setYears(event.target.value)} /></label>
      <label>Accommodation type<select value={accommodationType} onChange={(event) => setAccommodationType(event.target.value)}><option value="">Choose or leave open</option><option>University housing</option><option>Homestay</option><option>Shared rental</option><option>Private rental</option><option>Other</option></select></label>
    </div>
    <div className="calculator-currency-row"><strong>Enter amounts in {currency}</strong><span>Use institution figures and current source documents.</span></div>
    <div className="calculator-cost-grid">{calculatorFields.map(([key, label, frequency]) => <label className="cost-input" key={key}><span>{label}<small>{frequency}</small></span><span className="currency-input"><i>{currency}</i><input aria-label={`${label} in ${currency}`} type="number" min="0" step="any" inputMode="decimal" value={costs[key]} onChange={(event) => updateCost(key, event.target.value)} placeholder="Enter amount" /></span></label>)}</div>
    <div className="calculator-context calculator-extra-row"><label>Living costs to have available up front<input type="number" min="0" step="any" inputMode="decimal" value={upfrontLiving} onChange={(event) => setUpfrontLiving(event.target.value)} placeholder={`Optional amount in ${currency}`} /></label><p>This lets you include only the portion you expect to prepay or evidence initially.</p></div>
    <div className="rate-panel"><div><strong>Exchange rate to NPR</strong><p>Enter a rate verified by your counsellor or a source you trust. No rate is prefilled.</p></div><label>1 {currency} = NPR<input type="number" min="0" step="any" value={rate} onChange={(event) => setRate(event.target.value)} placeholder="Verified rate" /></label><label>Rate date<input type="date" value={rateDate} onChange={(event) => setRateDate(event.target.value)} /></label></div>
    <div className="calculator-result-heading"><div><span className="eyebrow"><i />Your estimate</span><h3>{country === "usa" ? "United States" : "New Zealand"} study budget</h3></div><div className="currency-switch" role="group" aria-label="Result currency"><button type="button" aria-pressed={!displayNpr} className={!displayNpr ? "is-selected" : ""} onClick={() => setDisplayNpr(false)}>{currency}</button><button type="button" aria-pressed={displayNpr} className={displayNpr ? "is-selected" : ""} onClick={() => setDisplayNpr(true)}>NPR</button></div></div>
    <div className="calculator-results">{results.map(([label, value]) => <article className="calculator-result" key={label}><span>{label}</span><strong>{displayAmount(value)}</strong></article>)}</div>
    {displayNpr && canConvert && <p className="rate-caption">Rate used: 1 {currency} = NPR {numberFrom(rate).toLocaleString("en")} · effective {rateDate}</p>}
    <button className="button button-primary" type="button" onClick={() => setHasCalculated(true)}>Update estimate <ArrowRight size={16} /></button>
    {hasCalculated && enteredAmount && <p className="form-notice" role="status"><Check size={15} />Estimate updated using the values entered on this device. Nothing is saved or submitted.</p>}
    {!enteredAmount && <p className="calc-empty-note">Enter the amounts you have to see a planning estimate. The calculator does not supply official costs.</p>}
    <p className="calculator-disclaimer">All figures are estimates for financial planning purposes only. Actual expenses and financial requirements may vary depending on the institution, programme and individual circumstances.</p>
    <div className="calculator-links"><Link href="/plan-your-finances/financial-documents">Organise financial documents <ArrowRight size={15} /></Link><Link href="/appointments">Discuss your plan with a counsellor <ArrowRight size={15} /></Link></div>
  </div>;
}

const assessmentQuestions = [
  { key: "destination", label: "Where are you considering studying?", type: "select", options: ["New Zealand", "United States", "Still comparing"] },
  { key: "level", label: "What study level are you planning for?", type: "select", options: ["Bachelor’s", "Master’s", "Doctoral", "Other"] },
  { key: "budget", label: "What total budget are you planning around?", type: "number", help: "Use your preferred currency and enter the same currency for other amounts." },
  { key: "savings", label: "How much family savings could be available?", type: "number", help: "This stays in this browser session and is not submitted." },
  { key: "income", label: "What is the family’s approximate annual income?", type: "number", help: "Optional planning context. Do not enter account numbers or identity details." },
  { key: "loan", label: "Could an education loan form part of the plan?", type: "select", options: ["Yes, confirmed or under discussion", "Possibly", "No", "Not sure"] },
  { key: "assets", label: "Are there other assets or income sources to discuss?", type: "select", options: ["Yes", "No", "Prefer not to say"] },
  { key: "tuition", label: "Have you checked the programme’s tuition and considered how it could be covered?", type: "select", options: ["Yes, I have a plan", "I have started checking", "Not yet"] },
] as const;

export function FinancialReadinessAssessment() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [complete, setComplete] = useState(false);
  const question = assessmentQuestions[step];
  const percentage = Math.round(((step + (complete ? 1 : 0)) / assessmentQuestions.length) * 100);
  function choose(value: string) { setAnswers((current) => ({ ...current, [question.key]: value })); }
  function outcome() {
    const budget = numberFrom(answers.budget || "");
    const available = numberFrom(answers.savings || "");
    if (answers.tuition === "Yes, I have a plan" && budget > 0 && available >= budget * 0.6) return "Good Starting Position";
    if (available > 0 || answers.loan === "Yes, confirmed or under discussion" || answers.tuition === "I have started checking") return "Needs Planning";
    return "Speak to a Counsellor First";
  }
  return <div className="tool-panel assessment-panel">
    <div className="tool-panel-heading"><div><span className="eyebrow"><i />Private planning check</span><h2>Understand your starting point.</h2><p>Your answers stay in this page and are not stored or sent to Desire.</p></div></div>
    {!complete ? <>
      <div className="assessment-progress"><div><span>Question {step + 1} of {assessmentQuestions.length}</span><span>{percentage}%</span></div><progress value={percentage} max="100" aria-label={`Question ${step + 1} of ${assessmentQuestions.length}`} /></div>
      <div className="assessment-question"><label htmlFor={`assessment-${question.key}`}>{question.label}</label>{question.type === "select" ? <select id={`assessment-${question.key}`} value={answers[question.key] || ""} onChange={(event) => choose(event.target.value)}><option value="">Choose an answer</option>{question.options.map((option) => <option key={option}>{option}</option>)}</select> : <input id={`assessment-${question.key}`} type="number" min="0" inputMode="decimal" value={answers[question.key] || ""} onChange={(event) => choose(event.target.value)} placeholder="Enter an amount" />}{"help" in question && question.help && <small>{question.help}</small>}</div>
      <div className="assessment-actions"><button className="button button-outline" type="button" disabled={step === 0} onClick={() => setStep((current) => Math.max(0, current - 1))}><ChevronLeft size={16} /> Back</button>{step < assessmentQuestions.length - 1 ? <button className="button button-primary" type="button" disabled={!answers[question.key]} onClick={() => setStep((current) => current + 1)}>Next <ChevronRight size={16} /></button> : <button className="button button-primary" type="button" disabled={!answers[question.key]} onClick={() => setComplete(true)}>See planning indication <ArrowRight size={16} /></button>}</div>
    </> : <div className="assessment-outcome"><span className="eyebrow"><i />Planning indication only</span><h3>{outcome()}</h3><p>This result reflects only the limited information entered here. It is not a visa eligibility decision, approval or rejection, and should not replace a detailed review of course costs and genuine funding evidence.</p><div className="assessment-actions"><button className="button button-outline" type="button" onClick={() => { setStep(0); setComplete(false); }}><RotateCcw size={16} /> Start again</button><Link className="button button-primary" href="/appointments">Talk through next steps <ArrowRight size={16} /></Link></div></div>}
  </div>;
}

export function AppointmentPlanner() {
  const [preference, setPreference] = useState<null | { kind: string; date: string; time: string; name: string; mobile: string; email: string }>(null);
  const [kind, setKind] = useState("Student counselling");
  const localToday = new Date();
  const today = new Date(localToday.getTime() - localToday.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPreference({ kind, date: String(data.get("date")), time: String(data.get("time")), name: String(data.get("name")), mobile: String(data.get("mobile")), email: String(data.get("email")) });
  }
  const emailDraft = preference ? `mailto:${site.email}?subject=${encodeURIComponent(`${preference.kind} appointment preference`)}&body=${encodeURIComponent([`Appointment type: ${preference.kind}`, `Preferred date: ${preference.date}`, `Preferred time: ${preference.time}`, `Name: ${preference.name}`, `Mobile: ${preference.mobile}`, `Email: ${preference.email}`].join("\n"))}` : "#";
  return <div className="tool-panel appointment-panel"><div className="tool-panel-heading"><div><span className="eyebrow"><i />Counselling request</span><h2>Choose a preferred time.</h2><p>These controls collect a request only. The website does not have a live calendar or reserve a slot.</p></div></div>
    {!preference ? <form className="appointment-form" onSubmit={submit}><label>Appointment type<select value={kind} onChange={(event) => setKind(event.target.value)}><option>Student counselling</option><option>Family counselling</option></select></label><label>Preferred date<input name="date" required type="date" min={today} /></label><fieldset><legend>Preferred time window</legend><label><input type="radio" name="time" value="10:00 AM–12:00 PM" required /> 10:00 AM–12:00 PM</label><label><input type="radio" name="time" value="1:00 PM–3:00 PM" /> 1:00 PM–3:00 PM</label><label><input type="radio" name="time" value="3:00 PM–5:00 PM" /> 3:00 PM–5:00 PM</label></fieldset><label>Full name<input name="name" required autoComplete="name" /></label><label>Mobile number<input name="mobile" required type="tel" autoComplete="tel" /></label><label>Email address<input name="email" required type="email" autoComplete="email" /></label><label className="consent-check"><input type="checkbox" required /> I agree that Desire may use these details to respond to this request.</label><button className="button button-primary" type="submit">Prepare my request <ArrowRight size={16} /></button><p className="integration-note">The details stay in this page until you choose to open an email draft. Sending is up to you. The site does not check availability or book a slot.</p></form> : <div className="appointment-confirmation" role="status"><span className="eyebrow"><i />Preference ready to send</span><h3>{preference.kind} · {preference.date}</h3><p>Preferred time: {preference.time}. This preference is not booked until Desire confirms it.</p><div className="calculator-links"><a href={emailDraft}>Open and review email draft</a><a href="https://wa.me/9779802356119" target="_blank" rel="noreferrer">Continue on WhatsApp</a><a href="tel:+97714528538">Call 01-4528538</a></div><button className="text-button" type="button" onClick={() => setPreference(null)}>Edit preference</button></div>}</div>;
}

export function StudentProfileForm() {
  const [summary, setSummary] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSummary(["Optional student profile", `Academic history: ${data.get("academic") || "Not provided"}`, `GPA or result: ${data.get("gpa") || "Not provided"}`, `English test: ${data.get("english") || "Not provided"}`, `Financial planning: ${data.get("financial") || "Not provided"}`, `Preferred programme: ${data.get("programme") || "Not provided"}`].join("\n"));
  }
  return <details className="profile-details"><summary>Optional: organise a student profile for your conversation</summary><p>This summary is created on your device only. Avoid entering bank account details or uploading sensitive documents.</p><form className="profile-form" onSubmit={submit}><label>Academic history<textarea name="academic" rows={3} placeholder="Qualification and subjects" /></label><div className="form-row"><label>GPA or result<input name="gpa" /></label><label>English language test<input name="english" placeholder="Test and score, if available" /></label></div><label>Financial planning notes<textarea name="financial" rows={3} placeholder="High-level planning questions only" /></label><label>Preferred programme<input name="programme" /></label><button className="button button-outline" type="submit">Create local summary</button></form>{summary && <pre className="profile-summary" role="status">{summary}</pre>}</details>;
}
