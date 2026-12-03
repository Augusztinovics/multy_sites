
const base64Input = document.getElementById('base64-input');
const base64Output = document.getElementById('base64-output');

const encodeButton = document.getElementById('encode-base64');
const decodeButton = document.getElementById('decode-base64');
const swapButton = document.getElementById('swap-base64');
const clearButton = document.getElementById('clear-base64');
const copyButton = document.getElementById('copy-base64');

const base64Message = document.getElementById('base64-message');
const copyMessage = document.getElementById('copy-message');

// Display status messages
function showMessage(message, type) {
    base64Message.textContent = message;
    base64Message.className = `base64-message ${type}`;
}

// Convert Unicode text to Base64
function encodeBase64(text) {
    const bytes = new TextEncoder().encode(text);

    let binary = '';

    bytes.forEach(byte => {
        binary += String.fromCharCode(byte);
    });

    return btoa(binary);
}

// Convert Base64 to Unicode text
function decodeBase64(base64) {
    const binary = atob(base64.trim());

    const bytes = Uint8Array.from(binary, character =>
        character.charCodeAt(0)
    );

    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

// Encode
encodeButton.addEventListener('click', () => {
    const text = base64Input.value;

    if (!text.trim()) {
        base64Output.value = '';
        showMessage('Please enter some text to encode.', 'error');
        return;
    }

    try {
        base64Output.value = encodeBase64(text);
        showMessage('Text encoded successfully.', 'success');
    } catch (error) {
        base64Output.value = '';
        showMessage('Unable to encode the input.', 'error');
    }
});

// Decode
decodeButton.addEventListener('click', () => {
    const text = base64Input.value;

    if (!text.trim()) {
        base64Output.value = '';
        showMessage('Please enter some Base64 data to decode.', 'error');
        return;
    }

    try {
        base64Output.value = decodeBase64(text);
        showMessage('Base64 decoded successfully.', 'success');
    } catch (error) {
        base64Output.value = '';
        showMessage(
            'Invalid Base64 data or unsupported text encoding.',
            'error'
        );
    }
});

// Use result as input
swapButton.addEventListener('click', () => {
    if (!base64Output.value) {
        showMessage('There is no result to use as input.', 'error');
        return;
    }

    base64Input.value = base64Output.value;
    base64Output.value = '';

    base64Message.textContent = '';
    base64Message.className = 'base64-message';

    copyMessage.textContent = '';
});

// Clear fields
clearButton.addEventListener('click', () => {
    base64Input.value = '';
    base64Output.value = '';

    base64Message.textContent = '';
    base64Message.className = 'base64-message';

    copyMessage.textContent = '';

    base64Input.focus();
});

// Copy result
copyButton.addEventListener('click', async () => {
    if (!base64Output.value) {
        copyMessage.textContent = 'There is no result to copy.';
        return;
    }

    try {
        await navigator.clipboard.writeText(base64Output.value);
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
