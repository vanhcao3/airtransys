import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import enTranslation from './locales/en.json';
import viTranslation from './locales/vi.json';
import { config } from "./utils/config.ts";

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        fallbackLng: 'en',
        debug: config.development,
        resources: {
            en: {
                translation: enTranslation
            },
            vi: {
                translation: viTranslation
            }
        },
        interpolation: {
            escapeValue: false // React already escapes values
        },
        detection: {
            order: ['localStorage', 'navigator'],
            caches: ['localStorage']
        }
    }).then(r => console.log('i18n initialized', r));

export default i18n;