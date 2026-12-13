// Only aggregate categories are passed to the deployment logs. Never log form data or URLs.
export function recordContact(event: 'phone_click' | 'telegram_click' | 'whatsapp_click' | 'maps_click' | 'directions_click' | 'estimate_sent', locale: 'ru' | 'sr' | 'unknown') {
  process.stdout.write(JSON.stringify({ category: 'line_auto_contact', event, locale }) + '\n');
}
