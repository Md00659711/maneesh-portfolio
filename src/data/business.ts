// Content for the /ai-automation/ landing page: AI automation for any business, starting with a free AI
// consultation and audit. Kept here (not in the page) so llms.txt and the share image read the same text.
//
// Keyword map:
//   primary   : ai automation for business, ai consultant for small business
//   secondary : free ai audit, free ai consultation, ai automation agency, ai receptionist for business,
//               ai chatbot for website, business process automation with ai, ai workflow automation
//   long tail : ai automation for small business uk, ai consultant us, ai lead follow-up, whatsapp ai chatbot

export const BUSINESS = {
  slug: 'ai-automation',
  title: 'AI Automation for Business: Free AI Consultation & Audit',
  description:
    'AI automation for any business in the US, UK and EU: AI assistants, lead follow-up, booking, admin and workflow automation. Start with a free AI consultation and audit.',

  markets: [
    { country: 'United States', flag: '🇺🇸', note: 'US time zones' },
    { country: 'United Kingdom', flag: '🇬🇧', note: 'UK GDPR, UK-hosted options' },
    { country: 'European Union', flag: '🇪🇺', note: 'GDPR, EU-hosted options' },
    { country: 'Ireland', flag: '🇮🇪', note: 'GDPR' },
    { country: 'Canada & Australia', flag: '🌏', note: 'remote, your time zone' },
  ],

  // Market facts with public sources. Kept general (not industry-specific).
  facts: [
    {
      value: '61%',
      text: 'of small businesses say they use AI, but mostly as experiments. Lack of time and cost are the top blockers.',
      source: { label: 'OECD, Empowering SMEs in the age of AI (2026)', href: 'https://www.oecd.org/content/dam/oecd/en/publications/reports/2026/04/empowering-smes-in-the-age-of-ai_7f58652c/bf5a9816-en.pdf' },
    },
    {
      value: '24/7',
      text: 'is when customers now expect an answer. Enquiries that arrive after hours and wait until morning often go to a competitor.',
      source: null,
    },
    {
      value: '1 task',
      text: 'is all you need to start. Most businesses get the best return by automating one painful, repetitive job first, then adding more.',
      source: null,
    },
  ],

  // Everyday problems most businesses share, in the owner's own words.
  problems: [
    { error: 'Calls and enquiries missed after hours', fix: 'AI assistant answers and captures every lead 24/7' },
    { error: 'Leads go cold in the inbox', fix: 'Instant reply + follow-up until they buy or say no' },
    { error: 'Same questions answered every day', fix: 'AI answers from your own info, not guesses' },
    { error: 'Copying data between tools by hand', fix: 'Systems connected, data moves automatically' },
    { error: 'Booking, quotes and invoices chased manually', fix: 'Automatic booking, reminders and quote follow-ups' },
    { error: 'Reports built in spreadsheets every week', fix: 'AI summaries and live dashboards' },
  ],

  services: [
    {
      icon: '💬',
      slug: 'ai-assistant',
      title: 'AI assistant for website, WhatsApp and phone',
      text: 'A 24/7 AI assistant trained only on your own business information. It answers customer questions, captures leads, books calls or appointments, and hands anything unusual to your team.',
    },
    {
      icon: '🎯',
      slug: 'lead-follow-up',
      title: 'Lead capture and follow-up',
      text: 'An instant, personal reply to every enquiry from your website, ads or social, then a short follow-up sequence by email, SMS or WhatsApp. Every lead is logged in your CRM so nothing slips through.',
    },
    {
      icon: '📅',
      slug: 'booking-and-reminders',
      title: 'Booking, reminders and scheduling',
      text: 'Online booking connected to your calendar, with reminders and one-tap reschedule links. Fewer no-shows and far less back-and-forth by email.',
    },
    {
      icon: '⚙️',
      slug: 'workflow-automation',
      title: 'Workflow and admin automation',
      text: 'The repetitive back-office work: data entry, copying between systems, documents, quotes, invoices and approvals. I connect your tools through their APIs so the work moves on its own.',
    },
    {
      icon: '📄',
      slug: 'documents-and-data',
      title: 'AI for documents and data',
      text: 'AI that reads emails, forms, PDFs and invoices, pulls out the details and files them in the right place. Plus AI summaries and reports, so you see what matters without building spreadsheets.',
    },
    {
      icon: '🧩',
      slug: 'custom-ai-apps',
      title: 'Custom AI web apps and internal tools',
      text: 'When an off-the-shelf tool does not fit: a custom web app or internal tool with AI built in, using Laravel, React, Next.js or WordPress, connected to the systems you already use.',
    },
  ],

  industries: [
    { icon: '🩺', title: 'Clinics and healthcare', text: 'AI receptionist, booking and no-show reminders.', href: '/ai-automation-for-clinics/' },
    { icon: '🏠', title: 'Real estate and property', text: 'Lead response, viewing bookings and tenant enquiries.' },
    { icon: '🛒', title: 'E-commerce and retail', text: 'Order questions, product help, abandoned-cart and review follow-ups.' },
    { icon: '🔧', title: 'Trades and home services', text: 'Quote requests, job booking and missed-call text-back.' },
    { icon: '⚖️', title: 'Law, accounting and agencies', text: 'Client intake, document handling and status updates.' },
    { icon: '🎓', title: 'Education and coaching', text: 'Enquiries, enrolment, scheduling and student support.' },
    { icon: '🍽️', title: 'Hospitality and restaurants', text: 'Reservations, FAQs and review requests.' },
    { icon: '💼', title: 'Any service business', text: 'If your team repeats it every day, it can probably be automated.' },
  ],

  process: [
    {
      title: 'Free AI consultation',
      time: '30 min',
      text: 'A friendly call about your business, your team and where time is lost. No jargon and no sales pitch: just an honest view of what AI can and cannot do for you.',
    },
    {
      title: 'Free AI audit and action list',
      time: '2–3 days',
      text: 'I review your website, tools and workflows and send a short written audit: the top 3 tasks AI can take over first, with a rough estimate of hours and money saved.',
    },
    {
      title: 'Workflow map and fixed quote',
      time: '2–3 days',
      text: 'If you want to go ahead, I map each workflow step by step: what the customer asks, what the AI does, when a human takes over. You approve it and a fixed price before any build starts.',
    },
    {
      title: 'Build and integrate',
      time: '1–3 weeks',
      text: 'As a full stack developer I build the whole chain: the AI, your website and the connections to your CRM, calendar, email, WhatsApp, SMS or accounting tools.',
    },
    {
      title: 'Test, launch and train your team',
      time: '3–5 days',
      text: 'We test real customer scenarios and edge cases, go live on one channel first, and your team gets a short walkthrough and a one-page guide.',
    },
    {
      title: 'Measure and improve',
      time: 'monthly',
      text: 'A simple monthly report of what the AI handled and what it saved. I review the cases it could not handle and improve it every month.',
    },
  ],

  compare: [
    { point: 'Who owns it', saas: 'Rented. Stops when you stop paying', custom: 'You own the code, data and accounts' },
    { point: 'Fits your tools', saas: 'Only the integrations on their list', custom: 'Connected to the systems you already use' },
    { point: 'Your website', saas: 'A widget bolted on', custom: 'Built into your site, fast and on-brand' },
    { point: 'Cost over time', saas: 'Monthly fee per seat or per use', custom: 'Fixed build price, low running costs' },
    { point: 'Data location', saas: 'Wherever the vendor hosts', custom: 'UK, EU or US hosting chosen by you' },
    { point: 'Changes', saas: 'Feature request queue', custom: 'Changed for you, usually within days' },
  ],

  trust: [
    { icon: '🔒', title: 'GDPR and privacy by design', text: 'Only the data needed, a written data processing agreement, clear customer notices and UK or EU hosting where you need it.' },
    { icon: '🎯', title: 'Answers from your info only', text: 'The AI uses your own pages, prices and policies, and says "let me check with the team" instead of inventing an answer.' },
    { icon: '🧑‍💼', title: 'A human is always one step away', text: 'Every conversation can be handed to a person, and your team can see and correct what the AI said.' },
    { icon: '🤝', title: 'Honest advice', text: 'If an off-the-shelf tool or no AI at all is the better choice for you, the audit will say so.' },
  ],

  packages: [
    {
      tag: 'Start here',
      title: 'Free AI consultation & audit',
      price: 'Free',
      note: '30-minute call + written audit',
      items: ['Review of your website, tools and workflows', 'Top 3 AI automations for your business', 'Rough hours and money saved', 'No obligation, keep the audit either way'],
      primary: true,
    },
    {
      tag: 'Most businesses',
      title: 'Starter automation',
      price: 'Fixed price',
      note: 'Quoted after the audit · live in 2–4 weeks',
      items: ['One workflow built end to end (e.g. AI assistant or lead follow-up)', 'Integration with your website and tools', 'Guardrails and human handover', 'Team walkthrough + 7 days free support'],
    },
    {
      tag: 'Ongoing',
      title: 'Monthly care plan',
      price: 'Monthly',
      note: 'Cancel any time',
      items: ['Monitoring and fixes', 'Monthly results report', 'Improvements from real conversations', 'New automations added over time'],
    },
  ],

  faq: [
    {
      q: 'What is AI automation for business?',
      a: 'AI automation means using AI to handle repetitive work your team does every day: answering customer questions, following up leads, booking, copying data between tools, reading documents and writing reports. Your people keep the work that needs judgement; the AI handles the rest, day and night.',
    },
    {
      q: 'What do I get from the free AI consultation and audit?',
      a: 'A 30-minute call about how your business works, followed by a short written audit: the top 3 tasks AI could take over first, how it would work, and a rough estimate of hours and money saved. It is free, with no obligation, and you keep the audit whether you work with me or not.',
    },
    {
      q: 'Which businesses can use AI automation?',
      a: 'Almost any business that handles enquiries, bookings, documents or repeated admin: clinics, real estate, e-commerce, trades, law and accounting firms, agencies, education, hospitality and more. If your team repeats a task every day, it is usually a good candidate.',
    },
    {
      q: 'Will AI replace my staff?',
      a: 'No. It takes the repetitive and after-hours work so your team can focus on customers and the work that needs a person. Most businesses use it to stop missing leads and to give their team time back, not to cut staff.',
    },
    {
      q: 'Does it work with the tools I already use?',
      a: 'Usually yes. As a full stack developer I connect AI to your existing website, CRM, calendar, email, WhatsApp, SMS or accounting software through their APIs and webhooks, instead of making you switch. We confirm what is possible during the free audit.',
    },
    {
      q: 'Is it GDPR compliant and safe for customer data?',
      a: 'It can be, and compliance comes from how it is built. I collect only the data needed, set up a data processing agreement, give customers a clear notice and use UK or EU hosting when required. Sensitive data is kept out of tools that should not have it.',
    },
    {
      q: 'How much does AI automation cost?',
      a: 'The consultation and audit are free. Builds are a fixed price agreed before work starts, based on how many workflows and systems are involved; most businesses start with one automation. Running costs such as AI usage and SMS are usually small and paid directly by you.',
    },
    {
      q: 'How long does it take?',
      a: 'A single automation, such as a website AI assistant or a lead follow-up system, is usually live in 2 to 4 weeks, including testing and a walkthrough for your team.',
    },
    {
      q: 'Do you work with businesses in the US, UK and Europe?',
      a: 'Yes. I work remotely with businesses in the United States, the United Kingdom, Ireland, the European Union and beyond. Calls are scheduled in your time zone.',
    },
  ],
};
