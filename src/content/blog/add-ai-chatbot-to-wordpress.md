---
title: "How to Add an AI Chatbot to WordPress (Without Leaking Your API Key)"
seoTitle: "Add an AI Chatbot to WordPress Without Leaking Your Key"
description: "Adding an AI chatbot to WordPress: how they work, plugin vs custom build, running costs, and how to keep answers accurate and your API key safe."
date: 2026-11-17
category: AI
tags: [ai chatbot, wordpress ai, llm, woocommerce, customer support]
faq:
  - q: "Can I add an AI chatbot to WordPress?"
    a: "Yes. You can install a chatbot plugin and connect it to an AI provider with an API key, or have a small custom plugin built. Either way the chatbot sends the visitor's question, plus relevant content from your site, to an AI model and shows the answer."
  - q: "How much does an AI chatbot cost to run?"
    a: "You pay the AI provider per question, based on how much text is sent and returned. For a small business site with short answers this is usually a few cents per conversation or less. Setting a monthly spend limit with the provider keeps the cost predictable."
  - q: "Will the chatbot make things up?"
    a: "It can, if it is not given your content or clear rules. A well-built chatbot is told to answer only from your own pages, products and FAQs, and to say it does not know and hand over to a human when the answer is not there."
  - q: "Is it safe to put my AI API key in WordPress?"
    a: "Only on the server. The key should live in wp-config.php or the server environment and be used by PHP. It must never appear in JavaScript, page source or a public REST response, or anyone can copy it and spend your money."
---

An AI chatbot can answer the same ten questions your inbox gets every week, at 3am, in seconds. Done badly, it invents prices, annoys visitors and runs up a bill.

The difference is almost never the AI model. It is how the chatbot is set up. Here is what matters.

## How an AI chatbot on WordPress actually works

Every AI chatbot, plugin or custom, does the same four things:

1. The visitor types a question in a chat box on your site.
2. Your **server** receives it and gathers relevant content: pages, products, FAQs, opening hours.
3. The server sends the question and that content to an AI model (a large language model, or LLM) through the provider's API.
4. The answer comes back and is shown in the chat box.

Step 2 is what makes the bot useful. A model on its own knows nothing about your business. A model that has been handed your returns policy can quote it correctly.

## Plugin or custom build?

| | Chatbot plugin | Custom plugin |
| --- | --- | --- |
| Setup time | Minutes to hours | Days |
| Cost to start | Low, often a subscription | Higher, one-off |
| Control over answers | Limited to the plugin's settings | Full |
| Fits unusual content (bookings, stock, custom fields) | Sometimes | Yes |
| Extra weight on the page | Depends on the plugin | Only what you need |

**Start with a plugin** if your content is ordinary pages and FAQs and you want to test whether visitors use a chatbot at all.

**Go custom** if the bot needs live data such as stock, order status or bookings, if you care about page speed, or if you want full control over what it may and may not say.

## Rule 1: The API key stays on the server

Your API key is a password that spends your money. The browser must never see it.

The safe pattern is: chat box → your own WordPress REST endpoint → AI provider. The key sits in `wp-config.php`, not in the database options a plugin might expose and never in JavaScript.

```php
// wp-config.php
define( 'MY_AI_API_KEY', 'your-key-here' );
```

```php
// In your plugin: the browser talks to this route, never to the AI provider directly.
add_action( 'rest_api_init', function () {
    register_rest_route( 'my-site/v1', '/chat', [
        'methods'             => 'POST',
        'permission_callback' => '__return_true',
        'callback'            => 'my_site_chat',
        'args'                => [
            'question' => [
                'required'          => true,
                'sanitize_callback' => 'sanitize_text_field',
                'validate_callback' => fn( $q ) => is_string( $q ) && strlen( $q ) <= 300,
            ],
        ],
    ] );
} );
```

If you can find your key by viewing the page source or the network tab of your browser, so can everyone else.

## Rule 2: Limit usage, or someone else will spend your budget

A public chat box is a public way to spend your money. Put limits in place before launch:

- **Limit question length.** 300 characters is plenty for a real question.
- **Rate-limit per visitor**, for example 15 questions an hour, using a transient keyed on the visitor's IP address.
- **Cap the answer length** in the request to the AI provider.
- **Set a monthly spend limit** in the provider's dashboard. This is the real safety net.

```php
function my_site_chat_allowed(): bool {
    $key  = 'chat_' . md5( $_SERVER['REMOTE_ADDR'] ?? '' );
    $used = (int) get_transient( $key );
    if ( $used >= 15 ) {
        return false;
    }
    set_transient( $key, $used + 1, HOUR_IN_SECONDS );
    return true;
}
```

## Rule 3: Make it answer from your content, and admit when it can't

The instructions you give the model matter more than which model you choose. Good instructions say:

- Answer **only** from the content provided.
- If the answer is not there, say so and offer the contact form or phone number.
- Never invent prices, delivery times, stock or policies.
- Stay on topic: your business, nothing else.

Then test it like a difficult customer. Ask about things you do not sell. Ask for a discount. Ask it to ignore its instructions. Fix the instructions until the answers are boring and correct.

## Rule 4: Tell visitors and respect their privacy

- Say clearly that it is an AI assistant, not a person.
- Do not ask for card numbers, passwords or medical details in the chat.
- Mention the chatbot and the AI provider in your privacy policy, since questions are sent to a third party.
- Always offer a way to reach a human.

## Rule 5: Keep the site fast

Some chatbot plugins load a large script on every page, which hurts your [Core Web Vitals](/blog/core-web-vitals-wordpress/). Load the chat script only when the visitor opens the chat box, and check your speed before and after with the [free WordPress speed test](/free-wordpress-speed-test/).

## Launch checklist

- [ ] API key in `wp-config.php` or the server environment, not visible in the browser.
- [ ] Question length, rate limit and answer length capped.
- [ ] Monthly spend limit set with the AI provider.
- [ ] Bot answers from your content and says "I don't know" when it should.
- [ ] Clear handover to a human.
- [ ] Privacy policy updated.
- [ ] Page speed checked before and after.

## Want one built properly?

I build AI chat assistants for WordPress and WooCommerce that answer from your own content, with the cost and privacy limits above built in. See [AI chatbot for WordPress](/hire/#wordpress-ai-chatbot) on my services page, or book a free call and tell me what you want it to answer.
