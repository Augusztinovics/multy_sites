
const minimumInput = document.getElementById('minimum-number');
const maximumInput = document.getElementById('maximum-number');
const quantityInput = document.getElementById('number-quantity');
const allowDuplicatesInput = document.getElementById('allow-duplicates');

const generateButton = document.getElementById('generate-numbers');
const clearButton = document.getElementById('clear-numbers');
const copyButton = document.getElementById('copy-numbers');

const resultsContainer = document.getElementById('random-results');
const randomMessage = document.getElementById('random-message');
const copyMessage = document.getElementById('copy-message');

let generatedNumbers = [];

// Display status messages
function showMessage(message, type) {
    randomMessage.textContent = message;
    randomMessage.className = `random-message ${type}`;
}

// Generate a uniformly distributed integer in an inclusive range.
// Rejection sampling avoids modulo bias.
function randomInteger(min, max) {
    const range = max - min + 1;
    const limit = Math.floor(2 ** 32 / range) * range;

    const values = new Uint32Array(1);
    let value;

    do {
        crypto.getRandomValues(values);
        value = values[0];
    } while (value >= limit);

    return min + (value % range);
}

// Generate numbers
generateButton.addEventListener('click', () => {
    const min = minimumInput.valueAsNumber;
    const max = maximumInput.valueAsNumber;
    const quantity = quantityInput.valueAsNumber;
    const allowDuplicates = allowDuplicatesInput.checked;

    if (
        minimumInput.value.trim() === '' ||
        maximumInput.value.trim() === '' ||
        !Number.isSafeInteger(min) ||
        !Number.isSafeInteger(max)
    ) {
        showMessage('Please enter valid whole-number minimum and maximum values.', 'error');
        return;
    }

    if (min > max) {
        showMessage('The minimum number cannot be greater than the maximum.', 'error');
        return;
    }

    if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 1000) {
        showMessage('Quantity must be a whole number between 1 and 1000.', 'error');
        return;
    }

    const range = max - min + 1;

    if (!Number.isSafeInteger(range) || range < 1) {
        showMessage('The selected range is too large.', 'error');
        return;
    }

    if (!allowDuplicates && quantity > range) {
        showMessage(
            `You can generate at most ${range} unique numbers in this range.`,
            'error'
        );
        return;
    }

    generatedNumbers = [];

    if (allowDuplicates) {
        for (let i = 0; i < quantity; i++) {
            generatedNumbers.push(randomInteger(min, max));
        }
    } else {
        // Partial Fisher-Yates shuffle: select unique numbers without
        // creating an array containing the entire range.
        const swaps = new Map();

        for (let i = 0; i < quantity; i++) {
            const remaining = range - i;
            const selectedIndex = i + randomInteger(0, remaining - 1);

            const selectedValue = swaps.has(selectedIndex)
                ? swaps.get(selectedIndex)
                : selectedIndex;

            const currentValue = swaps.has(i)
                ? swaps.get(i)
                : i;

            swaps.set(selectedIndex, currentValue);

            generatedNumbers.push(min + selectedValue);
        }
    }

    displayResults();

    showMessage(
        `${quantity} random number${quantity === 1 ? '' : 's'} generated successfully.`,
        'success'
    );

    copyMessage.textContent = '';
});

// Display generated numbers
function displayResults() {
    resultsContainer.replaceChildren();

    generatedNumbers.forEach(number => {
        const item = document.createElement('span');

        item.className = 'random-result-item';
        item.textContent = number;

        resultsContainer.appendChild(item);
    });
}

// Clear results
clearButton.addEventListener('click', () => {
    generatedNumbers = [];

    resultsContainer.textContent = 'Your numbers will appear here.';

    randomMessage.textContent = '';
    randomMessage.className = 'random-message';

    copyMessage.textContent = '';

    minimumInput.value = '1';
    maximumInput.value = '100';
    quantityInput.value = '1';
    allowDuplicatesInput.checked = true;
});

// Copy results
copyButton.addEventListener('click', async () => {
    if (generatedNumbers.length === 0) {
        copyMessage.textContent = 'There are no generated numbers to copy.';
        return;
    }

    try {
        await navigator.clipboard.writeText(generatedNumbers.join(', '));
        copyMessage.textContent = 'Numbers copied to clipboard.';
    } catch (error) {
        copyMessage.textContent = 'Unable to copy. Please copy manually.';
    }
});

// Footer year
const currentYear = document.getElementById('current-year');

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}
