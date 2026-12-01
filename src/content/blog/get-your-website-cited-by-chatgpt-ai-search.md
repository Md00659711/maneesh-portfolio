---
title: "How to Get Your Website Cited by ChatGPT, Gemini and AI Search (GEO Basics)"
seoTitle: "How to Get Cited by ChatGPT and AI Search (GEO Basics)"
description: "More people ask AI instead of searching. What generative engine optimisation (GEO) is, what helps AI tools cite your site, and what is just hype."
date: 2026-11-17
updated: 2026-11-30
category: AI
tags: [geo, ai search, chatgpt, seo, structured data, llms.txt]
faq:
  - q: "What is GEO (generative engine optimisation)?"
    a: "GEO is the work of making your website easy for AI tools such as ChatGPT, Gemini, Perplexity and Google AI Overviews to read, understand and cite when they answer a question. It builds on normal SEO rather than replacing it."
  - q: "Can anyone guarantee my site will appear in ChatGPT answers?"
    a: "No. AI companies do not publish a ranking formula, and answers change from one question to the next. Anyone who guarantees citations is guessing. What you can do is remove the things that stop AI tools from reading and trusting your site."
  - q: "Does llms.txt help with AI search?"
    a: "It may, but it is not proven. llms.txt is a proposed standard: a plain-text summary of your site for AI tools. It is cheap to add and harmless, but the major AI companies have not confirmed that they use it, so treat it as an extra, not the main work."
  - q: "Is GEO different from SEO?"
    a: "Mostly it is the same foundation: a fast, crawlable site with clear, trustworthy content. GEO adds more focus on direct answers, structured data, and being mentioned on other sites that AI tools read."
---

**Quick answer:** to get your website cited by ChatGPT, Gemini, Perplexity and Google AI Overviews, let their crawlers in (robots.txt), make sure your content is in the HTML, answer questions directly at the top of each page, add structured data (FAQ, Organization or Person, Service), show who is behind the site, and get mentioned on other trusted sites. Nobody can guarantee a citation, but these steps remove what stops AI tools from using you.

A growing number of your customers no longer type a search and scan ten blue links. They ask ChatGPT, Gemini or Perplexity, or they read the AI summary at the top of Google, and they act on what it says.

Getting named in those answers is called **generative engine optimisation (GEO)**. Some call it AEO, answer engine optimisation. There is a lot of hype around it, so here is the practical version.

## First, the honest part

Nobody outside the AI companies knows exactly how sources are chosen, and nobody can guarantee a citation. What we do know is how these tools get their information:

1. **They crawl the web** with their own bots, or use an existing search index.
2. **They read the text of your pages**, often without running JavaScript.
3. **They prefer sources that answer the question clearly** and appear trustworthy.

So the job is simple to describe: let them in, make the content easy to read, and make it worth citing.

## Step 1: Let AI crawlers in

Check your `robots.txt` (at `yoursite.com/robots.txt`). Some security plugins, hosts and CDNs block AI bots by default.

The main ones to know:

| Bot | Used by |
| --- | --- |
| `OAI-SearchBot`, `ChatGPT-User` | ChatGPT search and browsing |
| `GPTBot` | OpenAI model training |
| `PerplexityBot` | Perplexity |
| `ClaudeBot` | Anthropic (Claude) |
| `Googlebot` | Google Search, including AI Overviews |
| `Google-Extended` | Controls use of your content for Gemini training |

If you want to be cited, do not block the search bots. Whether you allow the *training* bots is a separate business decision.

## Step 2: Make sure the content is in the HTML

Many AI crawlers do not run JavaScript. If your content only appears after a script loads, they may see an empty page.

Test it: open your page, choose **View Page Source** and search for a sentence from the page. If it is not there, AI tools probably cannot read it. WordPress sites usually pass this. Sites built as JavaScript-only apps often fail.

A slow site is also crawled less. See [why WordPress sites are slow](/blog/why-is-my-wordpress-site-slow/).

## Step 3: Answer the question first

AI tools lift short, clear passages. Write so that a passage makes sense on its own:

- Use the real question as a heading: "How much does a boiler service cost?"
- Answer it in the first one or two sentences, with a number or a clear yes or no.
- Then add the detail.
- Use tables for comparisons and numbered lists for steps.

Compare:

> "Pricing depends on a wide range of factors that we would love to discuss."

> "A standard boiler service costs £80 to £120 and takes about an hour. Older or oil-fired boilers cost more."

The second one gets quoted.

## Step 4: Add structured data

Structured data (schema markup) is a small block of code that tells machines what a page is: a business, a product, an article, a set of questions and answers.

The most useful types for a business site:

- **Organization** or **LocalBusiness**: name, address, opening hours.
- **Product** with price and availability, for shops.
- **Article** with author and date, for blog posts.
- **FAQPage**: your questions and answers.
- **Person**: who is behind the site, with links to their profiles.

On WordPress, an SEO plugin such as Yoast or Rank Math adds much of this. Check the result with Google's Rich Results Test.

## Step 5: Show who you are

AI tools, like Google, lean towards sources that look real and accountable:

- A proper About page with real names and experience.
- Author and date on articles, and keep important pages updated.
- Contact details, and an address if you have one.
- Specific numbers and first-hand experience rather than general statements.

## Step 6: Be mentioned elsewhere

AI answers are built from many sources. If your business is named consistently on review sites, directories, industry sites and forums, the tools have more reason to trust and mention you. Keep your name, address and description the same everywhere.

## Step 7: Add llms.txt (optional)

`llms.txt` is a proposed standard: a plain-text file at the root of your site that summarises who you are and lists your key pages for AI tools. This site has one at [/llms.txt](/llms.txt).

Be clear about what it is: the major AI companies have not confirmed they use it. It takes little effort and does no harm, so I add it, but it comes after everything above.

## Does this work for Gemini and Perplexity too?

Yes. **Gemini** and Google AI Overviews draw on Google's own index, so normal Google SEO and structured data matter most. **Perplexity** and **ChatGPT search** run their own crawlers (PerplexityBot, OAI-SearchBot) and also use search partners such as Bing, so allow those bots and make sure your site is in Bing Webmaster Tools. The same clear, answer-first content works for all of them.

## How to measure it

- In your analytics, look for referral visits from `chatgpt.com`, `perplexity.ai`, `gemini.google.com` and `copilot.microsoft.com`.
- Ask the AI tools the questions your customers ask, and note whether you appear. Repeat monthly, since answers vary.
- Watch your server logs or CDN dashboard for visits from the bots in Step 1.

## Quick checklist

- [ ] AI search bots are not blocked in `robots.txt`, the CDN or a security plugin.
- [ ] Main content is visible in View Page Source.
- [ ] Key pages answer real questions in the first sentences.
- [ ] Structured data added and tested.
- [ ] About page, authors and dates are real and current.
- [ ] Business details match across other sites.
- [ ] `llms.txt` added as an extra.

## Want your site checked?

I set this up for WordPress and Astro sites, and this site uses the same approach. See [AI search optimisation (GEO)](/hire/#ai-search-geo) on my services page, or book a free call and I will tell you what is blocking AI tools from reading your site.
