
const urlInput = document.getElementById('url-input');
const urlOutput = document.getElementById('url-output');

const encodeButton = document.getElementById('encode-url');
const decodeButton = document.getElementById('decode-url');
const swapButton = document.getElementById('swap-url');
const clearButton = document.getElementById('clear-url');
const copyButton = document.getElementById('copy-url');

const urlMessage = document.getElementById('url-message');
const copyMessage = document.getElementById('copy-message');

// Display status messages
function showMessage(message, type) {
    urlMessage.textContent = message;
    urlMessage.className = `url-message ${type}`;
}

// Encode URL component
encodeButton.addEventListener('click', () => {
    const text = urlInput.value;

    if (!text.trim()) {
        urlOutput.value = '';
        showMessage('Please enter some text to encode.', 'error');
        return;
    }

    try {
        urlOutput.value = encodeURIComponent(text);
        showMessage('Text encoded successfully.', 'success');
    } catch (error) {
        urlOutput.value = '';
        showMessage('Unable to encode the input.', 'error');
    }
});

// Decode URL component
decodeButton.addEventListener('click', () => {
    const text = urlInput.value;

    if (!text.trim()) {
        urlOutput.value = '';
        showMessage('Please enter some encoded text to decode.', 'error');
        return;
    }

    try {
        urlOutput.value = decodeURIComponent(text.trim());
        showMessage('Text decoded successfully.', 'success');
    } catch (error) {
        urlOutput.value = '';
        showMessage(
            'Invalid encoded data. Check the percent-encoding format.',
            'error'
        );
    }
});

// Use result as input
swapButton.addEventListener('click', () => {
    if (!urlOutput.value) {
        showMessage('There is no result to use as input.', 'error');
        return;
    }

    urlInput.value = urlOutput.value;
    urlOutput.value = '';

    urlMessage.textContent = '';
    urlMessage.className = 'url-message';

    copyMessage.textContent = '';
});

// Clear fields
clearButton.addEventListener('click', () => {
    urlInput.value = '';
    urlOutput.value = '';

    urlMessage.textContent = '';
    urlMessage.className = 'url-message';

    copyMessage.textContent = '';

    urlInput.focus();
});

// Copy result
copyButton.addEventListener('click', async () => {
    if (!urlOutput.value) {
        copyMessage.textContent = 'There is no result to copy.';
        return;
    }

    try {
        await navigator.clipboard.writeText(urlOutput.value);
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
