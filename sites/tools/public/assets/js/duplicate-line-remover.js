
const textInput = document.getElementById('text-input');
const resultText = document.getElementById('result-text');

const ignoreCase = document.getElementById('ignore-case');
const ignoreWhitespace = document.getElementById('ignore-whitespace');
const removeEmptyLines = document.getElementById('remove-empty-lines');

const removeButton = document.getElementById('remove-duplicates');
const clearButton = document.getElementById('clear-text');
const copyButton = document.getElementById('copy-text');

const originalCount = document.getElementById('original-count');
const resultCount = document.getElementById('result-count');
const duplicatesCount = document.getElementById('duplicates-count');

const copyMessage = document.getElementById('copy-message');

function removeDuplicateLines(text) {
    const lines = text.split(/\r\n|\r|\n/);
    const uniqueLines = [];
    const seen = new Set();

    for (const line of lines) {
        // Optionally remove empty lines
        if (removeEmptyLines.checked && line.trim() === '') {
            continue;
        }

        // Build a comparison value without changing the displayed line
        let comparison = line;

        if (ignoreWhitespace.checked) {
            comparison = comparison.trim();
        }

        if (ignoreCase.checked) {
            comparison = comparison.toLocaleLowerCase();
        }

        if (!seen.has(comparison)) {
            seen.add(comparison);
            uniqueLines.push(line);
        }
    }

    return {
        lines: uniqueLines,
        original: lines.length,
        remaining: uniqueLines.length,
        removed: lines.length - uniqueLines.length
    };
}

removeButton.addEventListener('click', () => {
    if (!textInput.value.trim()) {
        resultText.value = '';
        originalCount.textContent = '0';
        resultCount.textContent = '0';
        duplicatesCount.textContent = '0';
        copyMessage.textContent = 'Please enter some text first.';
        return;
    }

    const result = removeDuplicateLines(textInput.value);

    resultText.value = result.lines.join('\n');

    originalCount.textContent = result.original;
    resultCount.textContent = result.remaining;
    duplicatesCount.textContent = result.removed;

    copyMessage.textContent = 'Duplicate lines removed successfully.';
});

clearButton.addEventListener('click', () => {
    textInput.value = '';
    resultText.value = '';

    originalCount.textContent = '0';
    resultCount.textContent = '0';
    duplicatesCount.textContent = '0';

    copyMessage.textContent = '';
    textInput.focus();
});

copyButton.addEventListener('click', async () => {
    if (!resultText.value) {
        copyMessage.textContent = 'There is no result to copy.';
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
