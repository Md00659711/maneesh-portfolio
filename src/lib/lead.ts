// Sending leads to Maneesh's inbox through Web3Forms. Shared by the chat, the speed test and the hacked checker.
import { decodeMail, LEAD_KEY_CODE } from '@/lib/mail';

// Server side (page frontmatter): the encoded Web3Forms key to put in a data attribute.
// A PUBLIC_WEB3FORMS_KEY set in the environment (Vercel) wins over the built-in one.
export const leadKeyCode = () => {
  const key = import.meta.env.PUBLIC_WEB3FORMS_KEY;
  return key ? btoa([...key].reverse().join('')) : LEAD_KEY_CODE;
};

// Browser side: send one lead. Resolves true only when Web3Forms accepted it.
export async function sendLead(keyCode: string, fields: Record<string, string>): Promise<boolean> {
  try {
    // FormData (not JSON) keeps this a "simple" CORS request, so the browser sends no preflight.
    const body = new FormData();
    Object.entries({ ...fields, access_key: decodeMail(keyCode), botcheck: '' }).forEach(([k, v]) => body.append(k, v));
    const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { Accept: 'application/json' }, body });
    return res.ok && (await res.json()).success === true;
  } catch {
    return false;
  }
}

// GA4 event, if analytics is loaded and allowed.
export function track(event: string, params: Record<string, unknown> = {}) {
  const w = window as unknown as { gtag?: (...a: unknown[]) => void };
  try {
    w.gtag?.('event', event, { page_path: location.pathname, ...params });
  } catch {}
}

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
