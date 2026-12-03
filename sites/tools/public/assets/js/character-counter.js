
document.addEventListener('DOMContentLoaded', () => {
    const textInput = document.getElementById('text-input');

    const totalCharacters = document.getElementById('total-characters');
    const charactersNoSpaces = document.getElementById('characters-no-spaces');
    const letters = document.getElementById('letters');
    const uppercaseLetters = document.getElementById('uppercase-letters');
    const lowercaseLetters = document.getElementById('lowercase-letters');
    const numbers = document.getElementById('numbers');
    const spaces = document.getElementById('spaces');
    const specialCharacters = document.getElementById('special-characters');

    const clearButton = document.getElementById('clear-text');
    const copyButton = document.getElementById('copy-text');
    const copyMessage = document.getElementById('copy-message');

    document.getElementById('current-year').textContent =
        new Date().getFullYear();

    function updateStatistics() {
        const text = textInput.value;

        // Split into Unicode code points, keeping emoji intact.
        const characters = [...text];

        let letterCount = 0;
        let uppercaseCount = 0;
        let lowercaseCount = 0;
        let numberCount = 0;
        let spaceCount = 0;
        let specialCount = 0;

        for (const character of characters) {
            if (/\p{L}/u.test(character)) {
                letterCount++;

                if (/\p{Lu}/u.test(character)) {
                    uppercaseCount++;
                } else if (/\p{Ll}/u.test(character)) {
                    lowercaseCount++;
                }
            } else if (/\p{N}/u.test(character)) {
                numberCount++;
            } else if (/\s/u.test(character)) {
                spaceCount++;
            } else {
                specialCount++;
            }
        }

        totalCharacters.textContent = characters.length;

        charactersNoSpaces.textContent =
            characters.filter(character => !/\s/u.test(character)).length;

        letters.textContent = letterCount;
        uppercaseLetters.textContent = uppercaseCount;
        lowercaseLetters.textContent = lowercaseCount;
        numbers.textContent = numberCount;
        spaces.textContent = spaceCount;
        specialCharacters.textContent = specialCount;
    }

    textInput.addEventListener('input', updateStatistics);

    clearButton.addEventListener('click', () => {
        textInput.value = '';
        copyMessage.textContent = '';
        updateStatistics();
        textInput.focus();
    });

    copyButton.addEventListener('click', async () => {
        const text = textInput.value;

        if (!text) {
            copyMessage.textContent = 'There is no text to copy.';
            return;
        }

        try {
            await navigator.clipboard.writeText(text);
            copyMessage.textContent = 'Text copied to clipboard!';
        } catch (error) {
            copyMessage.textContent =
                'Unable to copy text. Please copy it manually.';
        }
    });

    updateStatistics();
});
