import Breadcrumb from "@/components/Breadcrumb";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/content";

export const metadata = pageMetadata("Privacy Policy", "How the Desire Educational Consultancy website handles information entered into its forms and planning tools.", "/privacy-policy");

export default function PrivacyPolicyPage() {
  return <>
    <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Privacy policy" }]} /><span className="eyebrow"><i />Your information</span><h1>Privacy policy.</h1><p>How information is handled when you use this website and choose to contact Desire Educational Consultancy.</p></div><div className="page-hero-aside"><p>Last updated 8 December 2026</p></div></div></section>
    <section className="section"><article className="narrow privacy-copy">
      <h2>Initial enquiry form</h2><p>The enquiry form asks for your name, mobile number, email address, preferred destination, study level and intended intake. It includes a consent checkbox. When you submit the form, your device may open an email draft addressed to {site.email}. You review and send it yourself. This website does not transmit the form to a server or store a copy.</p>
      <h2>Optional student profile</h2><p>The optional profile tool creates a summary in the current page only. It does not save or send your academic history, GPA, English test, financial planning notes or preferred programme. Avoid entering bank account information or uploading sensitive documents.</p>
      <h2>Appointment request</h2><p>The appointment interface keeps your preferred date, time window and contact details in the current page while you prepare a request. You can choose to open an email draft addressed to {site.email} and review and send it yourself. The website does not transmit or store the details, check a calendar or reserve a slot. Desire must confirm availability directly.</p>
      <h2>Planning tools</h2><p>Calculator, course comparison and financial readiness answers are handled in your browser and are not sent to Desire. Course filters may appear in the page URL if you choose to open a shareable search link; remove those query values before sharing if they contain personal information.</p>
      <h2>Website use and analytics</h2><p>This implementation does not add an analytics tracker, advertising pixel or account sign-in. If such services are added later, this policy should be updated to describe what they collect and how to manage relevant choices.</p>
      <h2>External services</h2><p>Destination pages link to government and institution websites. The contact page can load a Google Map. Those services are operated by third parties and may process technical data when you visit or use them. Review their privacy notices for details.</p>
      <h2>Your choices and questions</h2><p>You can choose not to use the enquiry form and instead call the office at <a href={`tel:${site.internationalPhone.replaceAll(" ", "")}`}>{site.phone}</a> or contact the team at <a href={`mailto:${site.email}`}>{site.email}</a>. For questions about information you send directly to Desire, contact the company using those details.</p>
      <h2>Policy changes</h2><p>This notice will need review if the website adds a server-side form, appointment service, analytics or other integrations.</p>
    </article></section>
  </>;
}
