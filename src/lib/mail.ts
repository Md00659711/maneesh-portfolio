// The email address is never written into the HTML, so scrapers that read the page can't harvest it.
// Links carry it encoded (reversed, then base64) in `data-mail`, and initMailLinks() decodes it only on click.
export const EMAIL_CODE = 'bW9jLmxpYW1nQDY4N2tpbmFoZGhzaW5hbQ==';

// Web3Forms access key for the chat, encoded the same way. It only ever reaches the browser encoded and is
// decoded at the moment a message is sent. A PUBLIC_WEB3FORMS_KEY set in the environment (Vercel) wins.
export const LEAD_KEY_CODE = 'MzkyYTc3MDYyNDAxLWI4NzgtYWY0NC0yYzBhLWY5OTExMzY1';

export const decodeMail = (code: string) => atob(code).split('').reverse().join('');

// Spread onto an <a>: {...mailLink('Free consultation')}. Without JavaScript the link falls back to the contact section.
export const mailLink = (subject?: string) => ({
  href: '/#contact',
  'data-mail': EMAIL_CODE,
  ...(subject ? { 'data-subject': subject } : {}),
});

export function initMailLinks() {
  // Capture phase, so this runs before the client router treats the click as page navigation.
  document.addEventListener(
    'click',
    (e) => {
      // Only links and buttons: a data-mail on any other element (e.g. a form) must never swallow clicks.
      const link = (e.target as HTMLElement).closest<HTMLElement>('a[data-mail], button[data-mail]');
      if (!link) return;
      e.preventDefault();
      const { mail = '', subject, body } = link.dataset;
      const params = new URLSearchParams();
      if (subject) params.set('subject', subject);
      if (body) params.set('body', body);
      // URLSearchParams writes spaces as "+", which mail apps show literally.
      const query = params.toString().replace(/\+/g, '%20');
      window.location.href = `mailto:${decodeMail(mail)}${query ? `?${query}` : ''}`;
    },
    true,
  );
}
