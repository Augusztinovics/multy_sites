
const lengthInput = document.getElementById('password-length');
const lengthValue = document.getElementById('password-length-value');

const uppercaseCheckbox = document.getElementById('include-uppercase');
const lowercaseCheckbox = document.getElementById('include-lowercase');
const numbersCheckbox = document.getElementById('include-numbers');
const symbolsCheckbox = document.getElementById('include-symbols');
const ambiguousCheckbox = document.getElementById('exclude-ambiguous');

const quantityInput = document.getElementById('password-quantity');

const generateButton = document.getElementById('generate-passwords');
const clearButton = document.getElementById('clear-passwords');
const copyAllButton = document.getElementById('copy-all-passwords');

const resultsContainer = document.getElementById('password-results');
const messageElement = document.getElementById('password-message');
const copyMessage = document.getElementById('copy-message');

let generatedPasswords = [];

const characterSets = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()-_=+[]{};:,.<>?'
};

const ambiguousCharacters = '0O1lI';

lengthInput.addEventListener('input', () => {
    lengthValue.textContent = lengthInput.value;
});

function getSecureRandomIndex(max) {
    const range = 0x100000000;
    const limit = range - (range % max);
    const randomValues = new Uint32Array(1);

    let randomNumber;

    do {
        crypto.getRandomValues(randomValues);
        randomNumber = randomValues[0];
    } while (randomNumber >= limit);

    return randomNumber % max;
}

function getSelectedCharacterSets() {
    const selectedSets = [];

    if (uppercaseCheckbox.checked) {
        selectedSets.push(characterSets.uppercase);
    }

    if (lowercaseCheckbox.checked) {
        selectedSets.push(characterSets.lowercase);
    }

    if (numbersCheckbox.checked) {
        selectedSets.push(characterSets.numbers);
    }

    if (symbolsCheckbox.checked) {
        selectedSets.push(characterSets.symbols);
    }

    if (ambiguousCheckbox.checked) {
        return selectedSets.map(set =>
            [...set].filter(character =>
                !ambiguousCharacters.includes(character)
            ).join('')
        );
    }

    return selectedSets;
}

function generatePassword(length, selectedSets) {
    const allCharacters = selectedSets.join('');
    const passwordCharacters = [];

    // Include at least one character from every selected set.
    selectedSets.forEach(set => {
        passwordCharacters.push(
            set[getSecureRandomIndex(set.length)]
        );
    });

    // Fill the remaining positions.
    while (passwordCharacters.length < length) {
        passwordCharacters.push(
            allCharacters[getSecureRandomIndex(allCharacters.length)]
        );
    }

    // Securely shuffle the password characters.
    for (let i = passwordCharacters.length - 1; i > 0; i--) {
        const j = getSecureRandomIndex(i + 1);

        [passwordCharacters[i], passwordCharacters[j]] =
            [passwordCharacters[j], passwordCharacters[i]];
    }

    return passwordCharacters.join('');
}

function displayPasswords(passwords) {
    resultsContainer.innerHTML = '';

    if (passwords.length === 0) {
        resultsContainer.textContent = 'Your passwords will appear here.';
        return;
    }

    passwords.forEach((password, index) => {
        const resultItem = document.createElement('div');
        resultItem.className = 'password-result-item';

        const passwordText = document.createElement('span');
        passwordText.className = 'password-result-text';
        passwordText.textContent = password;

        const copyButton = document.createElement('button');
        copyButton.type = 'button';
        copyButton.className = 'button-secondary';
        copyButton.textContent = 'Copy';
        copyButton.setAttribute('aria-label', `Copy password ${index + 1}`);

        copyButton.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(password);
                copyMessage.textContent = `Password ${index + 1} copied.`;
            } catch {
                copyMessage.textContent = 'Unable to copy password.';
            }
        });

        resultItem.append(passwordText, copyButton);
        resultsContainer.appendChild(resultItem);
    });
}

generateButton.addEventListener('click', () => {
    messageElement.textContent = '';
    copyMessage.textContent = '';

    const length = Number(lengthInput.value);
    const quantity = Number(quantityInput.value);
    const selectedSets = getSelectedCharacterSets();

    if (selectedSets.length === 0) {
        messageElement.textContent =
            'Please select at least one character type.';
        return;
    }

    if (!Number.isInteger(length) || length < 8 || length > 64) {
        messageElement.textContent =
            'Password length must be between 8 and 64.';
        return;
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
        messageElement.textContent =
            'Please generate between 1 and 50 passwords.';
        return;
    }

    if (length < selectedSets.length) {
        messageElement.textContent =
            'Password length is too short for the selected character types.';
        return;
    }

    const newPasswords = [];

    for (let i = 0; i < quantity; i++) {
        newPasswords.push(generatePassword(length, selectedSets));
    }

    generatedPasswords = newPasswords;
    displayPasswords(generatedPasswords);
});

clearButton.addEventListener('click', () => {
    generatedPasswords = [];
    displayPasswords([]);

    messageElement.textContent = '';
    copyMessage.textContent = '';
});

copyAllButton.addEventListener('click', async () => {
    copyMessage.textContent = '';

    if (generatedPasswords.length === 0) {
        copyMessage.textContent = 'There are no passwords to copy.';
        return;
    }

    try {
        await navigator.clipboard.writeText(
            generatedPasswords.join('\n')
        );

        copyMessage.textContent = 'All passwords copied.';
    } catch {
        copyMessage.textContent = 'Unable to copy passwords.';
    }
});

// Footer year
document.getElementById('current-year').textContent =
    new Date().getFullYear();
