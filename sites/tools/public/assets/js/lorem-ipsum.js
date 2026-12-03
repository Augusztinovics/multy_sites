
const paragraphCount = document.getElementById('paragraph-count');
const sentenceCount = document.getElementById('sentence-count');

const resultText = document.getElementById('result-text');

const generateButton = document.getElementById('generate-text');
const clearButton = document.getElementById('clear-text');
const copyButton = document.getElementById('copy-text');

const copyMessage = document.getElementById('copy-message');

// Lorem Ipsum vocabulary
const words = [
    'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur',
    'adipiscing', 'elit', 'sed', 'do', 'eiusmod', 'tempor',
    'incididunt', 'ut', 'labore', 'et', 'dolore', 'magna',
    'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis',
    'nostrud', 'exercitation', 'ullamco', 'laboris', 'nisi',
    'aliquip', 'ex', 'ea', 'commodo', 'consequat', 'duis',
    'aute', 'irure', 'reprehenderit', 'voluptate', 'velit',
    'esse', 'cillum', 'fugiat', 'nulla', 'pariatur',
    'excepteur', 'sint', 'occaecat', 'cupidatat', 'non',
    'proident', 'sunt', 'in', 'culpa', 'qui', 'officia',
    'deserunt', 'mollit', 'anim', 'id', 'est', 'laborum'
];

function getRandomWord() {
    const index = Math.floor(Math.random() * words.length);
    return words[index];
}

function generateSentence() {
    // Generate between 6 and 14 words
    const wordCount = Math.floor(Math.random() * 9) + 6;

    const sentenceWords = [];

    for (let i = 0; i < wordCount; i++) {
        sentenceWords.push(getRandomWord());
    }

    // Capitalize the first word
    sentenceWords[0] =
        sentenceWords[0].charAt(0).toUpperCase() +
        sentenceWords[0].slice(1);

    return sentenceWords.join(' ') + '.';
}

function generateParagraph(numberOfSentences) {
    const sentences = [];

    for (let i = 0; i < numberOfSentences; i++) {
        sentences.push(generateSentence());
    }

    return sentences.join(' ');
}

function generateLoremIpsum() {
    const paragraphs = Number(paragraphCount.value);
    const sentences = Number(sentenceCount.value);

    if (
        !Number.isInteger(paragraphs) ||
        paragraphs < 1 ||
        paragraphs > 20 ||
        !Number.isInteger(sentences) ||
        sentences < 1 ||
        sentences > 10
    ) {
        copyMessage.textContent =
            'Please enter valid values within the allowed ranges.';
        return;
    }

    const generatedParagraphs = [];

    for (let i = 0; i < paragraphs; i++) {
        generatedParagraphs.push(generateParagraph(sentences));
    }

    resultText.value = generatedParagraphs.join('\n\n');

    copyMessage.textContent = 'Lorem Ipsum text generated successfully.';
}

generateButton.addEventListener('click', generateLoremIpsum);

clearButton.addEventListener('click', () => {
    resultText.value = '';
    copyMessage.textContent = '';
});

copyButton.addEventListener('click', async () => {
    if (!resultText.value) {
        copyMessage.textContent = 'There is no generated text to copy.';
        return;
    }

    try {
        await navigator.clipboard.writeText(resultText.value);
        copyMessage.textContent = 'Text copied to clipboard.';
    } catch (error) {
        copyMessage.textContent =
            'Unable to copy text. Please copy it manually.';
    }
});

// Footer year
const currentYear = document.getElementById('current-year');

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}
