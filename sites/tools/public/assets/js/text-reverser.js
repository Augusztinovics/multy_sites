
const textInput = document.getElementById('text-input');
const resultText = document.getElementById('result-text');
const reverseType = document.getElementById('reverse-type');

const reverseButton = document.getElementById('reverse-text');
const clearButton = document.getElementById('clear-text');
const copyButton = document.getElementById('copy-text');

const copyMessage = document.getElementById('copy-message');

function reverseText(text, type) {
    switch (type) {
        case 'characters':
            // Reverse Unicode characters safely
            return [...text].reverse().join('');

        case 'words':
            // Reverse word order while preserving whitespace
            return text.match(/\S+|\s+/g)
                ?.reduce((words, part) => {
                    if (/\S/.test(part)) {
                        words.unshift(part);
                    } else {
                        words.splice(words.length - 1, 0, part);
                    }

                    return words;
                }, [])
                .join('') ?? '';

        case 'lines':
            // Reverse line order
            return text.split(/\r\n|\r|\n/).reverse().join('\n');

        default:
            return text;
    }
}

reverseButton.addEventListener('click', () => {
    const text = textInput.value;

    if (!text.trim()) {
        resultText.value = '';
        copyMessage.textContent = 'Please enter some text first.';
        return;
    }

    resultText.value = reverseText(text, reverseType.value);
    copyMessage.textContent = 'Text reversed successfully.';
});

clearButton.addEventListener('click', () => {
    textInput.value = '';
    resultText.value = '';
    copyMessage.textContent = '';
    textInput.focus();
});

copyButton.addEventListener('click', async () => {
    if (!resultText.value) {
        copyMessage.textContent = 'There is no reversed text to copy.';
        return;
    }

    try {
        await navigator.clipboard.writeText(resultText.value);
        copyMessage.textContent = 'Result copied to clipboard.';
    } catch (error) {
        copyMessage.textContent = 'Unable to copy text. Please copy it manually.';
    }
});

// Footer year
const currentYear = document.getElementById('current-year');

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}
