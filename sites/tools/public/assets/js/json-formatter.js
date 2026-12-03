
const jsonInput = document.getElementById('json-input');
const jsonOutput = document.getElementById('json-output');

const formatButton = document.getElementById('format-json');
const minifyButton = document.getElementById('minify-json');
const validateButton = document.getElementById('validate-json');
const clearButton = document.getElementById('clear-json');
const copyButton = document.getElementById('copy-json');

const jsonMessage = document.getElementById('json-message');
const copyMessage = document.getElementById('copy-message');

function parseJSON() {
    const input = jsonInput.value.trim();

    if (!input) {
        throw new Error('Please enter some JSON data first.');
    }

    return JSON.parse(input);
}

function showMessage(message, type) {
    jsonMessage.textContent = message;
    jsonMessage.className = `json-message ${type}`;
}

// Format JSON
formatButton.addEventListener('click', () => {
    try {
        const data = parseJSON();

        jsonOutput.value = JSON.stringify(data, null, 2);
        showMessage('Valid JSON. Formatting completed successfully.', 'success');
    } catch (error) {
        jsonOutput.value = '';
        showMessage(`Invalid JSON: ${error.message}`, 'error');
    }
});

// Minify JSON
minifyButton.addEventListener('click', () => {
    try {
        const data = parseJSON();

        jsonOutput.value = JSON.stringify(data);
        showMessage('Valid JSON. Minifying completed successfully.', 'success');
    } catch (error) {
        jsonOutput.value = '';
        showMessage(`Invalid JSON: ${error.message}`, 'error');
    }
});

// Validate JSON
validateButton.addEventListener('click', () => {
    try {
        parseJSON();

        showMessage('Valid JSON! No syntax errors found.', 'success');
    } catch (error) {
        showMessage(`Invalid JSON: ${error.message}`, 'error');
    }
});

// Clear input and output
clearButton.addEventListener('click', () => {
    jsonInput.value = '';
    jsonOutput.value = '';

    jsonMessage.textContent = '';
    jsonMessage.className = 'json-message';

    copyMessage.textContent = '';

    jsonInput.focus();
});

// Copy result
copyButton.addEventListener('click', async () => {
    if (!jsonOutput.value) {
        copyMessage.textContent = 'There is no result to copy.';
        return;
    }

    try {
        await navigator.clipboard.writeText(jsonOutput.value);
        copyMessage.textContent = 'JSON copied to clipboard.';
    } catch (error) {
        copyMessage.textContent = 'Unable to copy JSON. Please copy it manually.';
    }
});

// Footer year
const currentYear = document.getElementById('current-year');

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}
