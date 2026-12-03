
const htmlInput = document.getElementById('html-input');
const htmlOutput = document.getElementById('html-output');

const encodeButton = document.getElementById('encode-html');
const decodeButton = document.getElementById('decode-html');
const swapButton = document.getElementById('swap-html');
const clearButton = document.getElementById('clear-html');
const copyButton = document.getElementById('copy-html');

const htmlMessage = document.getElementById('html-message');
const copyMessage = document.getElementById('copy-message');

// Display status messages
function showMessage(message, type) {
    htmlMessage.textContent = message;
    htmlMessage.className = `html-entities-message ${type}`;
}

// Encode HTML entities
function encodeHTMLEntities(text) {
    const entities = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    };

    return text.replace(/[&<>"']/g, character => entities[character]);
}

// Decode HTML entities
function decodeHTMLEntities(text) {
    const textarea = document.createElement('textarea');

    textarea.innerHTML = text;

    return textarea.value;
}

// Encode
encodeButton.addEventListener('click', () => {
    const text = htmlInput.value;

    if (!text.trim()) {
        htmlOutput.value = '';
        showMessage('Please enter some text to encode.', 'error');
        return;
    }

    htmlOutput.value = encodeHTMLEntities(text);
    showMessage('HTML entities encoded successfully.', 'success');
});

// Decode
decodeButton.addEventListener('click', () => {
    const text = htmlInput.value;

    if (!text.trim()) {
        htmlOutput.value = '';
        showMessage('Please enter some HTML entities to decode.', 'error');
        return;
    }

    try {
        htmlOutput.value = decodeHTMLEntities(text);
        showMessage('HTML entities decoded successfully.', 'success');
    } catch (error) {
        htmlOutput.value = '';
        showMessage('Unable to decode the input.', 'error');
    }
});

// Use result as input
swapButton.addEventListener('click', () => {
    if (!htmlOutput.value) {
        showMessage('There is no result to use as input.', 'error');
        return;
    }

    htmlInput.value = htmlOutput.value;
    htmlOutput.value = '';

    htmlMessage.textContent = '';
    htmlMessage.className = 'html-entities-message';

    copyMessage.textContent = '';
});

// Clear fields
clearButton.addEventListener('click', () => {
    htmlInput.value = '';
    htmlOutput.value = '';

    htmlMessage.textContent = '';
    htmlMessage.className = 'html-entities-message';

    copyMessage.textContent = '';

    htmlInput.focus();
});

// Copy result
copyButton.addEventListener('click', async () => {
    if (!htmlOutput.value) {
        copyMessage.textContent = 'There is no result to copy.';
        return;
    }

    try {
        await navigator.clipboard.writeText(htmlOutput.value);
        copyMessage.textContent = 'Result copied to clipboard.';
    } catch (error) {
        copyMessage.textContent = 'Unable to copy. Please copy manually.';
    }
});

// Footer year
const currentYear = document.getElementById('current-year');

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}
