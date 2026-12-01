// Social share images (Open Graph). One PNG is generated per entry in getOgPages() at build time.
// When you add a new page, add an entry here too, or it will fall back to the home image.
import { getCollection } from 'astro:content';
import { SITE } from '@/config/site';
import { PROFILE, FREELANCE } from '@/data/profile';
import { getPosts } from '@/lib/blog';
import { CLINICS } from '@/data/clinics';
import { BUSINESS } from '@/data/business';
import { HACKED } from '@/data/hacked';

export type OgPage = { slug: string; eyebrow: string; title: string; subtitle: string; tags: string[] };

export async function getOgPages(): Promise<OgPage[]> {
  const projects = await getCollection('projects');
  const posts = await getPosts();
  return [
    { slug: 'home', eyebrow: `${PROFILE.role} · ${PROFILE.speciality}`, title: PROFILE.name, subtitle: SITE.description, tags: ['AI automation', 'Free AI audit', 'Laravel', 'React', 'WordPress'] },
    { slug: 'projects', eyebrow: 'Projects', title: 'Projects & case studies', subtitle: 'WordPress, WooCommerce and Gutenberg platforms I have built.', tags: [] },
    { slug: 'hire', eyebrow: 'Freelance · fixed-price quotes', title: 'Hire an AI & full stack developer', subtitle: `${FREELANCE.delivered}+ projects delivered for US, UK and European businesses. Free estimate and 7 days free support.`, tags: ['AI automation', 'Laravel', 'React', 'WordPress'] },
    { slug: BUSINESS.slug, eyebrow: 'AI for business · US · UK · Europe', title: 'AI automation for your business', subtitle: 'AI assistants, lead follow-up, booking and workflow automation for any industry. Start with a free AI consultation and audit.', tags: ['Any industry', 'Fixed price', 'Free audit'] },
    { slug: CLINICS.slug, eyebrow: 'AI for clinics · US · UK · Europe', title: 'AI automation for clinics', subtitle: 'A 24/7 AI receptionist, booking, no-show reminders and patient intake for dental, physio and private clinics.', tags: ['AI receptionist', 'GDPR', 'HIPAA-aware', 'Free audit'] },
    { slug: HACKED.slug, eyebrow: '24/7 emergency · UK · US · EU', title: 'Hacked WordPress repair', subtitle: 'Malware and back doors removed, Google warning lifted, the hole closed. Fixed price, no fix no fee.', tags: ['Malware removal', '24/7', '30-day guarantee'] },
    { slug: 'free-wordpress-speed-test', eyebrow: 'Free tool', title: 'Free WordPress speed test', subtitle: 'Check Core Web Vitals and see what slows your WordPress site down, in plain English.', tags: ['Core Web Vitals', 'PageSpeed', 'WordPress'] },
    { slug: 'wordpress-hacked-checker', eyebrow: 'Free tool', title: 'Is my WordPress site hacked?', subtitle: 'Free checker for spam redirects, hidden spam shown to Google, injected scripts and blacklisting.', tags: ['Malware', 'Security', 'WordPress'] },
    { slug: 'contact', eyebrow: 'Contact · reply within hours', title: 'Tell me what you need', subtitle: 'AI automation, WordPress fixes and new builds for UK, US and EU businesses. Free estimate, emergencies 24/7.', tags: ['Free estimate', 'WhatsApp', '24/7'] },
    { slug: 'cv', eyebrow: 'CV / Résumé', title: PROFILE.name, subtitle: `${PROFILE.role} · ${PROFILE.speciality} · 6+ years · ${PROFILE.location}`, tags: ['Download PDF'] },
    { slug: 'blog', eyebrow: 'Blog', title: 'Notes from the WordPress trenches', subtitle: 'Plain-English guides on speed, fixes, security and WooCommerce.', tags: ['Performance', 'Security', 'WooCommerce'] },
    ...posts.map((p) => ({
      slug: `blog-${p.id}`,
      eyebrow: `Blog · ${p.data.category}`,
      title: p.data.title,
      subtitle: p.data.description,
      tags: p.data.tags.slice(0, 3),
    })),
    ...projects.map((p) => ({
      slug: `projects-${p.id}`,
      eyebrow: 'Case study',
      title: p.data.title,
      subtitle: p.data.summary,
      tags: p.data.stack.slice(0, 4),
    })),
  ];
}

/** "/projects/sigma-world/" → "projects-sigma-world", "/" → "home" */
export const ogSlugFromPath = (pathname: string) => pathname.replace(/^\/|\/$/g, '').replace(/\//g, '-') || 'home';
