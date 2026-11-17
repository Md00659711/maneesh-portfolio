// Global site settings. Every page reads from here, so you change things in one place.
export const SITE = {
  name: 'Maneesh Singh Dhanik',
  shortName: 'Maneesh',
  title: 'Maneesh Singh Dhanik (Manish Dhanik) — Full Stack & AI Developer, WordPress Expert',
  description:
    'Maneesh (Manish) Dhanik, freelance full stack & AI developer: WordPress, Laravel, PHP, React, Next.js, Angular, Astro. 100+ sites, 6+ years, from $10/hour.',
  locale: 'en_GB',
  lang: 'en',
  twitterHandle: '',
};

// Main navigation. `href` values starting with "/#" are sections on the home page;
// real pages (like /projects/) work the same way, so adding a page is just adding a line here.
export const NAV = [
  { label: 'About', href: '/#about' },
  { label: 'Mindset', href: '/#mindset' },
  { label: 'Skills', href: '/#skills' },
  { label: 'Experience', href: '/#experience' },
  { label: 'Projects', href: '/projects/' },
  { label: 'Blog', href: '/blog/' },
  { label: 'Services', href: '/hire/' },
  { label: 'CV', href: '/cv/' },
  { label: 'Contact', href: '/#contact' },
];
