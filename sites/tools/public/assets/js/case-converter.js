
const textInput = document.getElementById('text-input');
const caseType = document.getElementById('case-type');
const convertButton = document.getElementById('convert-text');
const clearButton = document.getElementById('clear-text');
const copyButton = document.getElementById('copy-text');
const resultText = document.getElementById('result-text');
const copyMessage = document.getElementById('copy-message');

function convertText(text, type) {
    switch (type) {
        case 'uppercase':
            return text.toLocaleUpperCase();

        case 'lowercase':
            return text.toLocaleLowerCase();

        case 'title':
            return text.toLocaleLowerCase().replace(
                /(^|[^\p{L}\p{N}_])(\p{L})/gu,
                (match, separator, letter) =>
                    separator + letter.toLocaleUpperCase()
            );

        case 'sentence':
            return text.toLocaleLowerCase().replace(
                /(^|[.!?]\s+)(\p{L})/gu,
                (match, separator, letter) =>
                    separator + letter.toLocaleUpperCase()
            );

        case 'capitalize':
            return text.replace(
                /(^|[^\p{L}\p{N}_])(\p{L})/gu,
                (match, separator, letter) =>
                    separator + letter.toLocaleUpperCase()
            );

        case 'alternating': {
            let letterIndex = 0;

            return [...text].map(character => {
                if (/\p{L}/u.test(character)) {
                    const converted = letterIndex % 2 === 0
                        ? character.toLocaleLowerCase()
                        : character.toLocaleUpperCase();

                    letterIndex++;
                    return converted;
                }

                return character;
            }).join('');
        }

        default:
            return text;
    }
}

convertButton.addEventListener('click', () => {
    const text = textInput.value;
    const selectedCase = caseType.value;

    if (!text.trim()) {
        resultText.value = '';
        copyMessage.textContent = 'Please enter some text first.';
        return;
    }

    resultText.value = convertText(text, selectedCase);
    copyMessage.textContent = 'Text converted successfully.';
});

clearButton.addEventListener('click', () => {
    textInput.value = '';
    resultText.value = '';
    copyMessage.textContent = '';
    textInput.focus();
});

copyButton.addEventListener('click', async () => {
    if (!resultText.value) {
        copyMessage.textContent = 'There is no converted text to copy.';
        return;
    }

    try {
        await navigator.clipboard.writeText(resultText.value);
        copyMessage.textContent = 'Text copied to clipboard.';
    } catch (error) {
        copyMessage.textContent = 'Unable to copy text. Please copy it manually.';
    }
});

// Footer year
const currentYear = document.getElementById('current-year');

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}
