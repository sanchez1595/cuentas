export const locales = ['es', 'en', 'pt'] as const;
export const defaultLocale = 'es' as const;

export type Locale = (typeof locales)[number];

export const localeNames: Record<Locale, string> = {
  es: 'Espanol',
  en: 'English',
  pt: 'Portugues',
};

export const localeFlags: Record<Locale, string> = {
  es: 'ES',
  en: 'EN',
  pt: 'PT',
};
