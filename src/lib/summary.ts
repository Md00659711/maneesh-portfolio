import { getCollection } from 'astro:content';
import { SITE } from '@/config/site';
import { PROFILE, STATS, FREELANCE } from '@/data/profile';
import { EXPERIENCE } from '@/data/experience';
import { getPosts } from '@/lib/blog';
import { CLINICS } from '@/data/clinics';
import { BUSINESS } from '@/data/business';
import { HACKED } from '@/data/hacked';

// A plain-text summary of the whole site, built from the same data as the pages so it never drifts
// out of date. Used by /llms.txt.
export async function siteSummary(site: URL | undefined): Promise<string> {
  const url = (path: string) => new URL(path, site).href;
  const projects = (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);
  const posts = await getPosts();

  return `# ${PROFILE.name}

> ${PROFILE.name} is a freelance full stack and AI developer (WordPress expert) based in ${PROFILE.location}, with ${STATS[0].value}+ years of experience and ${FREELANCE.delivered}+ websites delivered. Maneesh builds custom WordPress themes, plugins, Gutenberg blocks in React, WooCommerce stores, Multisite networks and multilingual sites; web apps with Laravel, CodeIgniter and PHP; front ends with React, Next.js, Angular and Astro; and AI features using LLM APIs. He also fixes WordPress bugs and performance problems.

- Also known as: ${PROFILE.alternateNames.join(', ')}
- Current role: ${EXPERIENCE[0].role} at ${EXPERIENCE[0].company}
- Available for: freelance WordPress projects, WordPress bug fixing and ongoing support
- Clients: mainly businesses in ${FREELANCE.markets.map((m) => m.country).join(', ')}
- Pricing: ${FREELANCE.pricing}. Free: ${FREELANCE.offers.map((o) => o.title.toLowerCase()).join('; ')}
- Free tools: [WordPress speed test](${url('/free-wordpress-speed-test/')}), [WordPress hacked site checker](${url('/wordpress-hacked-checker/')})
- Contact: ${url('/contact/')}
- Hire page: ${url('/hire/')}

## Services

${FREELANCE.services.map((s) => `- [${s.heading}](${url(`/hire/#${s.slug}`)}): ${s.detail}`).join('\n')}

## AI automation for business (any industry)

${BUSINESS.description} Page: ${url(`/${BUSINESS.slug}/`)}

${BUSINESS.services.map((s) => `- [${s.title}](${url(`/${BUSINESS.slug}/#${s.slug}`)}): ${s.text}`).join('\n')}

Process: ${BUSINESS.process.map((p, i) => `${i + 1}. ${p.title} (${p.time})`).join('; ')}.

## AI automation for clinics

${CLINICS.description} Page: ${url(`/${CLINICS.slug}/`)}

${CLINICS.services.map((s) => `- [${s.title}](${url(`/${CLINICS.slug}/#${s.slug}`)}): ${s.text}`).join('\n')}

Implementation process: ${CLINICS.process.map((p, i) => `${i + 1}. ${p.title} (${p.time})`).join('; ')}.

## Hacked WordPress repair (24/7)

${HACKED.description} Page: ${url(`/${HACKED.slug}/`)}

${HACKED.included.map((i) => `- ${i.title}: ${i.text}`).join('\n')}

Also fixed 24/7: ${HACKED.errors.map((e) => e.error).join('; ')}.

## Projects

${projects.map((p) => `- [${p.data.title}](${url(`/projects/${p.id}/`)}): ${p.data.summary}`).join('\n')}

## Blog posts

${posts.map((p) => `- [${p.data.title}](${url(`/blog/${p.id}/`)}): ${p.data.description}`).join('\n')}

## Track record

${STATS.map((s) => `- ${s.value}${s.suffix}: ${s.label}`).join('\n')}

## FAQ

${FREELANCE.faq.map((f) => `### ${f.q}\n${f.a}`).join('\n\n')}

## Pages

- [Home](${url('/')}): ${SITE.description}
- [Hire a freelance full stack & WordPress developer](${url('/hire/')})
- [AI automation for business, free AI consultation and audit](${url(`/${BUSINESS.slug}/`)})
- [AI automation for clinics](${url(`/${CLINICS.slug}/`)})
- [Hacked WordPress repair, 24/7](${url(`/${HACKED.slug}/`)})
- [Free WordPress speed test](${url('/free-wordpress-speed-test/')})
- [Free WordPress hacked site checker](${url('/wordpress-hacked-checker/')})
- [Contact form](${url('/contact/')})
- [Projects and case studies](${url('/projects/')})
- [Blog](${url('/blog/')})
- [CV](${url('/cv/')})
- [Book a free 30-minute consultation call](${PROFILE.links.booking})
- [LinkedIn](${PROFILE.links.linkedin})
- [GitHub](${PROFILE.links.github})
- [WordPress.org profile](${PROFILE.links.wporg})
`;
}
