---
title: "How to Remove the \"Deceptive Site Ahead\" Warning From WordPress"
description: "Chrome shows a red 'Deceptive site ahead' warning on your WordPress site? Why it happens, how to clean the site and get Google to remove the warning."
date: 2026-12-01
category: Security
tags: [deceptive site ahead, google safe browsing, hacked wordpress, phishing, search console, malware removal]
faq:
  - q: "Why does Chrome say 'Deceptive site ahead' on my WordPress site?"
    a: "Google Safe Browsing has found content on your domain that it believes tricks visitors, usually a phishing page, a fake login or a scam redirect. On WordPress this is almost always the result of a hack: an attacker uploaded the page or injected code into your files or database."
  - q: "How do I remove the deceptive site ahead warning in WordPress?"
    a: "Clean the site completely, including the phishing pages, the back doors and the way the attacker got in. Then open Google Search Console, go to Security issues, tick that you have fixed the issues and request a review. Google removes the warning once the review finds the site clean."
  - q: "How long does Google take to remove the deceptive site warning?"
    a: "After a review request on a properly cleaned site, the warning is commonly lifted within a few days, sometimes faster. If the review is rejected, Google still found harmful content, and you need to clean again before the next request."
  - q: "Can the deceptive site ahead warning be a false positive?"
    a: "Sometimes. A login form that looks like a bank or Microsoft page, a compromised third-party script, or a link to a flagged download can trigger it on a site that was not hacked. Check the sample URLs in Search Console before deciding, and still request a review once you have removed or changed the flagged content."
  - q: "Does the warning only show in Chrome?"
    a: "No. Google Safe Browsing data is also used by Firefox and Safari, so most visitors see a warning whichever browser they use. Google Search can also show a warning next to your result. That is why it hurts traffic so quickly."
---

**Quick answer:** to remove the "Deceptive site ahead" warning from a WordPress site, you have to find and delete the harmful content Google flagged (usually phishing pages or scam redirects added by a hacker), close the hole the attacker used, and then **request a review in Google Search Console → Security issues**. Google lifts the red warning only after its review finds the site clean, commonly within a few days.

You cannot switch the warning off from WordPress. No plugin setting, cache purge or host ticket will remove it. Only a clean site and a successful review will.

## What the red warning means

"Deceptive site ahead" is a full-page red warning shown by Chrome before your site loads. It comes from **Google Safe Browsing**, the same blocklist that Firefox and Safari use. Visitors have to click "Details" and then a small link to continue, so almost nobody does.

It is related to, but not the same as, the grey **"This site may be hacked"** label in Google search results. That label warns searchers. The red page blocks them. I cover the search label separately in [how to remove "This site may be hacked" from Google](/blog/remove-this-site-may-be-hacked-warning/). The clean-up is similar, but the red warning is more urgent, because it stops nearly all traffic, including paid ads and email links.

You may also see related wording:

| Warning text | What Google thinks it found |
| --- | --- |
| Deceptive site ahead | Phishing or social engineering: fake logins, fake prizes, fake support |
| The site ahead contains malware | Pages that try to install harmful software |
| The site ahead contains harmful programs | Links to unwanted or harmful downloads |

This post focuses on "Deceptive site ahead", but the review process is the same for all three.

## What triggers "Deceptive site ahead" on WordPress

In my experience the cause is almost always one of these:

1. **Phishing pages uploaded by an attacker.** A folder of fake bank, Microsoft 365, PayPal or delivery-company login pages, often hidden deep in `wp-content/uploads` or a folder with a harmless name. Your real pages look fine. The attacker sends links to the hidden folder in spam emails.
2. **Scam redirects.** Injected code sends some visitors to fake prize, fake virus alert or "update your browser" pages. See [the WordPress redirect hack fix](/blog/wordpress-redirect-hack-fix/) for how these hide.
3. **Malware in theme or plugin files**, often from an outdated plugin with a known hole or a nulled premium plugin.
4. **A compromised third-party script.** An old ad, chat, analytics or widget script loaded from another domain that has itself been hacked or sold.
5. **A genuine false positive.** Less common, but it happens: a login or payment form styled very like a well-known brand, or a link to a download Google has flagged.

The first four are hacks or close to it. Treat them as an emergency.

## How to confirm what Google flagged

Do these checks before you change anything, and write down what you find. You will need it for the review request.

1. **Check Google's Safe Browsing site status.** Open the Google Transparency Report's Safe Browsing site status page and enter your domain. It tells you whether the domain is currently flagged and roughly why.
2. **Open Google Search Console.** Go to **Security & Manual Actions → Security issues**. It names the issue type (for example "Deceptive pages" or "Social engineering") and usually lists **sample URLs**. Those URLs are your best clue.
3. **Check who has access.** In Search Console, open **Settings → Users and permissions** and remove any owner you do not recognise. Attackers sometimes add themselves.
4. **Visit the sample URLs** from a private window, ideally on a phone using mobile data. Some malicious pages only show to certain visitors.
5. **Look for folders you did not create.** Over SFTP or SSH, list recently changed files:

```bash
find . -type f -mtime -14 -not -path "./wp-content/cache/*" | sort
```

Pay attention to `.php` and `.html` files inside `wp-content/uploads`, and to folders with names like a bank, a mail provider or a delivery company.

If the site is not verified in Search Console yet, verify it now. You cannot request a review without it.

## How to clean the site

A partial clean-up is the main reason review requests get rejected. The full process is in [WordPress site hacked? What to do first](/blog/wordpress-site-hacked-what-to-do/), but at a high level:

1. **Take a full backup** of files and database first, infected or not. It is your safety net and your evidence.
2. **Change every password**: hosting, SFTP, database, and all WordPress admins.
3. **Delete the phishing folders and pages** that Search Console listed, plus anything similar you found.
4. **Replace WordPress core files** with a fresh copy, and reinstall every plugin and theme from the official source. Remove nulled or unknown software.
5. **Inspect `wp-config.php`, `.htaccess` and the active theme** for injected code.
6. **Remove PHP files from `wp-content/uploads`** and block PHP from running there.
7. **Search the database** for `<script`, `eval(`, `base64_decode` and unfamiliar domains in posts, widgets and options.
8. **Delete unknown admin users** and rotate the security keys in `wp-config.php`.
9. **Review third-party scripts.** Remove any script you do not need, and any loaded from a domain you do not recognise.
10. **Update everything** and find the entry point, usually an outdated plugin, a stolen password or nulled software.

If the same pages come back after you delete them, there is a back door you missed, or another infected site on the same hosting account. Clean every site on the account together.

Make sure removed phishing URLs now return **404** or **410**, not a redirect to your home page.

## Remove the deceptive site ahead warning: request a review

When you are confident the site is clean:

1. Open **Search Console → Security & Manual Actions → Security issues**.
2. Expand each issue and check the sample URLs no longer exist or no longer show harmful content.
3. Tick **"I have fixed these issues"** and click **Request review**.
4. Write a short, factual explanation (see below) and submit.

You can only request a review from Search Console for a property you own. If you think it is a false positive and the flagged content was never harmful, still explain that clearly in the request.

## What to write in the review request

Google's reviewers want to know you understood the problem and fixed the cause, not just the symptom. Keep it plain and specific. For example:

```text
The site was hacked through an outdated plugin. An attacker uploaded phishing
pages imitating a bank login under /wp-content/uploads/2024/03/secure/.

What we did:
- Removed all phishing files and folders, including the sample URLs listed.
- Replaced WordPress core, all plugins and the theme with clean copies.
- Removed two unknown admin users and a back door in the theme's functions.php.
- Blocked PHP execution in the uploads folder.
- Updated all software and removed the vulnerable plugin.
- Changed all hosting, database and WordPress passwords and security keys.

The removed URLs now return 404.
```

Adjust it to what actually happened on your site. Do not claim things you did not do. If the first review fails, Google found something you missed, and repeated failed requests can make later reviews slower.

## How long it takes

Once you request a review on a properly cleaned site, the red warning is commonly lifted within **a few days**, and sometimes faster. You will get a message in Search Console with the result.

While you wait:

- Keep checking the Safe Browsing site status page.
- Watch your server for new files appearing. A reinfection during the review is the worst outcome.
- If you run ads, expect them to stay paused until the warning is gone.

## How to stop it happening again

- Keep WordPress, plugins and themes updated, and remove plugins you do not use.
- Never install nulled premium plugins or themes.
- Use strong, unique passwords and two-factor login for every admin.
- Block PHP in `wp-content/uploads` permanently.
- Keep daily off-site backups so a clean restore is possible.
- Only load third-party scripts you actually need, from providers you trust.

My [WordPress maintenance checklist](/blog/wordpress-maintenance-checklist/) covers the monthly routine.

## Quick checklist

- [ ] Checked Safe Browsing site status and Search Console Security issues
- [ ] Noted the sample URLs and removed unknown Search Console owners
- [ ] Took a full backup
- [ ] Removed phishing pages, malware, back doors and unknown admins
- [ ] Replaced core, plugins and theme with clean copies
- [ ] Found and closed the entry point, changed every password
- [ ] Removed URLs return 404 or 410
- [ ] Requested a review with a clear, honest explanation

## Need it fixed now?

A red "Deceptive site ahead" page blocks almost every visitor, so every hour it stays up costs you sales, leads and trust. If you would rather not dig through phishing folders and back doors yourself, I can do it for you. I clean the site by hand, close the entry point, request the Google review and watch the site for 30 days, with a fixed price, **no fix, no fee**, and a 30-day reinfection guarantee. Emergency requests are answered 24/7 for UK, US and European sites. [Get hacked WordPress repair now](/hacked-wordpress-repair/).
