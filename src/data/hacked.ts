// Content for /hacked-wordpress-repair/. Kept out of the page so llms.txt and the share image use the same text.
//
// Keyword map (Search Console, Nov 2026 + competitor research):
//   primary   : hacked wordpress repair, fix hacked wordpress site
//   secondary : fix hacked wordpress site uk, fix hacked wordpress urgently uk, wordpress malware removal,
//               24/7 wordpress support, emergency wordpress support, hacked wordpress site repair
//   long tail : wordpress site redirecting to spam, this site may be hacked warning, japanese keyword hack,
//               host suspended site for malware, wordpress hacked what to do
// Competitors (UK, 2026) sell a fixed price (£49–£299), 24–48h turnaround, a 30-day reinfection guarantee and
// Google blacklist removal. This page matches those and adds what they rarely show: a real developer, a time
// zone that covers UK and US nights, and full hardening, not just a scan.

export const HACKED = {
  slug: 'hacked-wordpress-repair',
  title: 'Hacked WordPress Repair: 24/7 Malware Removal (UK, US, EU)',
  description:
    'Hacked WordPress site? 24/7 emergency malware removal, back-door cleanup, Google warning removal and hardening. Fixed price, 30-day guarantee. UK, US and EU.',

  // Prefilled email so a panicking owner sends everything needed in one go.
  emailSubject: 'URGENT: hacked WordPress site',
  emailBody:
    'Site address:\n\nWhat I am seeing (redirects, Google warning, host suspension, spam pages, critical error):\n\nWhen it started:\n\nHosting company:\n\nDo you have a recent backup? (yes/no/not sure):\n\nBest way to reach me (phone/WhatsApp/email) and time zone:\n',

  symptoms: [
    { sign: 'Visitors are redirected to spam, gambling or "you won" pages', fix: 'Redirect code removed from files and database' },
    { sign: 'Google shows "This site may be hacked" or Chrome shows a red warning', fix: 'Cleaned, then Google review requested' },
    { sign: 'Japanese or pharma spam pages appear in Google search', fix: 'Spam removed and dropped from Google' },
    { sign: 'Your host suspended the account for malware', fix: 'Clean report sent so the host lifts it' },
    { sign: 'Admin users you do not recognise', fix: 'Rogue users and back doors removed' },
    { sign: '"There has been a critical error" after strange file changes', fix: 'Damaged core and plugin files replaced' },
    { sign: 'Your emails suddenly go to spam', fix: 'Spam-sending scripts removed, domain checked' },
  ],

  // Exact error strings people paste into Google. Each is a long-tail search, and together they make the page a
  // 24/7 WordPress emergency page, not only a hack page.
  errors: [
    { error: 'There has been a critical error on this website', href: '/blog/there-has-been-a-critical-error-wordpress/' },
    { error: 'Error establishing a database connection', href: '/blog/error-establishing-a-database-connection-wordpress/' },
    { error: '500 Internal Server Error', href: '/blog/wordpress-500-internal-server-error/' },
    { error: '403 Forbidden' },
    { error: 'White screen of death (blank page)', href: '/blog/wordpress-white-screen-of-death/' },
    { error: 'Too many redirects / redirect loop' },
    { error: 'Briefly unavailable for scheduled maintenance', href: '/blog/wordpress-stuck-in-maintenance-mode/' },
    { error: 'Allowed memory size exhausted' },
    { error: 'Syntax error after editing functions.php' },
    { error: 'Automatic update failed' },
    { error: 'Locked out of wp-admin', href: '/blog/locked-out-of-wordpress-admin/' },
    { error: 'Site redirecting to spam', href: '/blog/wordpress-redirect-hack-fix/' },
    { error: 'This site may be hacked (Google)', href: '/blog/remove-this-site-may-be-hacked-warning/' },
    { error: 'WooCommerce checkout not working', href: '/blog/speed-up-woocommerce/' },
    { error: 'WordPress not sending emails', href: '/blog/wordpress-not-sending-emails/' },
    { error: 'Site suddenly very slow', href: '/blog/why-is-my-wordpress-site-slow/' },
  ],

  included: [
    { icon: '🧹', title: 'Full malware and back-door removal', text: 'Infected files, injected database content, fake plugins, hidden admin users and back doors. Cleaned by hand, not just a plugin scan, because scanners miss what attackers hide best.' },
    { icon: '🔒', title: 'The hole closed', text: 'I find how the attacker got in (usually an outdated plugin, a stolen password or nulled software) and close it, so the same hack does not come back next week.' },
    { icon: '🛡️', title: 'Google warning removal', text: '"This site may be hacked" and red browser warnings: the site is cleaned, checked in Search Console and a review is requested. Spam URLs are removed from Google results.' },
    { icon: '🏠', title: 'Host suspension lifted', text: 'A clear clean-up report for your hosting company, so they can reactivate the account quickly.' },
    { icon: '⚙️', title: 'Updates and hardening', text: 'WordPress, plugins and theme updated safely, passwords and keys rotated, file permissions fixed, PHP blocked in uploads, login protected and a firewall set up.' },
    { icon: '📄', title: 'Plain-English report', text: 'What happened, what I removed, what I changed, and what to do next. Useful for your records, your host and, if customer data was involved, your data protection duties.' },
  ],

  process: [
    { title: 'Send the details', time: '5 min', text: 'Email me the site address and what you are seeing. The button on this page fills in the questions for you. Any time, day or night.' },
    { title: 'Free diagnosis and fixed price', time: 'within hours', text: 'I check what is visible from outside, then send a fixed price and what it includes. Nothing starts until you approve it.' },
    { title: 'Safe access and backup', time: '15 min', text: 'You create a temporary admin user and SFTP or hosting access. I take a full backup first, so nothing is lost and there is evidence if needed.' },
    { title: 'Clean files and database', time: '2–6 hours', text: 'Malware, back doors, spam content and rogue users removed by hand. Core, plugin and theme files replaced with clean copies.' },
    { title: 'Close the hole and harden', time: '1–2 hours', text: 'Entry point found and fixed, everything updated, passwords and keys rotated, security hardening applied.' },
    { title: 'Google review and 30-day watch', time: '30 days', text: 'Search Console review requested, spam URLs removed, and the site monitored. If the same infection returns within 30 days, I clean it again free.' },
  ],

  responseTimes: [
    { level: 'Emergency', when: 'Site down, redirecting, blacklisted or suspended', time: 'Reply within a few hours, any day of the week' },
    { level: 'Urgent', when: 'Suspicious files, spam pages, unknown users', time: 'Same or next day' },
    { level: 'Check-up', when: 'You think something is wrong but the site works', time: 'Within 48 hours' },
  ],

  whyMe: [
    { value: '6+', text: 'years building and fixing WordPress, including enterprise WordPress VIP platforms' },
    { value: '100+', text: 'websites delivered for businesses in the US, UK and Europe' },
    { value: '24/7', text: 'emergency inbox; India time covers UK and US nights' },
    { value: '30-day', text: 'reinfection guarantee on every clean-up' },
  ],

  faq: [
    { q: 'How much does it cost to fix a hacked WordPress site?', a: 'In the UK, hacked WordPress repair typically costs between about £49 and £299 for a single site, depending on how deep the infection goes. I always send a fixed price after a free diagnosis, before any work starts, so you know the full cost up front.' },
    { q: 'How long does it take to fix a hacked WordPress site?', a: 'Most single sites are cleaned and hardened within 24 hours of getting access. Heavy reinfections, large WooCommerce stores or many sites on one hosting account can take longer. Google can take a few more days to review and remove its warning.' },
    { q: 'Do you really offer 24/7 support?', a: 'You can send an emergency request at any time, day or night, 7 days a week. I am based in India, so UK evenings and nights and US nights fall in my working day, which is when most hacks are noticed. Emergencies get a reply within a few hours.' },
    { q: 'Will I lose my content, orders or customers?', a: 'No. I take a full backup before touching anything, and I clean the infected parts instead of wiping the site. Posts, pages, products, orders and users stay as they are, apart from any accounts the attacker created.' },
    { q: 'Can you remove the "This site may be hacked" warning from Google?', a: 'Yes. Once the site is clean, I check it in Google Search Console, request a review and remove spam URLs from Google results. Reviews are usually processed within a few days.' },
    { q: 'My host suspended my site for malware. Can you help?', a: 'Yes. I clean the account, close the entry point and send your host a clear report of what was removed, which is what most hosts need before they reactivate the site.' },
    { q: 'How did my WordPress site get hacked?', a: 'Most often through an outdated plugin or theme with a known vulnerability. Weak or reused passwords, nulled premium plugins and other infected sites on the same hosting account are the next most common causes. I find the exact cause in your case and close it.' },
    { q: 'What if you cannot fix it?', a: 'No fix, no fee. If I cannot clean and restore your site, you do not pay for the clean-up.' },
    { q: 'Do you fix other WordPress errors 24/7, not just hacks?', a: 'Yes. The same 24/7 emergency inbox covers critical errors, "Error establishing a database connection", 500 and 403 errors, the white screen, redirect loops, lock-outs, broken WooCommerce checkouts and sites that suddenly slow down. Send the error message and the site address.' },
    { q: 'What if my site gets hacked again?', a: 'Every clean-up includes a 30-day guarantee: if the same infection returns within 30 days, I clean it again free. After that, an optional monthly care plan keeps WordPress updated and monitored.' },
    { q: 'Is it safe to give you access to my site?', a: 'Create a separate temporary admin user and SFTP or hosting login for me rather than sharing your own. When the work is done, delete them and change any passwords you shared. I also rotate the WordPress security keys during the clean-up.' },
    { q: 'Do you fix hacked WordPress sites in the UK, US and Europe?', a: 'Yes. I work remotely with site owners in the United Kingdom, United States, Ireland and across Europe, on any hosting company. Everything is done online, so location does not slow anything down.' },
  ],
};
