# Frontend implementation and integration notes

This release implements the public-facing student and family experience in the Next.js frontend. It does not add a server, CRM, admin console, CMS, lead database, email automation, or calendar booking service.

## What is available in the frontend

- A refreshed homepage, destination navigation, New Zealand and USA topic libraries, financial planning centre, course finder and programme profiles, institution directory and profiles, scholarships research page, pre-departure and arrival guidance, student and parent support, FAQs, appointment preferences, enquiry form and local student profile worksheet.
- Interactive budget, financial-readiness, course-comparison, scholarship-search and appointment-preference tools.
- Metadata, structured data, breadcrumbs and sitemap entries for the new public routes.
- Privacy copy that describes current frontend behaviour and the lack of server-side storage.

## Data and content still needing Desire approval

- **Course catalogue:** a small starter set for Auckland and U.S. institutions is linked to official programme and fee pages. It is not a comprehensive catalogue. Extend `lib/course-catalogue.ts` with a source URL, currency, effective year, and review date for each record; verify intake and fees before every application cycle. The tuition ceiling works only after selecting a destination because currencies differ.
- **Scholarships:** two starter awards link to official institutional pages. They are not a complete awards register and may change by applicant, year or programme. Recheck eligibility, amount, renewal conditions and dates before publishing them for a new cycle.
- **Costs and exchange rates:** calculator defaults are blank. Populate `lib/financial-config.ts` only with approved values, source URLs and effective dates. Country-specific fees and living estimates vary by institution, course, city, application and date. The calculator treats user-entered amounts as planning estimates and does not save them.
- **Handbooks:** the five handbook cards on `/prepare` are intentionally disabled because no reviewed PDF files were supplied. Add the final files under `public/` and publish links only after a counsellor verifies their content and review date.
- **People and partnerships:** no approved staff biographies, headshots, partner roster or current partnership evidence were supplied. Institution listings explicitly do not assert a recruitment partnership. Add named team or partner details only after Desire supplies and approves them.
- **Office information:** Kathmandu is shown using the confirmed contact record. Itahari is hidden until its address and map coordinates are confirmed.
- **Photography:** existing stock imagery remains illustrative and is not presented as real Desire staff or students. Replace it with approved authentic photography when supplied.
- **Production domain:** `lib/content.ts` currently configures `https://www.desireedunepal.com`. Confirm that this is the intended production canonical URL before deployment, since canonical metadata, structured data and sitemap URLs derive from it.
- **Official source freshness:** immigration, institution, fee, scholarship and travel rules change. Country and finance pages link to the responsible official sources and display review dates where specific requirements are stated. Assign a content owner and recheck these sources before launch and on a regular schedule.

## Integration points for a production service

1. **Enquiry form (`components/EnquiryForm.tsx`):** replace the email-draft handoff with the approved secure endpoint or CRM form. The current frontend does not submit, store or email the student's details automatically. Keep clear consent language and show a success state only after the service confirms receipt.
2. **Appointment planner (`components/InteractiveTools.tsx`):** connect the preference form to an approved scheduling provider or enquiry endpoint. The current date and time controls do not reserve a slot or check live availability.
3. **Student profile worksheet:** if Desire later accepts submitted profiles, add an authenticated or otherwise approved secure endpoint, retention rules, access controls and an updated privacy notice first. The current worksheet only creates a summary in the visitor's browser.
4. **Analytics and consent:** add only the analytics and consent platform selected by Desire. The current frontend does not install analytics or advertising trackers.
5. **Verified course and award data:** establish a maintained source of truth with an owner, official URL and last-checked date for every record before showing search results as verified.
6. **Downloadable documents:** add reviewed, versioned PDFs with owner, publication date and review date. Remove a download if its guidance becomes outdated.

The public frontend does not promise visa approval, admission, employment, accommodation or airport pickup. Decisions and services remain subject to the relevant authority, institution or separately confirmed provider.
