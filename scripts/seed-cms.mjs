import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { Module } from "node:module";
import ts from "typescript";
import { neon } from "@neondatabase/serverless";
import nextEnv from "@next/env";
const { loadEnvConfig } = nextEnv;

loadEnvConfig(process.cwd());

const root = process.cwd();
const dbUrl = process.env.DATABASE_URL;
const dryRun = process.argv.includes("--dry-run");
if (!dryRun && !dbUrl) throw new Error("Set DATABASE_URL before importing existing website content into the CMS.");
const sql = dbUrl ? neon(dbUrl) : null;
const report = { mode: dryRun ? "inventory_only_no_database_writes" : "database_import", startedAt: new Date().toISOString(), imported: {}, skipped: [], missingImages: [], duplicateAssets: [], failed: [] };
const importedTeamBranches = new Set();

async function query(statement, params = []) {
  if (dryRun || !sql) return [];
  return sql.query(statement, params);
}

function loadTypeScript(relativePath) {
  const filename = path.join(root, relativePath);
  const source = readFileSync(filename, "utf8");
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const module = new Module(filename);
  module.filename = filename;
  module.paths = Module._nodeModulePaths(path.dirname(filename));
  module._compile(output, filename);
  return module.exports;
}

const website = loadTypeScript("lib/content.ts");
const courses = loadTypeScript("lib/course-catalogue.ts").courseCatalogue;
const scholarships = loadTypeScript("lib/scholarship-data.ts").scholarshipRecords;
const guides = loadTypeScript("lib/guide-content.ts");
const pageDefaults = loadTypeScript("lib/cms/default-page-content.ts");
const homepageSections = loadTypeScript("lib/cms/homepage-sections.ts").homepageSectionDefaults;
const aboutSections = loadTypeScript("lib/cms/about-sections.ts").aboutSectionDefaults;
const routePageSections = loadTypeScript("lib/cms/route-page-sections.ts").routePageSectionDefaults;

function recordSlug(value) {
  return String(value ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 120) || null;
}

async function saveRecord(collection, { title, slug, data, status = "published", position = 0 }) {
  const table = `cms_${collection}`;
  const payload = JSON.stringify(data ?? {});
  const inserted = await query(
    `INSERT INTO ${table} (id, title, slug, status, position, data, created_by, updated_by) VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $7) ON CONFLICT (slug) WHERE slug IS NOT NULL DO NOTHING RETURNING id`,
    [randomUUID(), String(title).slice(0, 180), slug ? String(slug).slice(0, 140) : null, status, position, payload, "initial-content-import"],
  );
  if (dryRun || inserted.length) report.imported[collection] = (report.imported[collection] ?? 0) + 1;
  else report.skipped.push(`${collection}:${slug ?? title} already exists; left unchanged.`);
}

function titleCaseFilename(name) {
  return name.replace(/\.[^.]+$/, "").replace(/-(480|960|1080|1487|1600)$/, "").replace(/[-_]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function mimeType(filename) {
  return ({ ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".mp4": "video/mp4" })[path.extname(filename).toLowerCase()] ?? "application/octet-stream";
}

function dimensions(buffer, filename) {
  const ext = path.extname(filename).toLowerCase();
  if (ext === ".png" && buffer.length >= 24) return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
  if (ext === ".svg") {
    const text = buffer.toString("utf8", 0, Math.min(buffer.length, 1000));
    const viewBox = text.match(/viewBox=["']\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)/i);
    return viewBox ? { width: Math.round(Number(viewBox[1])), height: Math.round(Number(viewBox[2])) } : {};
  }
  if (ext === ".webp" && buffer.length >= 30) {
    const kind = buffer.toString("ascii", 12, 16);
    if (kind === "VP8X") return { width: 1 + buffer.readUIntLE(24, 3), height: 1 + buffer.readUIntLE(27, 3) };
    if (kind === "VP8L" && buffer[20] === 0x2f) return { width: 1 + buffer[21] + ((buffer[22] & 0x3f) << 8), height: 1 + (buffer[22] >> 6) + (buffer[23] << 2) + ((buffer[24] & 0x0f) << 10) };
  }
  if (ext === ".jpg" || ext === ".jpeg") {
    let offset = 2;
    while (offset + 9 < buffer.length) {
      if (buffer[offset] !== 0xff) break;
      const marker = buffer[offset + 1];
      const size = buffer.readUInt16BE(offset + 2);
      if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) };
      offset += size + 2;
    }
  }
  return {};
}

function assetCategory(relative) {
  const normalized = relative.replaceAll("\\", "/");
  if (normalized.startsWith("assets/hero-video/")) return "Hero Videos";
  if (normalized.startsWith("images/brand/")) return "Logos and Branding";
  const folder = normalized.split("/")[1];
  return ({ hero: "Homepage", about: "About", team: "Team", destinations: "Destinations", services: "Services", universities: "Universities", courses: "Courses", scholarships: "Scholarships", blog: "Blog", "student-support": "Student Support", parents: "Parent Information", finance: "Financial Planning" })[folder] ?? "Other";
}

function projectUses(relative, sourceFiles) {
  const filename = path.basename(relative);
  const stem = filename.replace(/\.(webp|jpg|jpeg|png|svg|mp4)$/i, "").replace(/-(480|960|1080|1487|1600)$/, "");
  return sourceFiles.filter(({ file, text }) => text.includes(stem) || text.includes(filename)).map(({ file }) => file);
}

async function walk(directory) {
  const items = await readdir(directory, { withFileTypes: true });
  const found = [];
  for (const item of items) {
    const full = path.join(directory, item.name);
    if (item.isDirectory()) found.push(...await walk(full));
    else found.push(full);
  }
  return found;
}

function mediaCredits(lines, relative) {
  const filename = path.basename(relative);
  const stem = filename.replace(/\.(webp|jpg|jpeg|png|svg|mp4)$/i, "").replace(/-(480|960|1080|1487|1600)$/, "");
  const line = lines.find((row) => row.includes(stem) && row.trimStart().startsWith("| `"));
  if (!line) return {};
  const cells = line.split("|").map((cell) => cell.trim());
  if (relative.includes("hero-video")) {
    return { creator: cells[2]?.split(",")[0] ?? "", sourceUrl: cells[2]?.match(/\((https?:[^)]+)\)/)?.[1] ?? "", license: cells[4]?.replace(/\[|\].*/g, "") ?? "", licenseUrl: cells[4]?.match(/\((https?:[^)]+)\)/)?.[1] ?? "" };
  }
  return { creator: cells[3] ?? "", sourceUrl: cells[4]?.match(/\((https?:[^)]+)\)/)?.[1] ?? "", license: cells[5]?.replace(/\[|\].*/g, "") ?? "", licenseUrl: cells[5]?.match(/\((https?:[^)]+)\)/)?.[1] ?? "" };
}

async function importAssets() {
  const sourceFiles = [];
  for (const directory of ["app", "components", "lib"]) {
    for (const file of await walk(path.join(root, directory))) {
      if (/\.(tsx?|jsx?)$/i.test(file)) sourceFiles.push({ file: `/${path.relative(root, file).replaceAll("\\", "/")}`, text: await readFile(file, "utf8") });
    }
  }
  const creditLines = (await readFile(path.join(root, "docs/IMAGE-SOURCES.md"), "utf8")).split(/\r?\n/);
  const altTextByStem = new Map();
  function collectAltText(value) {
    if (!value || typeof value !== "object") return;
    if (Array.isArray(value)) { value.forEach(collectAltText); return; }
    const image = value.image ?? value.photo;
    const alt = value.imageAlt ?? value.photoAlt ?? value.altText;
    if (typeof image === "string" && typeof alt === "string") {
      const stem = path.basename(image).replace(/\.[^.]+$/, "").replace(/-(480|960|1080|1487|1600)$/, "");
      if (stem) altTextByStem.set(stem, alt);
    }
    Object.values(value).forEach(collectAltText);
  }
  [website, courses, scholarships, guides].forEach(collectAltText);
  const publicFiles = (await walk(path.join(root, "public"))).filter((file) => /\.(webp|jpg|jpeg|png|svg|mp4)$/i.test(file));
  const seen = new Set();
  const creditGroups = new Map();
  for (const file of publicFiles) {
    try {
      const relative = path.relative(path.join(root, "public"), file).replaceAll("\\", "/");
      const url = `/${relative}`;
      if (seen.has(url)) { report.duplicateAssets.push(url); continue; }
      seen.add(url);
      const buffer = await readFile(file);
      const fileInfo = await stat(file);
      const { width = null, height = null } = dimensions(buffer, file);
      const credit = mediaCredits(creditLines, relative);
      const stem = path.basename(file).replace(/\.[^.]+$/, "").replace(/-(480|960|1080|1487|1600)$/, "");
      const altText = altTextByStem.get(stem) ?? "";
      const usage = projectUses(relative, sourceFiles);
      const category = assetCategory(relative);
      if (credit.creator || credit.sourceUrl || credit.license) {
        const groupKey = `${path.dirname(relative)}/${stem}`;
        const group = creditGroups.get(groupKey) ?? { title: titleCaseFilename(stem), assets: [], usage: new Set(), credit };
        group.assets.push(url);
        usage.forEach((source) => group.usage.add(source));
        creditGroups.set(groupKey, group);
      }
      const inserted = await query(
        `INSERT INTO cms_media_assets (id, public_path, filename, title, url, storage, category, mime_type, file_size, width, height, alt_text, caption, description, creator, source_url, license, license_url, usage, created_by)
         VALUES ($1, $2, $3, $4, $2, 'public', $5, $6, $7, $8, $9, $10, '', '', $11, $12, $13, $14, $15::jsonb, 'initial-content-import')
         ON CONFLICT (public_path) DO NOTHING RETURNING id`,
        [randomUUID(), url, path.basename(file), titleCaseFilename(path.basename(file)), category, mimeType(file), fileInfo.size, width, height, altText, credit.creator ?? "", credit.sourceUrl ?? "", credit.license ?? "", credit.licenseUrl ?? "", JSON.stringify(usage)],
      );
      if (dryRun || inserted.length) report.imported.mediaAssets = (report.imported.mediaAssets ?? 0) + 1;
    } catch (error) {
      report.failed.push({ file, error: error instanceof Error ? error.message : String(error) });
    }
  }
  for (const [groupKey, group] of creditGroups) {
    await saveRecord("imageCredits", {
      title: group.title,
      slug: `asset-${recordSlug(groupKey)}`,
      data: { asset: group.assets[0], assets: [...new Set(group.assets)], filename: group.title, ...group.credit, usage: [...group.usage] },
    });
  }
}

async function importTeam() {
  const source = await readFile(path.join(root, "app/about/team-office/page.tsx"), "utf8");
  const match = source.match(/const teamMembers:\s*TeamMember\[\]\s*=\s*(\[[\s\S]*?\n\]);/);
  if (!match) { report.skipped.push("Team records could not be parsed from the existing team page."); return; }
  const generated = ts.transpileModule(`const teamMembers = ${match[1]}; module.exports = teamMembers;`, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const loader = new Module("team-seed");
  loader._compile(generated, "team-seed.cjs");
  for (const [index, member] of loader.exports.entries()) {
    if (member.branch) importedTeamBranches.add(member.branch);
    await saveRecord("team", { title: member.name, slug: recordSlug(member.name), data: { ...member, active: true, featured: index === 0 }, position: index });
  }
}

const canProvisionInitialAdmin = Boolean(process.env.CMS_ADMIN_EMAIL && process.env.CMS_ADMIN_PASSWORD_HASH);
if (!dryRun && canProvisionInitialAdmin) await query(
  `INSERT INTO cms_admin_users (email, name, role, password_hash, permissions) VALUES ($1, $2, 'super_admin', $3, '[]'::jsonb) ON CONFLICT (email) DO NOTHING`,
  [String(process.env.CMS_ADMIN_EMAIL).trim().toLowerCase(), process.env.CMS_ADMIN_NAME || "Desire Super Admin", process.env.CMS_ADMIN_PASSWORD_HASH],
).catch((error) => { throw new Error(`Could not provision the initial Super Admin: ${error.message}`); });
else if (!dryRun) report.skipped.push("Initial Super Admin not provisioned because CMS_ADMIN_EMAIL or CMS_ADMIN_PASSWORD_HASH is missing; rerun the seed after securely setting both values.");

await saveRecord("siteSettings", { title: website.site.shortName, slug: "global", data: { ...website.site, logo: "/images/brand/desire-logo.png", favicon: "/images/brand/desire-logo.png" } });
await saveRecord("seoSettings", { title: "Global SEO defaults", slug: "global", data: { defaultTitle: website.site.seoTitle || `${website.site.shortName} | Study Abroad from Nepal`, description: website.site.seoDescription || website.site.description, openGraphTitle: "A considered start to your study abroad journey", openGraphImage: "/images/about/advising-session-1600.webp", twitterCard: "summary_large_image" } });
await saveRecord("homepage", { title: "Homepage", slug: "homepage", data: { heroHeading: "Study abroad, with a clear plan.", heroTitleLine1: "Study abroad,", heroTitleLine2: "with a", heroTitleAccent: "clear plan.", heroDescription: "Explore destinations and courses with practical guidance on applications, costs and what to do next.", heroLabel: "New Zealand + USA · Kathmandu, Nepal", primaryCta: "Explore study options", primaryUrl: "/study-abroad", secondaryCta: "Talk to our team", secondaryUrl: "/contact", backgroundVideos: homepageSections.hero.backgroundVideos, visible: true, sections: homepageSections } });

for (const [index, country] of website.countries.entries()) {
  await saveRecord("destinations", { title: country.name, slug: country.slug, data: { ...country, published: true }, position: index });
  for (const [faqIndex, [question, answer]] of (country.faqs ?? []).entries()) {
    await saveRecord("faqs", { title: question, slug: `${country.slug}-faq-${faqIndex + 1}`, data: { question, answer, category: "Destinations", destination: country.slug, published: true }, position: index * 100 + faqIndex });
  }
}
for (const [index, service] of website.services.entries()) await saveRecord("services", { title: service.name, slug: service.slug, data: { ...service, published: true, homepageVisible: true }, position: index });
for (const [index, item] of website.testimonials.entries()) await saveRecord("testimonials", { title: item.name, slug: recordSlug(item.name), data: { ...item, featured: index < 3, consentStatus: "already_published_on_source_website" }, position: index });
const universitySlugCounts = new Map();
for (const institution of website.institutions) {
  const baseSlug = recordSlug(institution.name);
  universitySlugCounts.set(baseSlug, (universitySlugCounts.get(baseSlug) ?? 0) + 1);
}
for (const [index, institution] of website.institutions.entries()) {
  const baseSlug = recordSlug(institution.name);
  const slug = universitySlugCounts.get(baseSlug) > 1 ? `${baseSlug}-${recordSlug(institution.country)}` : baseSlug;
  const isFeatured = website.featuredUniversities?.some((item) => typeof item === "string" ? item === institution.name : item?.name === institution.name) ?? false;
  await saveRecord("universities", { title: institution.name, slug, data: { ...institution, partnershipStatus: "unverified", featured: isFeatured }, position: index });
}
for (const [index, course] of courses.entries()) await saveRecord("courses", { title: course.title, slug: course.id, data: course, position: index });
for (const [index, award] of scholarships.entries()) await saveRecord("scholarships", { title: award.title, slug: award.id, data: award, position: index });
for (const [index, post] of website.posts.entries()) await saveRecord("blogPosts", { title: post.title, slug: post.slug, status: post.archived ? "archived" : "published", data: post, position: index });
for (const [index, category] of ["Study Abroad", "Student Visa", "IELTS and PTE", "Scholarships", "University Updates", "Admission Guidance", "Student Success", "Company News"].entries()) await saveRecord("blogCategories", { title: category, slug: recordSlug(category), data: { category }, position: index });
for (const [index, [question, answer]] of website.destinationFAQs.entries()) await saveRecord("faqs", { title: question, slug: `general-${index + 1}`, data: { question, answer, category: "General", published: true }, position: index });
let faqOrder = website.destinationFAQs.length;
for (const service of website.services) for (const [question, answer] of service.faqs ?? []) {
  faqOrder += 1;
  await saveRecord("faqs", { title: question, slug: `${service.slug}-faq-${faqOrder}`, data: { question, answer, category: "Services", service: service.slug, published: true }, position: faqOrder });
}
for (const [index, section] of guides.financeSections.entries()) await saveRecord("financialGuides", { title: section.title, slug: section.slug, data: { ...section, reviewedAt: "2026-12-08" }, position: index });
await saveRecord("studentSupport", { title: "Student support journey", slug: pageDefaults.studentSupportPage.slug, data: pageDefaults.studentSupportPage });
await saveRecord("studentSupport", { title: "Before departure checklist", slug: pageDefaults.preparePage.slug, data: pageDefaults.preparePage, position: 1 });
await saveRecord("studentSupport", { title: "Arrival and settlement guides", slug: pageDefaults.arrivalPage.slug, data: pageDefaults.arrivalPage, position: 2 });
await saveRecord("parentGuides", { title: "Parent information centre", slug: pageDefaults.parentPage.slug, data: pageDefaults.parentPage });
await saveRecord("interviewQuestions", { title: "Interview preparation page", slug: "page-settings", data: pageDefaults.interviewPage, position: 0 });
let interviewPosition = 1;
for (const [category, questions] of [["university", pageDefaults.interviewPage.universityQuestions], ["visa", pageDefaults.interviewPage.visaQuestions]]) {
  for (const [question, answer] of questions) await saveRecord("interviewQuestions", { title: question, slug: `${category}-${recordSlug(question)}`, data: { category, question, answer }, position: interviewPosition++ });
}
await saveRecord("privacyPolicy", { title: "Privacy Policy", slug: pageDefaults.privacyPolicyPage.slug, data: pageDefaults.privacyPolicyPage });
await saveRecord("pages", { title: "Counselling Appointment Request", slug: pageDefaults.appointmentRequestPage.slug, data: pageDefaults.appointmentRequestPage });
for (const [index, [slug, sections]] of Object.entries(routePageSections).entries()) {
  const title = slug.split("-").map((part) => part[0]?.toUpperCase() + part.slice(1)).join(" ");
  await saveRecord("pages", { title: `${title} page sections`, slug, data: { sections }, position: index + 1 });
}
await importTeam();

const teamBranchNames = dryRun
  ? [...importedTeamBranches].sort()
  : [...new Set((await query("SELECT data->>'branch' AS branch FROM cms_team WHERE data->>'branch' IS NOT NULL ORDER BY branch")).map((row) => row.branch))];
for (const [index, branch] of teamBranchNames.entries()) await saveRecord("branches", { title: branch, slug: recordSlug(branch), data: { name: branch, source: "Existing published team directory", address: branch === "Head Office" ? website.site.address : "Address not verified; confirm with Desire before publishing office details.", phone: branch === "Head Office" ? website.site.phone : "", email: branch === "Head Office" ? website.site.email : "", verified: branch === "Head Office" }, position: index });

const mainNavigation = [
  { label: "Home", href: "/" },
  { label: "Destinations", href: "/study-abroad", panelClass: "destination-menu", children: [
    { label: "Explore all destinations", href: "/study-abroad", all: true },
    { label: "Primary destinations", sectionLabel: true },
    ...website.countries.filter((country) => ["new-zealand", "usa"].includes(country.slug)).map((country) => ({ label: country.name, href: `/study-abroad/${country.slug}`, prefix: country.flag })),
    { label: "Other destinations", sectionLabel: true },
    ...website.countries.filter((country) => !["new-zealand", "usa"].includes(country.slug)).map((country) => ({ label: country.name, href: `/study-abroad/${country.slug}`, prefix: country.flag })),
  ] },
  { label: "Finances", href: "/plan-your-finances", children: [
    { label: "Financial planning hub", href: "/plan-your-finances", all: true },
    ...guides.financeSections.map((guide) => ({ label: guide.title, href: `/plan-your-finances/${guide.slug}` })),
  ] },
  { label: "Courses", href: "/courses", children: [{ label: "Course finder", href: "/courses" }, { label: "University directory", href: "/universities" }] },
  { label: "Student Support", href: "/student-support", children: [{ label: "After-arrival support", href: "/student-support" }, { label: "Prepare for departure", href: "/prepare" }, { label: "Arrival guides", href: "/arrival" }, { label: "Our services", href: "/services" }] },
  { label: "Parents", href: "/parents" },
  { label: "About", href: "/about", children: [{ label: "Who We Are", href: "/about#who-we-are" }, { label: "Our Team", href: "/about#our-team" }, { label: "Team and office", href: "/about/team-office" }] },
  { label: "Resources", href: "/blog", children: [{ label: "Scholarships", href: "/scholarships" }, { label: "FAQs", href: "/faqs" }, { label: "Journal", href: "/blog" }, { label: "Student stories", href: "/success-stories" }, { label: "Interview preparation", href: "/interview-preparation" }, { label: "Image credits", href: "/image-credits" }] },
  { label: "Contact", href: "/contact", cta: true, children: [{ label: "Book a counselling appointment", href: "/appointments" }, { label: "Office locations", href: "/about/team-office" }] },
];
await saveRecord("navigation", { title: "Main navigation", slug: "main", data: { navigationVersion: 2, items: mainNavigation }, position: 0 });
await saveRecord("navigation", { title: "Footer navigation", slug: "footer", data: { groups: [
  { label: "Explore", items: [
    { label: "About us", href: "/about" }, { label: "Team and office", href: "/about/team-office" }, { label: "Our services", href: "/services" },
    { label: "Course finder", href: "/courses" }, { label: "Universities", href: "/universities" }, { label: "Scholarships", href: "/scholarships" },
    { label: "Parent information", href: "/parents" }, { label: "Student support", href: "/student-support" }, { label: "Counselling appointment", href: "/appointments" },
    { label: "FAQs", href: "/faqs" }, { label: "Interview preparation", href: "/interview-preparation" }, { label: "Journal", href: "/blog" },
    { label: "Image credits", href: "/image-credits" }, { label: "Contact", href: "/contact" },
  ] },
  { label: "Services", items: website.services.map((service) => ({ label: service.name, href: `/services/${service.slug}` })) },
  { label: "Destinations", items: website.countries.map((country) => ({ label: country.name, href: `/study-abroad/${country.slug}` })) },
] }, position: 1 });

const about = { establishmentYear: website.site.established, companyDescription: website.site.description, vision: "Make global education more reachable.", mission: "Turn complex information into clear next steps.", goal: "Build a plan around the student.", highlights: ["One-to-one profile review", "Course-first planning", "Document and deadline organisation", "Clear official-source signposting"], image: "/images/about/tribhuvan-library.webp", imageAlt: "University students studying business books in a Tribhuvan University library.", sections: aboutSections };
await saveRecord("about", { title: "About Desire Educational Consultancy", slug: "about", data: about });
await saveRecord("contact", { title: "Contact Desire", slug: "contact", data: { address: website.site.address, phone: website.site.phone, whatsappPhone: website.site.whatsappPhone, whatsappUrl: website.site.whatsappUrl, email: website.site.email, openingHours: website.site.hours, socialLinks: website.site.socials, enquiryStorage: "private CMS inbox; consent-gated; 365-day default retention" } });

await importAssets();
if (!dryRun) await query("INSERT INTO cms_activity_logs (id, actor, action, collection, summary) VALUES ($1, $2, 'seed', 'all', 'Imported existing website content and local media assets')", [randomUUID(), "initial-content-import"]);
report.finishedAt = new Date().toISOString();
report.assetCount = report.imported.mediaAssets ?? 0;
if (dryRun) {
  report.scanned = report.imported;
  delete report.imported;
}
const outputDirectory = path.join(root, "docs");
await writeFile(path.join(outputDirectory, "cms-import-report.json"), `${JSON.stringify(report, null, 2)}\n`);
console.log(`${dryRun ? "CMS inventory finished without database writes" : "CMS seed finished"}. ${dryRun ? "Scanned" : "Imported content records by collection"}: ${JSON.stringify(dryRun ? report.scanned : report.imported)}. Report: docs/cms-import-report.json`);

