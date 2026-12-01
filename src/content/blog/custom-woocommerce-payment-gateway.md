---
title: "Custom WooCommerce Payment Gateway: How to Build One That Works"
description: "When you need a custom WooCommerce payment gateway, how one works (process_payment, webhooks, refunds), and how to support block checkout, HPOS and PCI rules."
date: 2026-12-05
category: WooCommerce
tags: [custom woocommerce payment gateway, woocommerce payment gateway integration, woocommerce development, checkout blocks, webhooks, payments]
faq:
  - q: "How do I create a custom payment gateway in WooCommerce?"
    a: "Write a small plugin with a class that extends WC_Payment_Gateway, add it to the list of gateways with the woocommerce_payment_gateways filter, define its settings in init_form_fields() and handle the payment in process_payment(). Add a webhook handler to confirm payments, refund support if the provider allows it, and a Checkout Blocks integration so it shows on the block checkout."
  - q: "Why is my custom payment gateway not showing on the WooCommerce checkout?"
    a: "The most common reason today is the block-based checkout. A gateway written only for the classic checkout does not appear there until it has a block integration that extends AbstractPaymentMethodType and is registered with woocommerce_blocks_payment_method_type_registration. Also check the gateway is enabled, is_available() returns true and the store currency is allowed."
  - q: "Is a custom payment gateway PCI compliant?"
    a: "It can be, if card data never touches your server. Use the provider's hosted payment page, or their hosted fields or JavaScript SDK that turns the card into a token in the browser. A gateway that posts raw card numbers to your own server puts the whole site in a much larger PCI scope."
  - q: "How does a WooCommerce payment gateway mark an order as paid?"
    a: "After the provider confirms the payment, usually through a webhook, the gateway calls $order->payment_complete( $transaction_id ). That sets the order to processing or completed, saves the transaction ID, reduces stock and triggers the normal WooCommerce emails."
  - q: "How long does custom WooCommerce payment gateway development take?"
    a: "It depends mostly on the provider's API and documentation. A simple redirect gateway with webhooks and refunds is a small plugin. On-site card fields, subscriptions, multiple currencies or a poorly documented API add a lot of build and testing time, so get a written estimate after someone has read the provider's docs."
---

A **custom WooCommerce payment gateway** is a small plugin that connects your checkout to a payment provider WooCommerce does not support well out of the box. It extends the `WC_Payment_Gateway` class, takes the order in `process_payment()`, sends the customer to pay (or charges a token), and listens for a webhook that confirms the payment before the order is marked paid. Done properly, it also handles refunds, the block-based checkout and HPOS.

I have built and fixed WooCommerce payment integrations for stores and agencies for years. This guide covers when you actually need a custom one, how it works, and the parts people most often get wrong.

## Do you need a custom gateway at all?

Check what already exists first. A maintained plugin is almost always cheaper and safer than new code.

1. **Look at the official extensions.** WooPayments, Stripe, PayPal Payments and Square cover many countries and methods, including wallets and some buy-now-pay-later options.
2. **Ask your provider.** Many banks and regional payment companies have their own WooCommerce plugin, even if it is not listed on WordPress.org.
3. **Check the plugin's health.** Last update, support replies, HPOS support and whether it works on the block checkout.

A custom build makes sense when:

- Your bank or local payment provider has an API but **no plugin, or an abandoned one**.
- The existing plugin does not support the **block checkout** or **HPOS** and the vendor is not fixing it.
- You need something specific: split payments, a crypto processor, invoices for B2B customers, or a buy-now-pay-later provider in a niche market.
- You run several stores and want one gateway plugin you control.

## How a custom WooCommerce payment gateway works

Every gateway, official or custom, follows the same pattern.

1. **A class that extends `WC_Payment_Gateway`.** It sets an `id`, a title, a description and which features it `supports`.
2. **Registration.** The class name is added to the list of gateways with the `woocommerce_payment_gateways` filter.
3. **Settings.** `init_form_fields()` defines the fields in **WooCommerce → Settings → Payments**: enable, title, API keys, sandbox mode.
4. **`process_payment( $order_id )`.** Runs when the customer clicks Place order. It returns an array with `result` set to `success` and a `redirect` URL.
5. **Confirmation.** The provider tells your site the payment succeeded, usually through a webhook, and the gateway calls `$order->payment_complete()`.

Here is a minimal skeleton for a redirect gateway. It is a starting point, not a finished plugin.

```php
<?php
/**
 * Plugin Name: Acme Pay for WooCommerce
 */

add_action( 'plugins_loaded', function () {
	if ( ! class_exists( 'WC_Payment_Gateway' ) ) {
		return;
	}

	class WC_Gateway_Acme_Pay extends WC_Payment_Gateway {

		public function __construct() {
			$this->id                 = 'acme_pay';
			$this->method_title       = 'Acme Pay';
			$this->method_description = 'Pay on the Acme Pay hosted page.';
			$this->has_fields         = false;
			$this->supports           = array( 'products', 'refunds' );

			$this->init_form_fields();
			$this->init_settings();

			$this->title       = $this->get_option( 'title' );
			$this->description = $this->get_option( 'description' );

			add_action( 'woocommerce_update_options_payment_gateways_' . $this->id, array( $this, 'process_admin_options' ) );
			add_action( 'woocommerce_api_' . $this->id, array( $this, 'handle_webhook' ) );
		}

		public function init_form_fields() {
			$this->form_fields = array(
				'enabled'     => array( 'title' => 'Enable', 'type' => 'checkbox', 'default' => 'no' ),
				'title'       => array( 'title' => 'Title', 'type' => 'text', 'default' => 'Acme Pay' ),
				'description' => array( 'title' => 'Description', 'type' => 'textarea', 'default' => '' ),
				'api_key'     => array( 'title' => 'API key', 'type' => 'password' ),
				'secret'      => array( 'title' => 'Webhook secret', 'type' => 'password' ),
			);
		}

		public function process_payment( $order_id ) {
			$order = wc_get_order( $order_id );

			// Create a payment session with the provider's API here (wp_remote_post),
			// passing the order total, currency, $this->get_return_url( $order )
			// and the webhook URL: WC()->api_request_url( $this->id ).
			$payment_url = ''; // Returned by the provider.

			return array(
				'result'   => 'success',
				'redirect' => $payment_url,
			);
		}

		public function handle_webhook() {
			// Verify, then mark paid. See the webhook section.
		}

		public function process_refund( $order_id, $amount = null, $reason = '' ) {
			// Call the provider's refund API. Return true or a WP_Error.
			return new WP_Error( 'acme_refund', 'Not implemented yet.' );
		}
	}

	add_filter( 'woocommerce_payment_gateways', function ( $gateways ) {
		$gateways[] = 'WC_Gateway_Acme_Pay';
		return $gateways;
	} );
} );
```

## Redirect or on-site payment (and PCI scope)

There are two main ways to take the payment.

**Redirect (hosted payment page).** `process_payment()` creates a payment session and sends the customer to the provider's page. They pay there and come back to your thank-you page. Card details never reach your server. This is the simplest and safest option, and the one I recommend for most custom gateways.

**On-site (direct).** The customer stays on your checkout. Set `has_fields` to `true` and output the fields in `payment_fields()`. The safe way to do this is with the provider's **hosted fields or JavaScript SDK**. The card number goes straight from the browser to the provider, which returns a token. Your server only sees the token and charges it.

What you should not do is post raw card numbers to your own server. That puts your whole WordPress site, plugins and hosting into a much bigger PCI DSS scope. Speak to your provider about which integration method keeps your compliance work smallest.

## Webhooks: confirming the payment properly

Never mark an order paid just because the customer landed on the thank-you page. They can close the tab, lose signal, or fake the return URL. The provider's server-to-server notification (webhook, callback or IPN) is the source of truth.

WooCommerce gives you an endpoint for this. When you hook `woocommerce_api_{id}`, requests to `https://yourstore.com/?wc-api=acme_pay` (the URL `WC()->api_request_url( 'acme_pay' )` builds) run your handler.

```php
public function handle_webhook() {
	$body      = file_get_contents( 'php://input' );
	$signature = isset( $_SERVER['HTTP_X_ACME_SIGNATURE'] ) ? $_SERVER['HTTP_X_ACME_SIGNATURE'] : '';
	$expected  = hash_hmac( 'sha256', $body, $this->get_option( 'secret' ) );

	if ( ! hash_equals( $expected, $signature ) ) {
		status_header( 401 );
		exit;
	}

	$data  = json_decode( $body, true );
	$order = wc_get_order( absint( $data['order_id'] ?? 0 ) );

	if ( $order && 'paid' === ( $data['status'] ?? '' ) && ! $order->is_paid() ) {
		$order->payment_complete( sanitize_text_field( $data['transaction_id'] ) );
	}

	status_header( 200 );
	exit;
}
```

The header name and payload format are made up here. Use whatever your provider documents. The important parts are the same for every provider:

1. **Verify the signature** with the shared secret, using `hash_equals()`. Some providers ask you to call their API to confirm the payment instead. Do one or the other, never neither.
2. **Check the amount and currency** match the order before you accept it.
3. **Be idempotent.** Providers retry webhooks. The `is_paid()` check stops a second notification from running everything again.
4. **Handle failures too.** A failed or expired payment should set the order to `failed` or `cancelled` with an order note, so stock and reports stay correct.
5. **Return a 200 quickly.** Do heavy work afterwards, or the provider may time out and retry.

`payment_complete()` saves the transaction ID, moves the order to processing (or completed for virtual downloadable products), reduces stock and sends the usual emails.

## Refunds

Add `'refunds'` to `$this->supports` and implement `process_refund( $order_id, $amount, $reason )`. WooCommerce then shows a "Refund via Acme Pay" button on the order screen. Call the provider's refund API, add an order note with the refund ID and return `true`. On failure, return a `WP_Error` with a clear message so the shop manager knows what happened.

Partial refunds matter. Pass `$amount` through rather than always refunding the full order.

## Block checkout support (the step most gateways miss)

New stores use the block-based Cart and Checkout by default. A classic gateway class on its own **does not show up there**. This is the most common reason I see for "my gateway disappeared after an update".

You need a block integration: a PHP class that extends `Automattic\WooCommerce\Blocks\Payments\Integrations\AbstractPaymentMethodType`, and a small JavaScript file that registers the method on the front end.

```php
use Automattic\WooCommerce\Blocks\Payments\Integrations\AbstractPaymentMethodType;

final class Acme_Pay_Blocks extends AbstractPaymentMethodType {
	protected $name = 'acme_pay'; // Must match the gateway id.

	public function initialize() {
		$this->settings = get_option( 'woocommerce_acme_pay_settings', array() );
	}

	public function is_active() {
		return 'yes' === ( $this->settings['enabled'] ?? 'no' );
	}

	public function get_payment_method_script_handles() {
		wp_register_script( 'acme-pay-blocks', plugins_url( 'build/blocks.js', __FILE__ ), array( 'wc-blocks-registry', 'wp-element' ), '1.0.0', true );
		return array( 'acme-pay-blocks' );
	}

	public function get_payment_method_data() {
		return array(
			'title'       => $this->settings['title'] ?? 'Acme Pay',
			'description' => $this->settings['description'] ?? '',
		);
	}
}

add_action( 'woocommerce_blocks_payment_method_type_registration', function ( $registry ) {
	$registry->register( new Acme_Pay_Blocks() );
} );
```

The JavaScript calls `registerPaymentMethod()` from the `wc-blocks-registry` package with the same name, a label and the content to show. For a redirect gateway the server side still runs your `process_payment()`, so the PHP logic above is reused. On-site card fields need more work, because the token has to be created in the block checkout's payment events.

## HPOS compatibility

Stores now keep orders in High-Performance Order Storage. Declare that your gateway supports it, and only read and write orders through `wc_get_order()` and the order object, never `get_post_meta()`:

```php
add_action( 'before_woocommerce_init', function () {
	if ( class_exists( \Automattic\WooCommerce\Utilities\FeaturesUtil::class ) ) {
		\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'custom_order_tables', __FILE__, true );
		\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'cart_checkout_blocks', __FILE__, true );
	}
} );
```

If you are moving an older store over, my [WooCommerce HPOS migration guide](/blog/woocommerce-hpos-migration/) explains what breaks and how to fix it.

## Logging and testing

Log every API call and webhook with WooCommerce's logger, and never log card data or full API keys:

```php
wc_get_logger()->info( 'Webhook received for order ' . $order->get_id(), array( 'source' => 'acme-pay' ) );
```

Logs appear under **WooCommerce → Status → Logs**. Add a "debug" setting so you can turn detailed logging on only when needed.

Test in the provider's sandbox, on a staging site, before you take real money:

1. Successful payment, on both the block and classic checkout.
2. Declined card and failed payment.
3. Customer cancels on the hosted page and comes back.
4. Customer closes the tab after paying (the webhook alone must complete the order).
5. The same webhook sent twice.
6. A webhook with a wrong signature (it must be rejected).
7. Full and partial refunds.
8. Guest checkout, logged-in checkout, coupons and different currencies if you sell in more than one.

Also check that the hosted page loads quickly and the thank-you page is not slowed by heavy plugins. A slow checkout loses sales whatever the gateway. My guide to [speeding up WooCommerce](/blog/speed-up-woocommerce/) covers the checkout specifically.

## Security checklist

- API keys stored in settings as password fields, or in `wp-config.php` constants, never in the code repository.
- Webhook signature verified with `hash_equals()`, amount and currency checked.
- Order marked paid only from the webhook or a server-side API check.
- No card data on your server: hosted page or tokenised fields only.
- `is_paid()` check so retries are harmless.
- HTTPS everywhere, and sandbox mode clearly shown in the admin.
- Logs without secrets, and a debug switch that is off on live.
- HPOS and Checkout Blocks compatibility declared and tested.

## When to bring in a developer

You can follow this guide yourself if you write PHP and the provider has clear docs and a sandbox. Expert help is worth it when real money is at stake and any of these apply: the provider's documentation is thin, you need on-site card fields or subscriptions, the gateway must work on the block checkout and the classic one, or an existing gateway is losing orders and you do not know why. Payment bugs rarely show up as errors. They show up as orders stuck on "pending payment" and customers charged twice.

## Need help?

I build and fix WooCommerce payment gateway integrations: custom gateways for banks and regional providers, webhook and refund handling, block checkout support and HPOS compatibility. See my [WooCommerce development services](/hire/#woocommerce-custom), or [get in touch](/hire/) with your provider's API docs and I will tell you what the build involves.
