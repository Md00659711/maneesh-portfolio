// Global site settings. Every page reads from here, so you change things in one place.
export const SITE = {
  name: 'Maneesh Singh Dhanik',
  shortName: 'Maneesh',
  title: 'Maneesh Singh Dhanik (Manish Dhanik) — AI Automation & Full Stack Developer',
  description:
    'AI automation & full stack developer for clinics and businesses in the US, UK and Europe: AI receptionists, workflow automation, web apps. Free AI audit.',
  locale: 'en_GB',
  lang: 'en',
  twitterHandle: '',
};

// Main navigation. `href` values starting with "/#" are sections on the home page;
// real pages (like /projects/) work the same way, so adding a page is just adding a line here.
export const NAV = [
  // Client-facing pages first; the job-hunting pages (Experience, CV) stay, further along.
  { label: 'AI for Clinics', href: '/ai-automation-for-clinics/' },
  { label: 'Services', href: '/hire/' },
  { label: 'Projects', href: '/projects/' },
  { label: 'Blog', href: '/blog/' },
  { label: 'About', href: '/#about' },
  { label: 'Experience', href: '/#experience' },
  { label: 'CV', href: '/cv/' },
  { label: 'Contact', href: '/#contact' },
];
