(function () {

    const disclaimerTranslations = {
        en: "This section contains affiliate links. If you make a purchase or register through one of these links, we may earn a commission at no additional cost to you.",
        sr: "Ovaj odeljak sadrži partnerske (affiliate) linkove. Ako izvršite kupovinu ili se registrujete putem nekog od ovih linkova, možemo ostvariti proviziju, bez dodatnih troškova za vas.",
        hu: "Ez a rész partneri (affiliate) hivatkozásokat tartalmaz. Ha ezeken a hivatkozásokon keresztül vásárol vagy regisztrál, jutalékot kaphatunk, az Ön számára felmerülő többletköltség nélkül.",
        de: "Dieser Bereich enthält Affiliate-Links. Wenn Sie über einen dieser Links einkaufen oder sich registrieren, erhalten wir möglicherweise eine Provision, ohne zusätzliche Kosten für Sie.",
        fr: "Cette section contient des liens d'affiliation. Si vous effectuez un achat ou vous inscrivez via l'un de ces liens, nous pouvons recevoir une commission sans frais supplémentaires pour vous.",
        it: "Questa sezione contiene link di affiliazione. Se effettui un acquisto o ti registri tramite uno di questi link, potremmo ricevere una commissione senza costi aggiuntivi per te."
    };

    function updateAffiliateVisibility(language) {

        const currentLanguage = String(language || 'en')
            .toLowerCase()
            .split('-')[0];

        document.querySelectorAll('[data-affiliate-container]')
            .forEach(container => {

                const offers = container.querySelectorAll(
                    '[data-affiliate-language]'
                );

                let hasVisibleOffer = false;

                offers.forEach(offer => {

                    const shouldShow =
                        offer.dataset.affiliateLanguage === currentLanguage;

                    offer.hidden = !shouldShow;

                    if (shouldShow) {
                        hasVisibleOffer = true;
                    }

                });

                container.hidden = !hasVisibleOffer;

                const disclaimer = container.querySelector(
                    '[data-affiliate-disclaimer]'
                );

                if (disclaimer) {
                    disclaimer.textContent =
                        disclaimerTranslations[currentLanguage] ||
                        disclaimerTranslations.en;
                }

            });
    }

    window.updateAffiliateVisibility = updateAffiliateVisibility;

})();