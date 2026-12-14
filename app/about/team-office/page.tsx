import Breadcrumb from "@/components/Breadcrumb";
import OfficeLocations from "@/components/OfficeLocations";
import CTASection from "@/components/CTASection";
import Image from "next/image";
import JsonLd from "@/components/JsonLd";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";
import { site } from "@/lib/content";

type TeamMember = { name: string; designation: string; branch: string; photo?: string; photoAlt?: string };

const teamMembers: TeamMember[] = [
  { name: "Bhojraj Banjara", designation: "Managing Director", branch: "Head Office", photo: "/images/team/bhojraj-banjara.jpg", photoAlt: "Portrait of Bhojraj Banjara" },
  { name: "Nirmal Shrestha", designation: "Counselor – Australia, New Zealand", branch: "Head Office", photo: "/images/team/nirmal-shrestha.jpg", photoAlt: "Portrait of Nirmal Shrestha" },
  { name: "Aakash Chhantyal", designation: "Counselor – UK", branch: "Head Office", photo: "/images/team/aakash-chhantyal.jpg", photoAlt: "Portrait of Aakash Chhantyal" },
  { name: "Bhima Banjara", designation: "Admissions Officer", branch: "Head Office", photo: "/images/team/bhima-banjara.jpg", photoAlt: "Portrait of Bhima Banjara" },
  { name: "Sanjeeta Dhakal", designation: "Counselor – USA", branch: "Head Office", photo: "/images/team/sanjeeta-dhakal.jpg", photoAlt: "Portrait of Sanjeeta Dhakal" },
  { name: "Punam Lama", designation: "Admissions Officer", branch: "Head Office", photo: "/images/team/punam-lama.jpg", photoAlt: "Portrait of Punam Lama" },
  { name: "Krishala Banjara", designation: "Counselor – Canada", branch: "Head Office", photo: "/images/team/krishala-banjara.jpg", photoAlt: "Portrait of Krishala Banjara" },
  { name: "Puja Khatiwada", designation: "Counsellor – Japan / German", branch: "Itahari Branch", photo: "/images/team/puja-khatiwada.jpg", photoAlt: "Portrait of Puja Khatiwada" },
  { name: "Juna Banjara", designation: "Branch Operator", branch: "Itahari Branch", photo: "/images/team/juna-banjara.jpg", photoAlt: "Portrait of Juna Banjara" },
  { name: "Saurav Ghimire", designation: "IT / Marketing Officer", branch: "Itahari Branch", photo: "/images/team/saurav-ghimire.jpg", photoAlt: "Portrait of Saurav Ghimire" },
  { name: "Balika Dhakal", designation: "Counsellor – UK / Malta", branch: "Itahari Branch", photo: "/images/team/balika-dhakal.jpg", photoAlt: "Portrait of Balika Dhakal" },
  { name: "Pratima Bhattarai", designation: "Counsellor – Australia / Italy", branch: "Itahari Branch", photo: "/images/team/pratima-bhattarai.jpg", photoAlt: "Portrait of Pratima Bhattarai" },
  { name: "Sailesh Ghimire", designation: "Branch Manager", branch: "Itahari Branch", photo: "/images/team/sailesh-ghimire.jpg", photoAlt: "Portrait of Sailesh Ghimire" },
  { name: "Anisha Karki", designation: "Admissions Officer", branch: "Itahari Branch", photo: "/images/team/anisha-karki.jpg", photoAlt: "Portrait of Anisha Karki" },
  { name: "Usha Pathak", designation: "Office Helper", branch: "Itahari Branch", photo: "/images/team/usha-pathak.jpg", photoAlt: "Portrait of Usha Pathak" },
];

export const metadata = pageMetadata("Team and Office", "Meet Desire Educational Consultancy’s team at the Kathmandu Head Office and Itahari Branch, and find office details.", "/about/team-office");

export default function TeamOfficePage() {
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "About us", item: `${site.domain}/about` }, { name: "Team and office", item: `${site.domain}/about/team-office` }])} />
    <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "About us", href: "/about" }, { label: "Team and office" }]} /><span className="eyebrow"><i />Our people</span><h1>Meet the team and find the office.</h1><p>Meet the people supporting students at Desire’s Head Office and Itahari Branch.</p></div><div className="page-hero-aside"><p>Our team works across Kathmandu and Itahari to help students with their study plans.</p></div></div></section>
    <section className="section shell team-directory-section" aria-labelledby="team-directory-heading">
      <div className="team-directory-heading"><span className="eyebrow"><i />Desire Educational Consultancy</span><h2 id="team-directory-heading">Our team</h2></div>
      <div className="team-directory-grid">
        {teamMembers.map((member) => (
          <article className="team-member-card" key={member.name}>
            <div className="team-member-photo" aria-hidden={!member.photo}>
              {member.photo && <Image src={member.photo} alt={member.photoAlt ?? ""} fill sizes="(max-width: 680px) 100vw, (max-width: 1000px) 50vw, 25vw" />}
            </div>
            <div className="team-member-details">
              <h3>{member.name}</h3>
              <p>{member.designation}</p>
              <span>{member.branch}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
    <OfficeLocations />
    <CTASection title="Visit or contact the Kathmandu office." copy="Dillibazar, Kathmandu, Nepal · 01-4528538 · WhatsApp +977 9802356119" button="Contact Desire" />
  </>;
}
