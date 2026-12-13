
(function () {

    const DEFAULT_LANGUAGE = 'en';

    const SUPPORTED_LANGUAGES = ['en', 'sr', 'hu'];

    const HTML_LANGUAGES = {
        en: 'en',
        sr: 'sr-Latn',
        hu: 'hu'
    };


    // =========================
    // GET LANGUAGE
    // =========================

    function getLanguage() {

        const match = window.location.pathname.match(/^\/([a-z]{2})(\/|$)/);

        // URL language takes priority
        if (match && SUPPORTED_LANGUAGES.includes(match[1])) {
            return match[1];
        }

        // Otherwise use saved preference
        try {

            const savedLanguage = localStorage.getItem('ajnetLanguage');

            if (SUPPORTED_LANGUAGES.includes(savedLanguage)) {
                return savedLanguage;
            }

        } catch {
            // Ignore storage errors
        }

        return DEFAULT_LANGUAGE;
    }


    // =========================
    // SAVE LANGUAGE
    // =========================

    function saveLanguage(language) {

        if (!SUPPORTED_LANGUAGES.includes(language)) {
            return;
        }

        try {
            localStorage.setItem('ajnetLanguage', language);
        } catch {
            // Continue without saved preference
        }

    }


    // =========================
    // UPDATE INTERNAL LINKS
    // =========================

    function updateInternalLinks(language) {

        // Homepage links
        document.querySelectorAll('a[href^="/en/"]').forEach(link => {

            link.href = link.getAttribute('href').replace(
                /^\/en\//,
                `/${language}/`
            );

        });

        // Legal pages
        document.querySelectorAll(
            'a[href="/privacy-policy/"], a[href="/terms/"]'
        ).forEach(link => {

            const originalPath = link.getAttribute('href');

            link.href = `/${language}${originalPath}`;

        });

    }


    // =========================
    // APPLY TRANSLATIONS
    // =========================

    function applyTranslations(language) {

        const dictionary = window.ajnetLanguages?.[language];

        if (!dictionary) {
            console.error(`AJNET translations not found: ${language}`);
            return;
        }

        document.documentElement.lang = HTML_LANGUAGES[language];

        // Translate page content
        document.querySelectorAll('[data-i18n]').forEach(element => {

            const key = element.dataset.i18n;

            if (dictionary[key] !== undefined) {
                element.textContent = dictionary[key];
            }

        });

        // Translate navigation labels
        const mainNavigation = document.querySelector(
            '.main-navigation'
        );

        if (mainNavigation) {
            mainNavigation.setAttribute(
                'aria-label',
                dictionary.mainNavigation
            );
        }

        const footerNavigation = document.querySelector(
            '.footer-nav'
        );

        if (footerNavigation) {
            footerNavigation.setAttribute(
                'aria-label',
                dictionary.legalNavigation
            );
        }

        // Translate language selector accessibility label
        const languageSelect = document.getElementById(
            'language-select'
        );

        if (languageSelect) {
            languageSelect.setAttribute(
                'aria-label',
                dictionary.selectLanguage
            );

            languageSelect.value = language;
        }

    }


    // =========================
    // LANGUAGE NAVIGATION
    // =========================

    function navigateToLanguage(language) {

        if (!SUPPORTED_LANGUAGES.includes(language)) {
            return;
        }

        saveLanguage(language);

        let pathname = window.location.pathname;

        const languageMatch = pathname.match(/^\/([a-z]{2})(\/.*)?$/);

        if (languageMatch && SUPPORTED_LANGUAGES.includes(languageMatch[1])) {

            pathname = languageMatch[2] || '/';

        }

        if (!pathname.startsWith('/')) {
            pathname = `/${pathname}`;
        }

        const newPath = `/${language}${pathname}`;

        window.location.href =
            newPath + window.location.search + window.location.hash;

    }


    // =========================
    // INITIALIZE
    // =========================

    function initialize() {

        // Redirect root URL using saved language
        if (window.location.pathname === '/') {

            const language = getLanguage();

            window.location.replace(`/${language}/`);

            return;
        }

        const language = getLanguage();

        saveLanguage(language);

        applyTranslations(language);

        updateInternalLinks(language);


        // Language selector
        const languageSelect = document.getElementById(
            'language-select'
        );

        if (languageSelect) {

            languageSelect.value = language;

            languageSelect.addEventListener('change', function () {

                navigateToLanguage(this.value);

            });

        }


        // Footer year
        const yearElement = document.getElementById('current-year');

        if (yearElement) {
            yearElement.textContent = new Date().getFullYear();
        }

    }


    // Run
    initialize();

})();
