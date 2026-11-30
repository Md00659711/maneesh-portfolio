// WhatsApp contact. wa.me links open the app on phones and WhatsApp Web on desktop, with the message prefilled.
export const WHATSAPP_NUMBER = '917037605632'; // +91 70376 05632, international format without "+".

export const whatsappLink = (text?: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

// One delegated listener, so every WhatsApp link on every page is counted in GA4 (if analytics is on).
export function initWhatsappTracking() {
  document.addEventListener(
    'click',
    (e) => {
      const a = (e.target as Element | null)?.closest?.('a[href^="https://wa.me/"]');
      if (!a) return;
      const w = window as unknown as { gtag?: (...args: unknown[]) => void };
      try {
        w.gtag?.('event', 'whatsapp_click', { page: location.pathname, place: (a as HTMLElement).dataset.wa || 'link' });
      } catch {}
    },
    true,
  );
}
