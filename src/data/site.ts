export const site = {
  name: 'Umme Kulsum Tumpa',
  handle: 'ummekulsumtumpa',
  /** Under the name on Home, and in page titles. */
  role: 'NLP Researcher · Software Engineer',
  tagline: ["Master's student and NLP researcher", 'IIT, University of Dhaka'],
  description:
    "Master's student in Software Engineering at IIT, University of Dhaka, and NLP researcher at BARTA Research Lab, working on efficient LLMs and LLM agents in Bangla. Full-time software engineer at Cefalo Bangladesh.",
  /** Home introduction, one string per paragraph (markup: src/lib/inline.ts). `lead` is the larger line. */
  intro: [
    { text: "I am a Master's student in Software Engineering at IIT, University of Dhaka, advised by [Dr. Ahmedul Kabir](https://iit.du.ac.bd/about_iit/individual_teacher/67), and a researcher at [BARTA Research Lab](https://barta-research-lab.github.io/)." },
    { text: 'My research focuses on making LLMs efficient, and reliable beyond English.', lead: true },
    { text: 'My thesis studies **adaptive inference**, where a model spends compute only where an input needs it. At BARTA, we test whether **LLM agents fail more when instructed in Bangla**. My **first-author paper**, [Voices of Care](/research/) (IEEE BigData 2025), used LLMs on 54.5K Reddit posts to find what dementia caregivers are looking for.' },
    { text: 'Alongside research, I work **full-time as a software engineer** at [Cefalo Bangladesh](https://cefalo.com), on [EAGL](https://eagl.app), a golf cart booking platform live in several European countries.' },
  ] as { text: string; lead?: boolean }[],
  location: 'Dhaka, Bangladesh',
  timezone: 'Asia/Dhaka',
  email: 'bsse1307@iit.du.ac.bd',
  links: {
    scholar: 'https://scholar.google.com/citations?user=3iF7aUQAAAAJ&hl=en',
    github: 'https://github.com/UmmeKulsumTumpa',
    linkedin: 'https://www.linkedin.com/in/umme-kulsum-tumpa-082245288',
    leetcode: 'https://leetcode.com/iampilgrim_',
    cv: '/cv.pdf',
  },
} as const;

/** Dock order. */
export const nav = [
  { id: 'home', label: 'Home', href: '/' },
  { id: 'education', label: 'Education', href: '/education/' },
  { id: 'experience', label: 'Experience', href: '/experience/' },
  { id: 'research', label: 'Research', href: '/research/' },
  { id: 'projects', label: 'Projects', href: '/projects/' },
  { id: 'writing', label: 'Writing', href: '/writing/' },
  { id: 'reading', label: 'Reading', href: '/reading/' },
] as const;

export type NavId = (typeof nav)[number]['id'];
