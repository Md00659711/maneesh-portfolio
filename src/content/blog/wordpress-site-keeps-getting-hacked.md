---
title: "Why Does My WordPress Site Keep Getting Hacked?"
description: "WordPress site hacked again after a clean-up? The five real reasons it keeps happening, from hidden back doors to shared hosting, and how to stop it for good."
date: 2026-12-20
category: Security
tags: [hacked wordpress, reinfection, malware removal, wordpress security, back doors]
faq:
  - q: "Why does my WordPress site keep getting hacked after I clean it?"
    a: "Usually because a back door was missed, the original hole is still open, or the attacker still has a working password. Removing the visible malware without fixing all three means the attacker simply walks back in."
  - q: "Can a security plugin stop my site being hacked again?"
    a: "A security plugin helps with scanning, login protection and alerts, but it cannot fix an outdated or nulled plugin, a reused password or an infected site sitting next to yours on the same hosting account. It is one layer, not the whole fix."
  - q: "Can another website on my hosting account reinfect my site?"
    a: "Yes. On most shared hosting plans, sites under the same account run as the same user and can read and write each other's files. One forgotten, infected site can reinfect every other site on that account."
  - q: "Are nulled WordPress themes and plugins dangerous?"
    a: "Yes. Nulled copies are paid themes and plugins with the licence check removed, and they often come with hidden malware or back doors already inside. They also never receive security updates, so delete them and install the genuine version."
  - q: "Should I just restore a backup if my site keeps getting hacked?"
    a: "A backup from before the first infection removes the malware, but it does not close the hole or change stolen passwords. Without those steps the site is often hacked again in the same way."
---

**Quick answer:** if your WordPress site keeps getting hacked, the last clean-up removed the symptoms but not the cause. Most repeat hacks come from a hidden back door, the original hole still being open, a stolen or reused password, or another infected site on the same hosting account. To break the cycle you have to deal with all of them at once.

## Why does my WordPress site keep getting hacked?

Attackers rarely break in, change one thing and leave. They usually plant several ways back in, so they keep access even after you remove the spam or redirect you can see. If your site gets hacked again days or weeks after a clean-up, one of these is almost always the reason:

| Cause | Why it brings the hack back |
| --- | --- |
| Back doors left behind | The attacker still has a secret way in |
| Original hole still open | The same weakness is used again |
| Stolen or reused passwords | The attacker simply logs in |
| Other infected sites on the account | Malware spreads back from a neighbour |
| PHP files in uploads | Hidden scripts keep running |

Let us go through each one.

## 1. Back doors left after the clean-up

A back door is a small piece of code that lets the attacker run commands or upload files whenever they like. It is often only a few lines, obfuscated so it does not look like anything, and hidden somewhere you would not think to check:

- a fake plugin with a harmless-sounding name, sometimes hidden from the plugin list,
- extra code at the top or bottom of `wp-config.php`, `index.php` or the theme's `functions.php`,
- files in `wp-content/mu-plugins`, which load automatically and do not appear on the normal plugins page,
- a second admin user with an ordinary-looking name,
- code or settings stored in the database rather than in files.

Many automatic scanners catch the obvious malware but miss a well-hidden back door. That is why a site can look clean on the day and be infected again a week later.

## 2. The original hole is still open

Every hack starts with a way in. If you do not find it and close it, the attacker, or an automated bot, will use it again. The most common entry points are:

- **Outdated plugins and themes** with known security flaws. Once a flaw is published, bots scan the internet for sites still running the old version.
- **Nulled plugins and themes**, meaning paid software downloaded free from unofficial sites. These often ship with malware already inside and never get security updates.
- **Abandoned plugins** that the developer no longer maintains, so flaws are never fixed.
- **An outdated WordPress core or PHP version.** See [how to upgrade WordPress to PHP 8](/blog/upgrade-wordpress-php-8/).

Go through every plugin and theme, including deactivated ones. Deactivated code is still on the server and can still be attacked. If you do not use it, delete it.

## 3. Stolen or reused passwords

If the attacker got hold of a password, cleaning the files does nothing. They log back in and start again. Passwords leak through:

- a password reused on another site that was breached,
- a weak or guessable admin password,
- malware on a computer that saved the FTP or hosting login,
- old accounts for past staff, agencies or developers that were never removed.

After a hack, change **every** password at the same time: hosting control panel, SFTP or FTP, the database user, and every WordPress admin. Then replace the security keys and salts in `wp-config.php`, which logs out everyone who is currently signed in. Turn on two-factor login for all admin accounts.

## 4. Other infected sites on the same hosting account

This one catches a lot of people out. On many shared hosting plans, all the sites in one account run as the same user. That means a script on one site can read and change the files of every other site in that account.

So you clean your main site, but an old test site, a forgotten staging copy or a second business site in another folder is still infected. Within days it writes the malware back into your clean site.

Check every folder in your hosting account. Clean or delete every site in it, not just the one that showed the problem. If you keep old copies you no longer need, remove them.

## 5. PHP files in the uploads folder

The `wp-content/uploads` folder is meant for images, PDFs and other media. It should not contain PHP files. Attackers like to hide scripts there because few people look, and on many servers PHP can run from any folder by default.

Search `uploads` for any `.php` files and remove them after checking what they are. Then block PHP from running in that folder, either with a rule from your security plugin or your host, or with a server rule. On Apache servers this is often done with a small `.htaccess` file inside `uploads`.

## How to break the cycle properly

Doing these steps out of order, or only some of them, is what keeps the cycle going. Work through them in one go:

1. **Back up the infected site** first, files and database. It is your safety net and shows what happened.
2. **Change every password** for hosting, SFTP, database and WordPress, and remove any accounts you do not recognise or no longer need.
3. **Replace WordPress core files** with a fresh copy, keeping `wp-content` and `wp-config.php`.
4. **Reinstall every plugin and theme** from the official source. Delete nulled, abandoned and unused ones.
5. **Check `wp-config.php`, `.htaccess`, `mu-plugins` and the active theme** line by line.
6. **Remove PHP files from `uploads`** and block PHP from running there.
7. **Search the database** for injected scripts, unknown admin users and changed site URLs.
8. **Clean or remove every other site** on the same hosting account.
9. **Replace the security keys and salts** and turn on two-factor login.
10. **Update everything** and keep it updated.

The first-hour steps are in [WordPress site hacked? What to do first](/blog/wordpress-site-hacked-what-to-do/). Once the site is clean, work through the [WordPress security hardening checklist](/blog/wordpress-security-hardening-checklist/) so the next attack bounces off. You can run a quick outside check with the free [WordPress hacked checker](/wordpress-hacked-checker/), but remember a clean result from outside does not prove there is no back door on the server.

## Keeping it clean afterwards

Most repeat hacks are prevented by boring, regular work: updates every week or two, removing plugins you do not use, off-site backups, and a check of admin users now and then. My [WordPress maintenance checklist](/blog/wordpress-maintenance-checklist/) sets out the routine.

## Tired of cleaning the same hack?

If your site has been hacked more than once, it is time for a full clean-up that finds the back doors and closes the way in. I work by hand through files, database and every site on the account, with requests answered 24/7 for UK, US and European sites. You get a fixed price agreed before work starts, and **no fix, no fee**. [Get hacked WordPress repair](/hacked-wordpress-repair/).
