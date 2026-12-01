---
title: "How to Stop Contact Form Spam in WordPress (Without Losing Real Leads)"
seoTitle: "Stop Contact Form Spam in WordPress (Keep Real Leads)"
description: "Stop WordPress contact form spam with layers: honeypot, Turnstile or reCAPTCHA, Akismet, field validation and rate limits. Works for Contact Form 7."
date: 2026-12-08
category: Security
tags: [stop contact form spam wordpress, contact form 7 spam, wordpress form spam, cloudflare turnstile, recaptcha, akismet, honeypot]
faq:
  - q: "How do I stop contact form spam in WordPress?"
    a: "Use several small layers instead of one big one. Turn on your form plugin's honeypot, add an invisible check such as Cloudflare Turnstile or reCAPTCHA, connect Akismet or a similar spam filter, validate fields properly (no links in the name field) and rate-limit the form at your firewall. Most spam stops after the first two layers."
  - q: "Why is Contact Form 7 getting so much spam?"
    a: "Contact Form 7 is on a huge number of sites, so spam bots know its form markup and submit to it automatically. Out of the box it has no honeypot or CAPTCHA switched on. Add a honeypot (through an add-on), one of its built-in integrations such as reCAPTCHA or Turnstile, and Akismet, and the volume usually drops sharply."
  - q: "Is Cloudflare Turnstile better than reCAPTCHA?"
    a: "For most small business sites it is a good fit. It is free, usually invisible to visitors and does not ask them to click on images. reCAPTCHA v3 also works in the background but relies on Google, which raises privacy questions in the EU and UK. Pick one, test it, and check the current terms of each service."
  - q: "Do I need cookie consent for reCAPTCHA?"
    a: "It depends on how you use it and where your visitors are. reCAPTCHA sends visitor data to Google, so many EU and UK sites mention it in their privacy policy and some load it only after consent. This is a legal question, so check with your privacy adviser before deciding."
  - q: "Can form spam stop my real emails from arriving?"
    a: "Yes. Every spam submission sends a notification email. That can use up your SMTP provider's sending limit and hurt your domain's sending reputation, so real enquiries and order emails start landing in spam or not arriving at all."
---

To **stop contact form spam in WordPress**, do not rely on one tool. Stack a few light layers: a honeypot field, an invisible check like Cloudflare Turnstile or reCAPTCHA, a spam filter such as Akismet, proper field validation, and rate limiting at your firewall. Each layer catches a different kind of spam, and together they block most of it without making real visitors solve puzzles.

I fix this for clients often enough that I now set it up by default on every new site. Here is the approach I use, why each layer is there, and the mistakes that cost real leads.

## What kind of form spam are you getting?

Look at a week of submissions before you change anything. The type of spam tells you which layer will help most.

- **Bots.** Automated scripts that find forms and submit them. Messages are often nonsense, full of links, or in a language you do not use. This is the bulk of WordPress form spam.
- **Human spam farms.** Real people paid to fill in forms. They pass CAPTCHAs easily. Messages are usually SEO, web design or "guest post" offers.
- **Fake leads.** Plausible names and emails that go nowhere, sometimes to poison a CRM or test whether the form works before a bigger attack.
- **Email bombing.** Someone's address is entered into hundreds of forms (often newsletter sign-ups) to flood their inbox and hide a real security alert. Your site is the tool, not the target, but it can still get your domain blocked.

Bots are the easiest to stop. Humans are the hardest, and for them you need filtering and validation, not CAPTCHAs.

## Layer 1: a honeypot field

A honeypot is a hidden field that people cannot see, so they leave it empty. Many bots fill in every field they find. If the hidden field has a value, the submission is dropped.

It costs visitors nothing, which is why I always start here.

- **WPForms, Gravity Forms, Fluent Forms and Formidable** have a honeypot or similar anti-spam option built in. Check the form's settings, because on some it must be switched on.
- **Contact Form 7** does not include one. Add-on plugins such as "Honeypot for Contact Form 7" add a honeypot form-tag. Check the current listing for updates and compatibility before installing.

A honeypot alone stops the lazy bots. Smarter ones skip hidden fields, so keep going.

## Layer 2: a time-based check

A real person takes at least a few seconds to read a form and type a message. A bot often submits within a second of the page loading.

Some form plugins and honeypot add-ons include a minimum time check. Look for a setting that rejects submissions sent too quickly after the page loads. Be careful with heavy page caching: if the timestamp is cached in the page, the check can misfire, so test the form after setting it up.

## Layer 3: an invisible challenge (Turnstile, reCAPTCHA or hCaptcha)

This is the layer that does the heavy lifting against bots.

**Cloudflare Turnstile** is free and usually invisible. Most visitors never see a challenge. It works whether or not your site uses Cloudflare for DNS. Its privacy approach is one reason I often recommend it for EU and UK clients, but read Cloudflare's current terms for yourself.

**Google reCAPTCHA v2** is the "I'm not a robot" checkbox, sometimes followed by image puzzles. It works, but it adds friction and annoys people on mobile.

**Google reCAPTCHA v3** runs in the background and gives each submission a score from 0.0 (likely a bot) to 1.0 (likely a human). Your form plugin decides what score to reject. If real enquiries go missing after you add it, the threshold may be too strict.

**hCaptcha** is a privacy-focused alternative to reCAPTCHA, with a free tier.

Most popular form plugins support at least one of these. Contact Form 7 has a reCAPTCHA v3 integration, and recent versions also list Turnstile under **Contact → Integration**. Check your version. Whichever you pick, use only one at a time.

**A note on privacy.** reCAPTCHA sends visitor data to Google. Many EU and UK sites mention it in their privacy policy, and some only load it after consent. If you already use a consent banner, see my guide to [Google Consent Mode v2 on WordPress](/blog/google-consent-mode-v2-wordpress/). Whether reCAPTCHA needs consent on your site is a legal question, so check with your privacy adviser.

## Layer 4: a spam filter (Akismet)

CAPTCHAs do nothing against human spam farms. A content filter does. **Akismet** checks the message, email, IP and other signals against a large spam database and flags what looks like spam.

Contact Form 7 supports Akismet: you add options to your form-tags so it knows which field is the name, email and message. Several other form plugins have an Akismet toggle too. Akismet's free plan is for personal, non-commercial sites. A business site usually needs a paid plan, so check the current pricing and terms.

Some form plugins offer their own filtering instead, such as blocking messages in certain languages or with too many links. These are worth turning on.

## Layer 5: validate the fields properly

A lot of spam is easy to spot if your form is strict about what each field should contain.

- **No links in the name field.** Real names never contain `http`.
- **Limit links in the message.** One link might be fine. Five is spam.
- **Use the right field types.** Email fields for email, phone fields for phone numbers.
- **Set maximum lengths** so nobody can paste a 10,000 word essay.

In Contact Form 7, a small snippet in a custom plugin or your child theme's `functions.php` rejects links in a field called `your-name`:

```php
add_filter( 'wpcf7_validate_text*', 'mysite_block_links_in_name', 20, 2 );

function mysite_block_links_in_name( $result, $tag ) {
	if ( 'your-name' !== $tag->name ) {
		return $result;
	}

	$value = isset( $_POST['your-name'] ) ? sanitize_text_field( wp_unslash( $_POST['your-name'] ) ) : '';

	if ( preg_match( '#https?://|www\.#i', $value ) ) {
		$result->invalidate( $tag, 'Please enter your name only.' );
	}

	return $result;
}
```

Change `your-name` to match your form. Test it on staging first.

## Layer 6: keyword and IP blocklists

WordPress has a list under **Settings → Discussion → Disallowed Comment Keys**. Any comment containing a word, email or IP on that list is moved to the trash. It is built for comments, but some form plugins also check it. Contact Form 7, for example, documents a check against it. Read your form plugin's docs to see whether it does.

Keep the list short and specific. A word like "SEO" blocks real enquiries from marketing agencies too. Blocking single IPs rarely helps for long, because bots rotate them.

## Layer 7: rate limiting and country rules at the firewall

If one source sends dozens of submissions a minute, stop it before WordPress even loads. A web application firewall (Cloudflare, your host's firewall, or a security plugin) can rate-limit requests to your form endpoint or to `admin-ajax.php`.

Blocking whole countries is tempting when spam comes from one place. Use it with care. You may block real customers, travellers and people on VPNs. I prefer a challenge for those countries rather than a hard block. My [WordPress security hardening checklist](/blog/wordpress-security-hardening-checklist/) covers firewall setup in more detail.

## Layer 8: double opt-in for newsletters

For newsletter forms, use double opt-in: the subscriber must click a link in a confirmation email before they are added. This stops fake sign-ups from filling your list, and it stops your site being used for email bombing. Most email marketing services offer it as a setting.

## The hidden cost: spam hurts your email delivery

Every spam submission usually sends a notification email. Hundreds a day can use up your SMTP provider's sending limit, and a high volume of junk going out can harm your domain's sending reputation. Then real enquiries and WooCommerce order emails start landing in spam or vanish.

If your form emails already go missing, fix delivery too. My guide to [WordPress not sending emails](/blog/wordpress-not-sending-emails/) covers SMTP, SPF, DKIM and DMARC. Also make sure your form plugin stores entries in the database, so a lost email does not mean a lost lead.

## Comment spam

If you do not use comments, turn them off. In **Settings → Discussion**, untick "Allow people to submit comments on new articles". That only affects new posts, so close comments on existing ones with bulk edit or a "disable comments" plugin. If you do use comments, Akismet and Turnstile work there too.

## WooCommerce: fake accounts and fake orders

Stores attract their own kind of spam.

- **Fake account registrations.** If customers do not need accounts, turn off account creation on the My Account page in **WooCommerce → Settings → Accounts & Privacy**. If they do, add a honeypot or Turnstile to the registration form.
- **Card testing.** Fraudsters use your checkout to test stolen cards with lots of small orders. You will see many failed payments in a short time. Rate-limit the checkout at the firewall, and look at your payment gateway's fraud settings. Stripe and WooPayments have card-testing protection, and some gateways can add a CAPTCHA to checkout. Check what your gateway currently offers. WooCommerce also has optional rate limiting for its Store API checkout, which a developer can switch on.

If checkout is breaking for real customers after you add protection, my guide to [WooCommerce checkout not working](/blog/woocommerce-checkout-not-working/) helps you find out why.

## Checklist to stop contact form spam in WordPress

- [ ] Look at a week of spam to see whether it is bots or people.
- [ ] Turn on the honeypot (add one to Contact Form 7).
- [ ] Add one invisible challenge: Turnstile, reCAPTCHA v3 or hCaptcha.
- [ ] Connect Akismet or your plugin's own spam filter.
- [ ] Block links in the name field and limit links in the message.
- [ ] Rate-limit the form at your firewall.
- [ ] Use double opt-in on newsletter forms.
- [ ] Store form entries in the database and check email delivery.
- [ ] Turn off comments if you do not use them.
- [ ] Submit your own form after every change to make sure real messages still arrive.

That last step matters most. The worst outcome is not spam. It is a form so locked down that real customers cannot reach you.

## Need help?

I set up anti-spam layers on WordPress and WooCommerce sites for clients in the US, UK and Europe, and test them so real enquiries still get through. If your inbox is full of junk, or form emails have stopped arriving, see [WordPress bug fixing and support](/hire/#wp-support), or [get in touch](/hire/) for a free written estimate.
