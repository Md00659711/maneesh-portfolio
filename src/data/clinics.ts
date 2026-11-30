// Content for the /ai-automation-for-clinics/ landing page. Kept here (not in the page) so llms.txt and the
// share image read the same text, and the copy can be edited without touching markup.
//
// Keyword map (Nov 2026 research, see the page's FAQ and headings):
//   primary   : ai automation for clinics
//   secondary : ai receptionist for clinics, ai receptionist for dental practices, clinic chatbot,
//               reduce patient no-shows, missed calls clinic, patient intake automation,
//               gdpr compliant ai receptionist (UK/EU), hipaa ai receptionist (US)
//   long tail : ai for physiotherapy clinics, ai for aesthetic clinics, ai for private clinics uk,
//               whatsapp chatbot for clinics, appointment reminder automation

export const CLINICS = {
  slug: 'ai-automation-for-clinics',
  title: 'AI Automation for Clinics: AI Receptionist & Booking',
  description:
    'AI automation for dental, physio and private clinics in the US, UK and EU: a 24/7 AI receptionist, no-show reminders and patient intake. Free AI audit.',

  markets: [
    { country: 'United States', flag: '🇺🇸', note: 'HIPAA-aware builds' },
    { country: 'United Kingdom', flag: '🇬🇧', note: 'UK GDPR, UK-hosted options' },
    { country: 'European Union', flag: '🇪🇺', note: 'GDPR, EU-hosted options' },
    { country: 'Ireland', flag: '🇮🇪', note: 'GDPR' },
    { country: 'Germany', flag: '🇩🇪', note: 'GDPR' },
    { country: 'Netherlands', flag: '🇳🇱', note: 'GDPR' },
  ],

  // Market facts, each with a public source. Figures are directional: most clinic data comes from surveys
  // and vendor models, so the page words them carefully.
  facts: [
    {
      value: '~1 in 10',
      text: 'dental appointments end as a no-show. Each empty chair is lost revenue you cannot get back.',
      source: { label: 'DMLY no-show benchmarks 2026', href: 'https://dmly.io/appointment-no-show-statistics-by-industry/' },
    },
    {
      value: '£5k/mo',
      text: 'at stake for a typical UK private clinic from calls that ring out, even if only half of those callers would have booked.',
      source: { label: 'Ringmere UK Missed Call Report 2026', href: 'https://ringmere.com/blog/uk-missed-call-report-2026' },
    },
    {
      value: '11–14%',
      text: 'of US medical practices use an AI receptionist so far. Most clinics have not started, so early movers stand out.',
      source: { label: 'Claire, State of AI Receptionists 2026', href: 'https://www.letsaskclaire.com/research/state-of-ai-receptionists-medical-practice-2026' },
    },
    {
      value: '61%',
      text: 'of small businesses say they use AI, but mostly as experiments. Lack of time and cost are the top blockers.',
      source: { label: 'OECD, Empowering SMEs in the age of AI (2026)', href: 'https://www.oecd.org/content/dam/oecd/en/publications/reports/2026/04/empowering-smes-in-the-age-of-ai_7f58652c/bf5a9816-en.pdf' },
    },
  ],

  // The everyday front-desk problems, in the clinic owner's own words.
  problems: [
    { error: 'Phone rings out at lunch and after 6pm', fix: 'AI receptionist answers and books 24/7' },
    { error: 'Patients forget appointments (no-shows)', fix: 'SMS, WhatsApp and email reminders with one-tap reschedule' },
    { error: 'Same 20 questions every day: prices, parking, hours', fix: 'AI answers from your own clinic info, not guesses' },
    { error: 'New patient forms filled in on paper at reception', fix: 'Online intake sent before the visit, straight into your system' },
    { error: 'Treatment enquiries go cold in the inbox', fix: 'Instant reply + follow-up sequence for leads' },
    { error: 'Too few Google reviews', fix: 'Automatic review request after each visit' },
  ],

  services: [
    {
      icon: '📞',
      slug: 'ai-receptionist',
      title: 'AI receptionist for clinics',
      text: 'A 24/7 AI receptionist on your website chat, WhatsApp or phone line. It answers questions about treatments, prices and opening hours from your own clinic information, books or requests appointments, and hands anything clinical or urgent to your team.',
    },
    {
      icon: '📅',
      slug: 'booking-and-reminders',
      title: 'Online booking and no-show reminders',
      text: 'Appointment reminders by SMS, WhatsApp and email, with confirm, cancel and reschedule links. Freed slots can be offered to a waiting list automatically, so a cancellation becomes a booking instead of an empty chair.',
    },
    {
      icon: '📝',
      slug: 'patient-intake',
      title: 'Patient intake automation',
      text: 'New patient forms, medical history and consent collected online before the first visit, checked for missing answers and sent to your practice management system or inbox. Less paperwork at the front desk, faster check-in.',
    },
    {
      icon: '💬',
      slug: 'clinic-chatbot',
      title: 'Clinic website chatbot',
      text: 'An AI chatbot on your WordPress or custom website that is trained only on your pages, price list and FAQs. It turns visitors into enquiries at 10pm on a Sunday, and never invents a price or a treatment you do not offer.',
    },
    {
      icon: '🎯',
      slug: 'lead-follow-up',
      title: 'Treatment enquiry follow-up',
      text: 'For high-value treatments such as implants, Invisalign, aesthetics or physio packages: an instant, personal reply to every enquiry, then a short follow-up sequence until the patient books or says no. Every lead is logged in your CRM.',
    },
    {
      icon: '⭐',
      slug: 'reviews-and-admin',
      title: 'Reviews and admin automation',
      text: 'Automatic Google review requests after appointments, AI summaries of enquiries and voicemails for your team, and simple dashboards that show calls answered, bookings made and no-shows saved.',
    },
  ],

  clinicTypes: [
    { icon: '🦷', title: 'Dental practices', text: 'New patient bookings, recalls, hygiene reminders, implant and Invisalign enquiries.' },
    { icon: '🦴', title: 'Physio, chiro and osteo', text: 'Course bookings, reminders between sessions, intake forms and exercise follow-ups.' },
    { icon: '✨', title: 'Aesthetic clinics', text: 'Consultation bookings and enquiry follow-up, with no prescription medicine names or prices quoted by AI.' },
    { icon: '🩺', title: 'Private GP and medical clinics', text: 'Appointment admin, FAQs and triage to the right person, never medical advice from the AI.' },
    { icon: '🧠', title: 'Therapy and counselling', text: 'Discreet booking, first-appointment reminders and secure intake forms.' },
    { icon: '🐾', title: 'Veterinary practices', text: 'Booking, vaccination reminders and out-of-hours routing to the emergency line.' },
  ],

  // The AI implementation process, used for the steps section and HowTo-style answers.
  process: [
    {
      title: 'Free AI audit call',
      time: '30 min',
      text: 'We look at your phones, website, booking system and front desk. You get a short written list of the 3 tasks that AI can take off your team first, with a rough estimate of hours and revenue saved.',
    },
    {
      title: 'Workflow map and fixed quote',
      time: '2–3 days',
      text: 'I map each workflow step by step: what the patient asks, what the AI does, when a human takes over. You approve the scripts, the data it can use and a fixed price before any build starts.',
    },
    {
      title: 'Build and integrate',
      time: '1–3 weeks',
      text: 'As a full stack developer I build the whole chain: the AI assistant, your website (WordPress, Laravel, React or Next.js), and the connections to your booking system, calendar, CRM, WhatsApp or SMS provider.',
    },
    {
      title: 'Test with real patient scenarios',
      time: '3–5 days',
      text: 'We test dozens of real questions, edge cases and emergencies. Guardrails make sure the AI never gives medical advice, never invents prices, and always hands over to a person when it should.',
    },
    {
      title: 'Launch and train your team',
      time: '1 day',
      text: 'Go live on one channel first, then roll out. Your front desk gets a 30-minute walkthrough and a one-page guide. No technical skills needed on your side.',
    },
    {
      title: 'Measure and improve',
      time: 'monthly',
      text: 'A simple monthly report: calls and chats answered, bookings made, no-shows avoided. I review the conversations the AI could not handle and improve it, so it gets better every month.',
    },
  ],

  // Custom build vs a typical off-the-shelf SaaS tool. Honest: SaaS is fine for some clinics.
  compare: [
    { point: 'Who owns it', saas: 'Rented. Stops when you stop paying', custom: 'You own the code, data and accounts' },
    { point: 'Fits your booking system', saas: 'Only the integrations on their list', custom: 'Connected to the system you already use' },
    { point: 'Your website', saas: 'A widget bolted on', custom: 'Built into your site, fast and on-brand' },
    { point: 'Cost over time', saas: 'Monthly fee per seat, location or call', custom: 'Fixed build price, low running costs' },
    { point: 'Data location', saas: 'Wherever the vendor hosts', custom: 'UK, EU or US hosting chosen by you' },
    { point: 'Changes', saas: 'Feature request queue', custom: 'Changed for you, usually within days' },
  ],

  privacy: [
    { icon: '🔒', title: 'GDPR and UK GDPR by design', text: 'Data minimisation, a written data processing agreement, clear patient notices, and UK or EU hosting where you need it.' },
    { icon: '🇺🇸', title: 'HIPAA-aware for US clinics', text: 'Built on providers that sign a Business Associate Agreement (BAA), with protected health information kept out of tools that do not.' },
    { icon: '🚫', title: 'No medical advice, ever', text: 'The AI handles admin only. Symptoms, emergencies and clinical questions go straight to your team or the right emergency number (999, 911 or 112).' },
    { icon: '🧑‍⚕️', title: 'A human is always one step away', text: 'Every conversation can be handed to a person, and your team can see and correct what the AI said.' },
  ],

  packages: [
    {
      tag: 'Start here',
      title: 'Free AI audit',
      price: 'Free',
      note: '30-minute call + written action list',
      items: ['Review of your phones, website and booking flow', 'Top 3 AI automations for your clinic', 'Rough hours and revenue saved', 'No obligation'],
      primary: true,
    },
    {
      tag: 'Most clinics',
      title: 'Starter automation',
      price: 'Fixed price',
      note: 'Quoted after the audit · live in 2–4 weeks',
      items: ['One workflow built end to end (e.g. AI receptionist or reminders)', 'Integration with your website and booking system', 'Safety guardrails and human handover', 'Staff walkthrough + 7 days free support'],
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
      q: 'What is AI automation for clinics?',
      a: 'AI automation for clinics means using AI to handle repetitive front-desk work: answering calls and website chats, booking and reminding patients, collecting intake forms, following up enquiries and requesting reviews. The clinical work stays with your team; the AI takes care of admin, day and night.',
    },
    {
      q: 'What is an AI receptionist for a clinic?',
      a: 'An AI receptionist is an assistant that answers patients on your phone line, website chat or WhatsApp. It answers common questions from your own clinic information, books or requests appointments, and passes anything clinical, urgent or unusual to a member of staff.',
    },
    {
      q: 'Will an AI receptionist replace my front desk staff?',
      a: 'No. It takes the repetitive calls and messages, especially at lunch, after hours and at weekends, so your team can focus on patients in the clinic. Most clinics use it to stop missing calls, not to cut staff.',
    },
    {
      q: 'Is an AI receptionist GDPR compliant for UK and EU clinics?',
      a: 'It can be, but compliance depends on how it is built, not on the tool name. I set up a data processing agreement, collect only the data needed, give patients a clear notice, keep data in UK or EU hosting when required, and avoid sending health data to services that should not have it. Your clinic remains the data controller.',
    },
    {
      q: 'Can you build a HIPAA-compliant AI assistant for a US clinic?',
      a: 'I build HIPAA-aware systems: protected health information only goes to providers that sign a Business Associate Agreement, access is limited and logged, and the AI does not need patient records to answer general questions. Your practice keeps responsibility for its overall HIPAA compliance.',
    },
    {
      q: 'Will the AI give patients medical advice?',
      a: 'No. The assistant is limited to admin tasks such as bookings, opening hours, prices and directions. Questions about symptoms or treatment are handed to your clinicians, and emergencies are pointed to 999, 911 or 112 straight away.',
    },
    {
      q: 'Does it work with my booking or practice management system?',
      a: 'Usually yes. I am a full stack developer, so I connect the AI to the systems you already use through their APIs, calendars, email or webhooks, instead of making you switch software. We confirm exactly what is possible with your system during the free audit.',
    },
    {
      q: 'How do appointment reminders reduce no-shows?',
      a: 'Patients get a reminder by SMS, WhatsApp or email a day or two before, with one tap to confirm, cancel or reschedule. Cancelled slots can be offered to a waiting list, so fewer chairs stay empty.',
    },
    {
      q: 'How much does AI automation for a clinic cost?',
      a: 'The audit is free. Builds are a fixed price agreed before work starts, based on how many workflows and systems are involved, and most clinics start with one automation. Running costs (AI usage and SMS) are usually small and paid directly by you, with no per-seat fees.',
    },
    {
      q: 'How long does it take to set up?',
      a: 'A single automation, such as a website AI receptionist or reminder system, is usually live in 2 to 4 weeks, including testing with real patient scenarios and a walkthrough for your team.',
    },
    {
      q: 'Do you work with clinics in the US, UK and Europe?',
      a: 'Yes. I work remotely with clinics in the United States, the United Kingdom, Ireland and across the European Union. Calls are scheduled in your time zone, and data hosting is chosen to fit your local privacy rules.',
    },
  ],
};
