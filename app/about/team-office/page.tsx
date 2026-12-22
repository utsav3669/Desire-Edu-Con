import Breadcrumb from "@/components/Breadcrumb";
import OfficeLocations from "@/components/OfficeLocations";
import CTASection from "@/components/CTASection";
import CmsPageSectionFlow from "@/components/CmsPageSectionFlow";
import JsonLd from "@/components/JsonLd";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";
import { site } from "@/lib/content";
import { getPublishedRecord, getPublishedRecords } from "@/lib/cms/public";
import { mergeRoutePageSections } from "@/lib/cms/route-page-sections";

type TeamMember = { name: string; designation: string; branch: string; email?: string; photo?: string; photoAlt?: string };

const teamMembers: TeamMember[] = [
  { name: "Bhojraj Banjara", designation: "Managing Director", branch: "Head Office", email: "bbanjara@desireedunepal.com", photo: "/images/team/bhojraj-banjara.jpg", photoAlt: "Portrait of Bhojraj Banjara" },
  { name: "Nirmal Shrestha", designation: "Counselor – Australia, New Zealand", branch: "Head Office", email: "nirmal.shrestha@desireedunepal.com", photo: "/images/team/nirmal-shrestha.jpg", photoAlt: "Portrait of Nirmal Shrestha" },
  { name: "Aakash Chhantyal", designation: "Counselor – UK", branch: "Head Office", email: "uk@desireedunepal.com", photo: "/images/team/aakash-chhantyal.jpg", photoAlt: "Portrait of Aakash Chhantyal" },
  { name: "Bhima Banjara", designation: "Admissions Officer", branch: "Head Office", email: "admissions@desireedunepal.com", photo: "/images/team/bhima-banjara.jpg", photoAlt: "Portrait of Bhima Banjara" },
  { name: "Sanjeeta Dhakal", designation: "Counselor – USA", branch: "Head Office", email: "uk@desireedunepal.com", photo: "/images/team/sanjeeta-dhakal.jpg", photoAlt: "Portrait of Sanjeeta Dhakal" },
  { name: "Punam Lama", designation: "Admissions Officer", branch: "Head Office", email: "addmissions@desireedunepal.com", photo: "/images/team/punam-lama.jpg", photoAlt: "Portrait of Punam Lama" },
  { name: "Krishala Banjara", designation: "Counselor – Canada", branch: "Head Office", email: "info@desireedunepal.com", photo: "/images/team/krishala-banjara.jpg", photoAlt: "Portrait of Krishala Banjara" },
  { name: "Puja Khatiwada", designation: "Counsellor – Japan / German", branch: "Itahari Branch", email: "desireeduconsultancy.itahari@gmail.com", photo: "/images/team/puja-khatiwada.jpg", photoAlt: "Portrait of Puja Khatiwada" },
  { name: "Juna Banjara", designation: "Branch Operator", branch: "Itahari Branch", email: "desirehrd07@gmail.com", photo: "/images/team/juna-banjara.jpg", photoAlt: "Portrait of Juna Banjara" },
  { name: "Saurav Ghimire", designation: "IT / Marketing Officer", branch: "Itahari Branch", email: "desirehrd07@gmail.com", photo: "/images/team/saurav-ghimire.jpg", photoAlt: "Portrait of Saurav Ghimire" },
  { name: "Balika Dhakal", designation: "Counsellor – UK / Malta", branch: "Itahari Branch", email: "itahari@desireedunepal.com", photo: "/images/team/balika-dhakal.jpg", photoAlt: "Portrait of Balika Dhakal" },
  { name: "Pratima Bhattarai", designation: "Counsellor – Australia / Italy", branch: "Itahari Branch", email: "itahari@desireedunepal.com", photo: "/images/team/pratima-bhattarai.jpg", photoAlt: "Portrait of Pratima Bhattarai" },
  { name: "Sailesh Ghimire", designation: "Branch Manager", branch: "Itahari Branch", email: "sailesh@desireedunepal.com", photo: "/images/team/sailesh-ghimire.jpg", photoAlt: "Portrait of Sailesh Ghimire" },
  { name: "Anisha Karki", designation: "Admissions Officer", branch: "Itahari Branch", email: "desireeducationalconsultancy@gmail.com", photo: "/images/team/anisha-karki.jpg", photoAlt: "Portrait of Anisha Karki" },
  { name: "Usha Pathak", designation: "Office Helper", branch: "Itahari Branch", photo: "/images/team/usha-pathak.jpg", photoAlt: "Portrait of Usha Pathak" },
];

export const metadata = pageMetadata("Team and Office", "Meet Desire Educational Consultancy’s team at the Kathmandu Head Office and Itahari Branch, and find office details.", "/about/team-office");

export default async function TeamOfficePage() {
  const [cmsMembers, cmsBranches, pageRecord] = await Promise.all([getPublishedRecords("team"), getPublishedRecords("branches"), getPublishedRecord("pages", "team-office")]);
  const sections = mergeRoutePageSections("team-office", pageRecord?.data?.sections);
  const branches = cmsBranches?.flatMap((record) => {
    const data = record.data ?? {};
    if (data.verified !== true) return [];
    return [{ name: typeof data.name === "string" ? data.name : record.title, address: typeof data.address === "string" ? data.address : "", phone: typeof data.phone === "string" ? data.phone : "", internationalPhone: typeof data.internationalPhone === "string" ? data.internationalPhone : "", email: typeof data.email === "string" ? data.email : "", directionsUrl: typeof data.directionsUrl === "string" ? data.directionsUrl : "" }];
  }) ?? [];
  const members: TeamMember[] = cmsMembers?.length ? cmsMembers.flatMap((record) => {
    const data = record.data ?? {};
    if (data.active === false) return [];
    return [{ name: typeof data.name === "string" ? data.name : record.title,
      designation: typeof data.designation === "string" ? data.designation : "",
      branch: typeof data.branch === "string" ? data.branch : "Head Office",
      ...(typeof data.email === "string" ? { email: data.email } : {}),
      ...(typeof data.photo === "string" ? { photo: data.photo } : {}),
      ...(typeof data.photoAlt === "string" ? { photoAlt: data.photoAlt } : {}) }];
  }) : teamMembers;
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "About us", item: `${site.domain}/about` }, { name: "Team and office", item: `${site.domain}/about/team-office` }])} />
    <CmsPageSectionFlow sectionKeys={Object.keys(sections).filter((key) => sections[key]?.visible !== false)} order={pageRecord?.data.sectionOrder}>
    {sections.hero.visible !== false && <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "About us", href: "/about" }, { label: "Team and office" }]} /><span className="eyebrow"><i />{String(sections.hero.eyebrow)}</span><h1>{String(sections.hero.heading)}</h1><p>{String(sections.hero.description)}</p></div><div className="page-hero-aside"><p>{String(sections.hero.aside)}</p></div></div></section>}
    {sections.teamDirectory.visible !== false && <section className="section shell team-directory-section" aria-labelledby="team-directory-heading">
      <div className="team-directory-heading"><span className="eyebrow"><i />{String(sections.teamDirectory.eyebrow)}</span><h2 id="team-directory-heading">{String(sections.teamDirectory.heading)}</h2></div>
      <div className="team-directory-grid">
        {members.map((member) => (
          <article className="team-member-card" key={member.name}>
            <div className="team-member-photo" aria-hidden={!member.photo}>
              {member.photo && <img src={member.photo} alt={member.photoAlt ?? ""} width={600} height={750} loading="lazy" />}
            </div>
            <div className="team-member-details">
              <h3>{member.name}</h3>
              <p>{member.designation}</p>
              <span>{member.branch}</span>
              {member.email && <a className="team-member-email" href={`mailto:${member.email}`}>{member.email}</a>}
            </div>
          </article>
        ))}
      </div>
    </section>}
    {sections.offices.visible !== false && <OfficeLocations branches={branches} content={{ heading: String(sections.offices.heading) }} />}
    {sections.callToAction.visible !== false && <CTASection title={String(sections.callToAction.title)} copy={String(sections.callToAction.copy)} button={String(sections.callToAction.button)} href={String(sections.callToAction.href)} />}
    </CmsPageSectionFlow>
  </>;
}
