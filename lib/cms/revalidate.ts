import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";

const paths: Record<string, Array<{ path: string; type?: "page" | "layout" }>> = {
  homepage: [{ path: "/" }], about: [{ path: "/about" }], siteSettings: [{ path: "/", type: "layout" }, { path: "/contact" }, { path: "/about/team-office" }],
  pages: [{ path: "/appointments" }],
  services: [{ path: "/" }, { path: "/services" }, { path: "/services/[slug]", type: "page" }],
  blogPosts: [{ path: "/" }, { path: "/blog" }, { path: "/blog/[slug]", type: "page" }], blogCategories: [{ path: "/blog" }],
  destinations: [{ path: "/" }, { path: "/study-abroad" }, { path: "/study-abroad/[country]", type: "page" }],
  faqs: [{ path: "/faqs" }, { path: "/study-abroad/[country]", type: "page" }], testimonials: [{ path: "/" }, { path: "/success-stories" }], universities: [{ path: "/universities" }, { path: "/universities/[slug]", type: "page" }, { path: "/" }],
  courses: [{ path: "/courses" }], scholarships: [{ path: "/scholarships" }, { path: "/" }], team: [{ path: "/about/team-office" }, { path: "/about" }],
  financialGuides: [{ path: "/plan-your-finances" }, { path: "/plan-your-finances/[topic]", type: "page" }], studentSupport: [{ path: "/student-support" }, { path: "/prepare" }, { path: "/arrival" }],
  parentGuides: [{ path: "/parents" }], interviewQuestions: [{ path: "/interview-preparation" }], imageCredits: [{ path: "/image-credits" }], contact: [{ path: "/contact" }], privacyPolicy: [{ path: "/privacy-policy" }],
  branches: [{ path: "/about/team-office" }],
  navigation: [{ path: "/", type: "layout" }],
  seoSettings: [{ path: "/", type: "layout" }],
};

export function revalidateCmsCollection(collection: string) {
  revalidateTag(`cms-${collection}`);
  if (collection === "siteSettings") revalidateTag("cms-site-settings");
  for (const target of paths[collection] ?? []) revalidatePath(target.path, target.type);
}

