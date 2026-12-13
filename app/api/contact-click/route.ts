import { recordContact } from '@/lib/contact-events';

export function POST(request: Request) {
  const url = new URL(request.url);
  const source = URL.parse(request.headers.get('origin') ?? '');
  if (!source || source.host !== request.headers.get('host') || !['http:', 'https:'].includes(source.protocol)) {
    return new Response(null, { status: 403 });
  }
  const event = url.searchParams.get('event');
  const locale = url.searchParams.get('locale');
  if ((event !== 'phone_click' && event !== 'telegram_click' && event !== 'whatsapp_click' && event !== 'maps_click' && event !== 'directions_click') ||
      (locale !== 'ru' && locale !== 'sr')) {
    return new Response(null, { status: 400 });
  }
  recordContact(event, locale);
  return new Response(null, { status: 204 });
}
