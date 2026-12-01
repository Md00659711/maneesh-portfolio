---
title: "WordPress Not Sending Emails? How to Fix Contact Forms and WooCommerce Emails"
seoTitle: "WordPress Not Sending Emails? Fix Forms and WooCommerce"
description: "Contact form messages not arriving, or WooCommerce emails in spam? Why WordPress email fails and the reliable fix with SMTP, SPF, DKIM and DMARC."
date: 2026-10-30
category: Troubleshooting
tags: [wordpress email, smtp, contact form, woocommerce emails, spf, dkim]
faq:
  - q: "Why does WordPress not send emails?"
    a: "By default WordPress hands email to the web server's PHP mail function. Many hosts limit or block it, and even when it works, the messages are not properly authenticated for your domain, so Gmail and Outlook often reject them or put them in spam."
  - q: "What is the best SMTP plugin for WordPress?"
    a: "WP Mail SMTP, FluentSMTP and Post SMTP are all solid. The plugin matters less than the service behind it. Connect it to a proper email provider, such as your Google Workspace or Microsoft 365 account or a transactional service like Brevo, Mailgun, Postmark or Amazon SES."
  - q: "Why do my contact form emails go to spam?"
    a: "Usually because the domain has no SPF, DKIM or DMARC records for the service sending the email, or because the form uses the visitor's email address as the From address. Send from your own domain and put the visitor's address in Reply-To instead."
  - q: "Do I need to change my DNS to fix WordPress email?"
    a: "For reliable delivery, yes. Your email service will give you SPF and DKIM records to add at your domain provider, and you should add a DMARC record too. It takes a few minutes and makes the biggest difference to deliverability."
---

A contact form that looks like it works but quietly sends nothing is one of the most expensive bugs a business site can have. Nobody complains, because the people who tried to contact you think you ignored them.

I see this all the time: "we haven't had an enquiry in weeks" turns out to be a form that stopped delivering months ago. Here is why it happens and how to fix it properly.

## Why WordPress email fails

When WordPress sends an email (a contact form message, a password reset, a WooCommerce order confirmation) it uses a function called `wp_mail()`. By default, that hands the message to your web server's PHP `mail()` function.

That causes three problems:

1. **Many hosts restrict or block PHP mail** to stop spam, so messages never leave the server.
2. **The email is not authenticated for your domain.** Gmail, Outlook and Yahoo check whether the server sending an email is allowed to send for that domain. A random web server usually is not.
3. **The From address is often wrong**, such as `wordpress@yourdomain.com` (an address that does not exist) or the visitor's own Gmail address.

Since 2024, Google and Yahoo have been much stricter about authentication. Emails that used to arrive now go to spam or are rejected outright.

## Step 1: Confirm the problem

Before changing things, find out where the email is getting lost:

- Submit your own contact form and check the inbox **and** the spam folder.
- Trigger a password reset for your own account.
- On a store, place a test order.
- Ask your host whether outgoing mail is limited on your plan.

If nothing arrives anywhere, the server is not sending. If it lands in spam, it is sending but not authenticated.

## Step 2: Send through SMTP instead of PHP mail

The reliable fix is to send WordPress email through a real email service using **SMTP** or the service's API. Install one SMTP plugin, such as:

- **WP Mail SMTP**
- **FluentSMTP**
- **Post SMTP**

Then connect it to a proper sender:

| Option | Good for |
| --- | --- |
| Google Workspace or Microsoft 365 | Small sites with low volume, using your business mailbox |
| Brevo, Mailgun, Postmark, SendGrid or Amazon SES | Stores and busier sites, better delivery tracking |

Transactional services are built for exactly this job: order emails, password resets and form notifications. Many have a free tier big enough for a small business.

Use the plugin's **send test email** feature to confirm it works.

## Step 3: Authenticate your domain (SPF, DKIM, DMARC)

This is the part most people skip, and it is the part that keeps emails out of spam. Your email service will give you DNS records to add at your domain provider:

- **SPF:** a TXT record listing which services may send email for your domain.
- **DKIM:** a cryptographic signature that proves the email really came from you.
- **DMARC:** tells receiving servers what to do with emails that fail SPF and DKIM, and sends you reports.

A simple starting DMARC record looks like this:

```text
Host:  _dmarc
Type:  TXT
Value: v=DMARC1; p=none; rua=mailto:dmarc-reports@yourdomain.com
```

`p=none` only monitors. Once you are sure all your legitimate email passes, you can tighten it to `quarantine` or `reject`.

Important: you can only have **one SPF record** per domain. If you already have one for your office email, add the new service to it instead of creating a second.

## Step 4: Fix the From address on your forms

A very common mistake is setting the form's **From** address to whatever the visitor typed in. If someone enters `jane@gmail.com`, your server is now pretending to be Gmail, and Gmail's DMARC policy tells inboxes to reject it.

Set it up like this instead:

- **From:** an address on your own domain, such as `website@yourdomain.com`.
- **Reply-To:** the visitor's email address.

You can still click Reply and answer the visitor directly. This one change fixes a lot of "form emails vanish" cases. Contact Form 7, Gravity Forms, WPForms and Fluent Forms all let you set both fields.

## Step 5: WooCommerce emails

If store emails are the problem:

- Check **WooCommerce → Settings → Emails** that each email type is enabled and has the right recipient.
- Make sure the "From" address there is on your own domain.
- WooCommerce sends some emails in the background using scheduled actions. If **Tools → Scheduled Actions** shows a lot of failed or past-due actions, background jobs are not running, often because WP-Cron is disabled with nothing replacing it.

## Step 6: Keep a log

Install an email log (most SMTP plugins include one). Then, when a client says "I never got the confirmation", you can see whether it was sent, when, and whether the service delivered it.

Also add a monthly "submit the contact form" check to your routine. It is in my [WordPress maintenance checklist](/blog/wordpress-maintenance-checklist/) for exactly this reason.

## Quick checklist

- [ ] SMTP plugin installed and connected to a real email service.
- [ ] Test email arrives in the inbox, not spam.
- [ ] SPF, DKIM and DMARC records added for the sending service.
- [ ] Forms send **from** your domain with the visitor in **Reply-To**.
- [ ] WooCommerce email settings checked and a test order placed.
- [ ] Email logging turned on.

## Want it sorted for good?

Email problems are frustrating because they involve WordPress, your host and your domain's DNS all at once. If you would rather hand it over, book a free call. Setting up reliable WordPress email is usually a short job, and you stop losing enquiries the same day.
