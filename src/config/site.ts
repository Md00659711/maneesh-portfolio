// Global site settings. Every page reads from here, so you change things in one place.
export const SITE = {
  name: 'Maneesh Singh Dhanik',
  shortName: 'Maneesh',
  title: 'Maneesh Singh Dhanik (Manish Dhanik) — AI Automation & Full Stack Developer',
  description:
    'AI automation & full stack developer for businesses of every kind in the US, UK and Europe: AI assistants, workflow automation, web apps. Free AI consultation and audit.',
  locale: 'en_GB',
  lang: 'en',
  twitterHandle: '',
};

// Main navigation. `href` values starting with "/#" are sections on the home page;
// real pages (like /projects/) work the same way, so adding a page is just adding a line here.
export const NAV = [
  // Kept to five so it fits on one line. "Hire me" (header button) covers contact; Experience and CV live in the footer.
  { label: 'AI for Business', href: '/ai-automation/' },
  { label: 'Services', href: '/hire/' },
  { label: 'Projects', href: '/projects/' },
  { label: 'Blog', href: '/blog/' },
  { label: 'About', href: '/#about' },
];
