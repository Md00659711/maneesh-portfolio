// Shown on the home page as a WordPress-style "Plugins" screen.
export type SkillGroup = {
  slug: string;
  name: string;
  description: string;
  items: string[];
};

export const SKILL_GROUPS: SkillGroup[] = [
  {
    slug: 'wordpress',
    name: 'WordPress Core',
    description: 'Custom themes, plugins and the modern WordPress stack.',
    items: ['WordPress', 'Bedrock', 'Sage / Acorn', 'Custom Themes', 'Plugin Development', 'Gutenberg Blocks', 'Multisite', 'WordPress VIP'],
  },
  {
    slug: 'frontend',
    name: 'Frontend Frameworks',
    description: 'Modern interfaces, single-page apps and static sites.',
    items: ['React', 'Next.js', 'Angular', 'Astro', 'TypeScript', 'JavaScript', 'jQuery', 'HTML5', 'CSS3', 'SCSS', 'Tailwind CSS'],
  },
  {
    slug: 'commerce',
    name: 'E-commerce & CMS',
    description: 'Stores, structured content and search.',
    items: ['WooCommerce', 'Payment Gateways', 'ACF', 'WPML', 'Algolia', 'Shopify', 'Webflow', 'Wix'],
  },
  {
    slug: 'backend',
    name: 'Backend & PHP Frameworks',
    description: 'Web apps, APIs and the glue between systems.',
    items: ['PHP (OOP)', 'Laravel', 'CodeIgniter', 'MySQL', 'REST APIs', 'Third-party APIs', 'AJAX', 'Query Optimisation', 'Caching'],
  },
  {
    slug: 'devops',
    name: 'DevOps & Tooling',
    description: 'Local-to-production workflows that are repeatable.',
    items: ['Docker', 'Composer', 'NPM', 'Git', 'GitHub Actions', 'Buddy', 'CI/CD', 'SSH', 'cPanel', 'SSL', 'Grafana', 'Linux'],
  },
  {
    slug: 'ai',
    name: 'AI Development',
    description: 'AI features in products, and AI-assisted engineering with human review.',
    items: ['LLM API Integration', 'AI Chatbots & Assistants', 'RAG (Retrieval-Augmented Generation)', 'AI Agents', 'MCP (Model Context Protocol)', 'Prompt Engineering', 'Generative AI', 'AI Pair Programming', 'AI Code Review'],
  },
  {
    slug: 'quality',
    name: 'SEO & Quality',
    description: 'Making sites findable, fast and safe.',
    items: ['Technical SEO', 'Yoast SEO', 'XML Sitemaps', 'Canonical URLs', 'Performance', 'Cross-browser Testing', 'Security', 'Agile / Scrum', 'Jira', 'PR / Code Review'],
  },
];

// Short list for the scrolling marquee in the hero.
export const MARQUEE = ['Full Stack', 'AI', 'WordPress', 'PHP', 'Laravel', 'CodeIgniter', 'React', 'Next.js', 'Angular', 'Astro', 'Gutenberg', 'Performance', 'WooCommerce', 'Bedrock', 'ACF', 'WPML', 'Tailwind', 'Docker', 'REST API', 'Algolia', 'MySQL', 'Git'];
