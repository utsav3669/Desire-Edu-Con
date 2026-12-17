export const aboutSectionDefaults = {
  hero: {
    eyebrowPrefix: "A Kathmandu story, since",
    heading: "Clarity for the journey ahead.",
    aside: "One student at a time, with time to understand the ambitions and constraints behind each decision.",
  },
  introduction: {
    eyebrow: "Who we are",
    heading: "Education decisions deserve personal attention.",
    paragraphs: [
      "Our work begins with listening: what a student has studied, what they want to learn, where they hope to go and what matters to their family. From there, we help make the choices and application steps easier to understand.",
    ],
    reviewNote: "Desire reports that it has sent more than 300 students to study abroad.",
    establishedLabel: "Established in Kathmandu, Nepal",
  },
  values: {
    eyebrow: "What guides us",
    heading: "A thoughtful approach, at every stage.",
    description: "Good counselling helps students ask better questions and make choices with a clearer understanding of the work ahead.",
    visionLabel: "01 / VISION",
    visionCopy: "Support students in pursuing their aspirations through informed choices and thoughtful guidance.",
    missionLabel: "02 / MISSION",
    missionCopy: "Help students understand study options, application requirements and the practical changes that come with studying in a new country.",
    goalLabel: "03 / GOAL",
    goalCopy: "Tailor course and institution research to each student’s profile, interests and goals.",
  },
  reasons: {
    eyebrow: "Why students choose us",
    heading: "Personalised, practical, and grounded in the details.",
    paragraphs: ["Study abroad is a significant decision for a student and their family. A useful conversation should make space for the academic record, the budget, the goals and the questions that are still open."],
    imageCaption: "A plan begins by understanding the person behind it.",
    linkLabel: "Talk with the team",
    linkUrl: "/contact",
  },
  director: {
    eyebrow: "A message from our Managing Director",
    quote: "Every student deserves a chance to explore their global dreams.",
    paragraphs: [
      "Studying abroad can be a life-changing experience. It brings new cultures, perspectives and opportunities. At Desire Educational Consultancy, we believe every student deserves the chance to explore that possibility, and we are committed to offering personal attention and guidance so students can make informed decisions.",
      "Choosing a university and a program can feel daunting. We take time to understand each student’s aspirations, strengths and goals, then research courses and institutions that fit their academic interests and future plans. The aim is to help students make a confident, considered choice.",
      "Our support continues through application preparation, document planning, visa information and pre-departure preparation. We remain committed to giving students clear, current information and helping them navigate the steps ahead.",
      "The published message also describes ongoing mentoring and resources, along with a student and alumni community intended to build lasting connections.",
      "We invite you to join us as we help students broaden their horizons and build a future where education knows no boundaries.",
    ],
    reviewNote: "Adapted for readability from the message published on the company’s existing website.",
  },
  stories: {
    eyebrow: "Student stories",
    heading: "Real journeys. Real achievements.",
    description: "Testimonials and study details displayed here are published on the existing company website. We have not added student photos because verified originals were not available with this project.",
  },
  process: {
    eyebrow: "A personal process",
    heading: "From first conversation to a plan that feels like yours.",
    steps: ["Understand your background, interests and goals", "Research courses, institutions and destinations", "Organise an application plan and its requirements", "Review offers and prepare for what follows", "Plan practical next steps before departure"],
  },
  profile: {
    eyebrow: "Company profile",
    heading: "Guidance shaped around each student.",
    description: "The source profile describes personalised counselling for students and parents from school through university, and support for aspiring Nepali students across locations in Nepal. Desire’s current public services focus on overseas study planning.",
  },
  callToAction: {
    title: "Have a question about your next step?",
    copy: "Talk through your goals with the Desire team in Dillibazar, Kathmandu.",
    button: "Contact Desire",
    href: "/contact",
  },
} as const;

export function mergeAboutSections(input: unknown) {
  const stored = input && typeof input === "object" && !Array.isArray(input) ? input as Record<string, unknown> : {};
  return Object.fromEntries(Object.entries(aboutSectionDefaults).map(([key, defaults]) => {
    const override = stored[key] && typeof stored[key] === "object" && !Array.isArray(stored[key]) ? stored[key] as Record<string, unknown> : {};
    return [key, { visible: true, ...defaults, ...override }];
  })) as { [Key in keyof typeof aboutSectionDefaults]: typeof aboutSectionDefaults[Key] & { visible: boolean } };
}
