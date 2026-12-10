
(function () {
    const DEFAULT_LANGUAGE = 'en';

    const LOCALES = {
        en: 'en-GB',
        sr: 'sr-Latn-RS',
        hu: 'hu-HU'
    };

    function getLanguage() {
        const selectedLanguage = window.weatherSettings?.language
            || localStorage.getItem('weatherSettings');

        if (typeof selectedLanguage === 'string') {
            try {
                const parsed = JSON.parse(selectedLanguage);
                return LOCALES[parsed.language] ? parsed.language : DEFAULT_LANGUAGE;
            } catch {
                return DEFAULT_LANGUAGE;
            }
        }

        return LOCALES[selectedLanguage] ? selectedLanguage : DEFAULT_LANGUAGE;
    }

    function translate(key, params = {}) {
        const language = getLanguage();

        const dictionary =
            window.weatherLanguages?.[language]
            || window.weatherLanguages?.[DEFAULT_LANGUAGE]
            || {};

        const fallback = window.weatherLanguages?.[DEFAULT_LANGUAGE] || {};

        let value = dictionary[key] ?? fallback[key] ?? key;

        Object.entries(params).forEach(([param, replacement]) => {
            value = value.replaceAll(`{${param}}`, replacement);
        });

        return value;
    }

    function applyTranslations(root = document) {
        root.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.dataset.i18n;
            element.textContent = translate(key);
        });

        root.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
            const key = element.dataset.i18nPlaceholder;
            element.placeholder = translate(key);
        });

        root.querySelectorAll('[data-i18n-title]').forEach(element => {
            const key = element.dataset.i18nTitle;
            element.title = translate(key);
        });

        root.querySelectorAll('[data-i18n-aria-label]').forEach(element => {
            const key = element.dataset.i18nAriaLabel;
            element.setAttribute('aria-label', translate(key));
        });
    }

    window.t = translate;
    window.applyTranslations = applyTranslations;
    window.getWeatherLanguage = getLanguage;
    window.getWeatherLocale = () => LOCALES[getLanguage()] || LOCALES[DEFAULT_LANGUAGE];
})();
document.documentElement.lang = window.getWeatherLocale();
window.applyTranslations();