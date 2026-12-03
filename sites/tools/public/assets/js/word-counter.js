
document.addEventListener('DOMContentLoaded', () => {
    const textInput = document.getElementById('text-input');

    const wordCount = document.getElementById('word-count');
    const characterCount = document.getElementById('character-count');
    const characterNoSpacesCount = document.getElementById('character-no-spaces-count');
    const sentenceCount = document.getElementById('sentence-count');
    const paragraphCount = document.getElementById('paragraph-count');

    const clearButton = document.getElementById('clear-text');
    const copyButton = document.getElementById('copy-text');
    const copyMessage = document.getElementById('copy-message');

    document.getElementById('current-year').textContent =
        new Date().getFullYear();

    function countWords(text) {
        const trimmedText = text.trim();

        if (!trimmedText) return 0;

        return trimmedText.split(/\s+/u).length;
    }

    function countSentences(text) {
        const trimmedText = text.trim();

        if (!trimmedText) return 0;

        // Count sentence-ending punctuation.
        const matches = trimmedText.match(/[.!?]+(?=\s|$)/gu);

        return matches ? matches.length : 1;
    }

    function countParagraphs(text) {
        const trimmedText = text.trim();

        if (!trimmedText) return 0;

        return trimmedText
            .split(/\n\s*\n/u)
            .filter(paragraph => paragraph.trim().length > 0)
            .length;
    }

    function updateStatistics() {
        const text = textInput.value;

        wordCount.textContent = countWords(text);

        characterCount.textContent = [...text].length;

        characterNoSpacesCount.textContent =
            [...text.replace(/\s/gu, '')].length;

        sentenceCount.textContent = countSentences(text);

        paragraphCount.textContent = countParagraphs(text);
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
