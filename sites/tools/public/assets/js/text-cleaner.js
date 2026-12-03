
const textInput = document.getElementById('text-input');
const resultText = document.getElementById('result-text');

const trimLines = document.getElementById('trim-lines');
const removeExtraSpaces = document.getElementById('remove-extra-spaces');
const removeEmptyLines = document.getElementById('remove-empty-lines');
const removeLineBreaks = document.getElementById('remove-line-breaks');

const cleanButton = document.getElementById('clean-text');
const clearButton = document.getElementById('clear-text');
const copyButton = document.getElementById('copy-text');

const copyMessage = document.getElementById('copy-message');

function cleanText(text) {
    let lines = text.split(/\r\n|\r|\n/);

    // Remove spaces at the beginning and end of each line
    if (trimLines.checked) {
        lines = lines.map(line => line.trim());
    }

    // Replace multiple consecutive spaces or tabs with a single space
    if (removeExtraSpaces.checked) {
        lines = lines.map(line => line.replace(/[ \t]+/g, ' '));
    }

    // Remove empty lines
    if (removeEmptyLines.checked) {
        lines = lines.filter(line => line.trim() !== '');
    }

    // Join all lines into one paragraph
    if (removeLineBreaks.checked) {
        lines = lines
            .map(line => line.trim())
            .filter(line => line !== '');

        return lines.join(' ');
    }

    return lines.join('\n');
}

cleanButton.addEventListener('click', () => {
    if (!textInput.value.trim()) {
        resultText.value = '';
        copyMessage.textContent = 'Please enter some text first.';
        return;
    }

    resultText.value = cleanText(textInput.value);
    copyMessage.textContent = 'Text cleaned successfully.';
});

clearButton.addEventListener('click', () => {
    textInput.value = '';
    resultText.value = '';
    copyMessage.textContent = '';
    textInput.focus();
});

copyButton.addEventListener('click', async () => {
    if (!resultText.value) {
        copyMessage.textContent = 'There is no cleaned text to copy.';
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
