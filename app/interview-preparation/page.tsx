import Breadcrumb from "@/components/Breadcrumb";
import FAQList from "@/components/FAQList";
import CTASection from "@/components/CTASection";
import { pageMetadata } from "@/lib/metadata";
import { getPublishedRecord, getPublishedRecords } from "@/lib/cms/public";
import { interviewPage } from "@/lib/cms/default-page-content";
import { mergeRoutePageSections } from "@/lib/cms/route-page-sections";

export const metadata = pageMetadata("Interview Preparation for Study Abroad", "Prepare for university admission and student visa interviews with clear, truthful explanations, mock practice and guidance tailored to your own background.", "/interview-preparation");

export default async function InterviewPreparationPage() {
  const [settings, records, pageRecord] = await Promise.all([
    getPublishedRecord("interviewQuestions", "page-settings"), getPublishedRecords("interviewQuestions"), getPublishedRecord("pages", "interview-preparation"),
  ]);
  const content = { ...interviewPage, ...(settings?.data as Partial<typeof interviewPage> | undefined) };
  const sections = mergeRoutePageSections("interview-preparation", pageRecord?.data?.sections);
  const questionsFor = (category: string, fallback: [string, string][]) => records === null ? fallback : records
    .filter((record) => record.data.category === category && typeof record.data.answer === "string")
    .map((record) => [typeof record.data.question === "string" ? record.data.question : record.title, String(record.data.answer)] as [string, string]);
  const universityQuestions = questionsFor("university", interviewPage.universityQuestions);
  const visaQuestions = questionsFor("visa", interviewPage.visaQuestions);
  return <>
    {sections.hero.visible !== false && <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Interview preparation" }]} /><span className="eyebrow"><i />{content.heroEyebrow}</span><h1>{content.heroTitle}</h1><p>{content.heroIntro}</p></div><div className="page-hero-aside"><p>{content.heroAside}</p></div></div></section>}
    <section className="section shell"><div className="interview-layout">{sections.framework.visible !== false && <aside className="interview-aside"><span className="eyebrow"><i />A useful framework</span><h2>{content.frameworkTitle}</h2><p>{content.frameworkCopy}</p><ol>{content.frameworkSteps.map((item) => <li key={item}>{item}</li>)}</ol><p>Sample answers here are preparation prompts only; they are not official questions or guaranteed visa responses.</p></aside>}<div>{sections.university.visible !== false && <section className="interview-block"><h3>{content.universityHeading}</h3><p>{content.universityIntro}</p>{universityQuestions.map(([q,a]) => <details className="accordion-row" key={q}><summary>{q}<span>⌄</span></summary><p>{a}</p></details>)}</section>}{sections.visa.visible !== false && <section className="interview-block"><h3>{content.visaHeading}</h3><p>{content.visaIntro}</p>{visaQuestions.map(([q,a]) => <details className="accordion-row" key={q}><summary>{q}<span>⌄</span></summary><p>{a}</p></details>)}</section>}{sections.practice.visible !== false && <section className="interview-block"><h3>{content.practiceTitle}</h3><p>{content.practiceCopy}</p><ul>{content.practiceTips.map((item) => <li key={item}>{item}</li>)}</ul></section>}</div></div></section>
    {sections.faqs.visible !== false && <FAQList items={content.faqs} title={content.faqTitle} />}
    {sections.australia.visible !== false && <section className="section shell"><div className="interview-block"><h2>{content.australiaTitle}</h2><p>{content.australiaIntro}</p><ul>{content.australiaTopics.map((item) => <li key={item}>{item}</li>)}</ul><p className="review-note">{content.reviewNote}</p></div></section>}
    {sections.callToAction.visible !== false && <CTASection title={content.callToActionTitle} copy={content.callToActionCopy} button={content.callToActionButton} />}
  </>;
}
