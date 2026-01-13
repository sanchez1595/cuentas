import { getRequestConfig } from 'next-intl/server';
import { cookies, headers } from 'next/headers';

import { defaultLocale, locales, type Locale } from './config';

export default getRequestConfig(async () => {
  // Try to get locale from cookie first
  const cookieStore = await cookies();
  const localeCookie = cookieStore.get('NEXT_LOCALE')?.value;

  // Fallback to Accept-Language header
  const headersList = await headers();
  const acceptLanguage = headersList.get('Accept-Language');

  let locale: Locale = defaultLocale;

  // Check cookie first
  if (localeCookie && locales.includes(localeCookie as Locale)) {
    locale = localeCookie as Locale;
  }
  // Then check Accept-Language header
  else if (acceptLanguage) {
    const preferredLocale = acceptLanguage
      .split(',')
      .map((lang) => {
        const part = lang.split(';')[0];
        return part ? part.trim().substring(0, 2) : '';
      })
      .find((lang) => lang && locales.includes(lang as Locale));

    if (preferredLocale) {
      locale = preferredLocale as Locale;
    }
  }

  return {
    locale,
    messages: (await import(`./messages/${locale}.json`)).default,
  };
});
