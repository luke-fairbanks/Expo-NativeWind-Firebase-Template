import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import es from './es.json';
import pt from './pt.json';

i18n
  .use(initReactI18next)
  .init({
    compatibilityJSON: 'v4',
    lng: 'en', // default for now
    fallbackLng: 'en',
    resources: {
      en: { translation: en },
      es: { translation: es },
      pt: { translation: pt }
    },
    interpolation: {
      escapeValue: false, // React already does escaping
    },
  });

export default i18n;