import { site } from "@/lib/content";

export default function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: site.name,
  url: site.domain,
  description: site.description,
  foundingDate: site.established,
  email: site.email,
  telephone: site.internationalPhone,
  address: { "@type": "PostalAddress", streetAddress: "Dillibazar", addressLocality: "Kathmandu", addressCountry: "NP" },
  founder: { "@type": "Person", name: site.director, jobTitle: "Managing Director" },
  areaServed: "Nepal",
};
