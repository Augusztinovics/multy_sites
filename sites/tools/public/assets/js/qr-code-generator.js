

const contentInput = document.getElementById('qr-content');
const sizeInput = document.getElementById('qr-size');
const foregroundInput = document.getElementById('qr-foreground');
const backgroundInput = document.getElementById('qr-background');
const marginInput = document.getElementById('qr-margin');

const dotStyleInput = document.getElementById('qr-dot-style');
const cornerStyleInput = document.getElementById('qr-corner-style');
const errorLevelInput = document.getElementById('qr-error-level');

const borderRadiusInput = document.getElementById('qr-border-radius');
const borderWidthInput = document.getElementById('qr-border-width');
const borderColorInput = document.getElementById('qr-border-color');

const logoInput = document.getElementById('qr-logo');
const logoSizeInput = document.getElementById('qr-logo-size');
const logoMarginInput = document.getElementById('qr-logo-margin');
const logoBackgroundInput = document.getElementById('qr-logo-background');

const generateButton = document.getElementById('generate-qr');
const clearButton = document.getElementById('clear-qr');
const downloadButton = document.getElementById('download-qr');
const downloadSvgButton = document.getElementById('download-qr-svg');

const previewContainer = document.getElementById('qr-preview');
const messageElement = document.getElementById('qr-message');

let currentQrCode = null;
let currentLogoUrl = null;

const errorCorrectionLevels = {
    L: 'L',
    M: 'M',
    Q: 'Q',
    H: 'H'
};

function showMessage(message) {
    messageElement.textContent = message;
}

function getNumber(input, min, max, label) {
    const value = Number(input.value);

    if (!Number.isInteger(value) || value < min || value > max) {
        throw new Error(
            `${label} must be between ${min} and ${max}.`
        );
    }

    return value;
}

function revokeLogoUrl() {
    if (currentLogoUrl) {
        URL.revokeObjectURL(currentLogoUrl);
        currentLogoUrl = null;
    }
}

function generateQrCode() {
    showMessage('');

    const content = contentInput.value.trim();

    if (!content) {
        showMessage('Please enter some text or a URL.');
        return;
    }

    if (content.length > 2000) {
        showMessage('The maximum input length is 2000 characters.');
        return;
    }

    if (typeof QRCodeStyling === 'undefined') {
        showMessage('QR code library could not be loaded.');
        return;
    }

    try {
        const size = getNumber(sizeInput, 128, 512, 'QR code size');
        const margin = getNumber(marginInput, 0, 100, 'Outside margin');
        const borderRadius = getNumber(
            borderRadiusInput, 0, 100, 'Border radius'
        );
        const borderWidth = getNumber(
            borderWidthInput, 0, 30, 'Border width'
        );
        const logoSize = getNumber(
            logoSizeInput, 10, 30, 'Logo size'
        );
        const logoMargin = getNumber(
            logoMarginInput, 0, 30, 'Logo margin'
        );

        const logoFile = logoInput.files[0];

        if (logoFile && ![
            'image/png',
            'image/jpeg',
            'image/svg+xml'
        ].includes(logoFile.type)) {
            showMessage('Please choose a PNG, JPG, or SVG image.');
            return;
        }

        if (logoFile && logoFile.size > 2 * 1024 * 1024) {
            showMessage('Logo image must be smaller than 2 MB.');
            return;
        }

        const correctionLevel = errorCorrectionLevels[
            errorLevelInput.value
        ];

        if (!correctionLevel) {
            showMessage('Invalid error correction level.');
            return;
        }

        revokeLogoUrl();

        if (logoFile) {
            currentLogoUrl = URL.createObjectURL(logoFile);
        }

        const options = {
            width: size,
            height: size,
            type: 'canvas',
            data: content,
            margin: margin,

            qrOptions: {
                errorCorrectionLevel: correctionLevel
            },

            dotsOptions: {
                color: foregroundInput.value,
                type: dotStyleInput.value
            },

            cornersSquareOptions: {
                color: foregroundInput.value,
                type: cornerStyleInput.value
            },

            cornersDotOptions: {
                color: foregroundInput.value,
                type: cornerStyleInput.value === 'dot'
                    ? 'dot'
                    : 'square'
            },

            backgroundOptions: {
                color: backgroundInput.value
            },

          imageOptions: {
                hideBackgroundDots: logoBackgroundInput.checked,
                imageSize: Number(logoSizeInput.value) / 100,
                margin: Number(logoMarginInput.value),
                crossOrigin: 'anonymous'
            }
        };

        if (logoFile) {
            options.image = currentLogoUrl;
        }

        currentQrCode = new QRCodeStyling(options);

        previewContainer.innerHTML = '';

        // Add an outside border around the QR code.
        const borderWrapper = document.createElement('div');

        borderWrapper.style.display = 'inline-flex';
        borderWrapper.style.padding = `${borderWidth}px`;
        borderWrapper.style.border =
            borderWidth > 0
                ? `${borderWidth}px solid ${borderColorInput.value}`
                : 'none';

        borderWrapper.style.borderRadius = `${borderRadius}px`;
        borderWrapper.style.background = backgroundInput.value;
        borderWrapper.style.maxWidth = '100%';

        previewContainer.appendChild(borderWrapper);
        currentQrCode.append(borderWrapper);

        downloadButton.disabled = false;
        downloadSvgButton.disabled = false;

        showMessage('QR code generated successfully.');

    } catch (error) {
        currentQrCode = null;
        downloadButton.disabled = true;
        downloadSvgButton.disabled = true;

        if (error instanceof Error) {
            showMessage(error.message);
        } else {
            showMessage('Unable to generate the QR code.');
        }
    }
}

// Generate QR code.
generateButton.addEventListener('click', generateQrCode);

// Download PNG.
downloadButton.addEventListener('click', async () => {
    if (!currentQrCode) {
        showMessage('Generate a QR code before downloading.');
        return;
    }

    try {
        await currentQrCode.download({
            name: 'qr-code',
            extension: 'png'
        });

        showMessage('PNG downloaded successfully.');
    } catch {
        showMessage('Unable to download the PNG image.');
    }
});

// Download SVG.
downloadSvgButton.addEventListener('click', async () => {
    if (!currentQrCode) {
        showMessage('Generate a QR code before downloading.');
        return;
    }

    try {
        await currentQrCode.download({
            name: 'qr-code',
            extension: 'svg'
        });

        showMessage('SVG downloaded successfully.');
    } catch {
        showMessage('Unable to download the SVG image.');
    }
});

// Clear and reset everything.
clearButton.addEventListener('click', () => {
    contentInput.value = '';

    sizeInput.value = '256';
    foregroundInput.value = '#000000';
    backgroundInput.value = '#ffffff';
    marginInput.value = '20';

    dotStyleInput.value = 'square';
    cornerStyleInput.value = 'square';
    errorLevelInput.value = 'H';

    borderRadiusInput.value = '0';
    borderWidthInput.value = '0';
    borderColorInput.value = '#000000';

    logoInput.value = '';
    logoSizeInput.value = '20';
    logoMarginInput.value = '5';
    logoBackgroundInput.checked = true;

    revokeLogoUrl();

    currentQrCode = null;
    previewContainer.innerHTML =
        '<p>Your QR code will appear here.</p>';

    downloadButton.disabled = true;
    downloadSvgButton.disabled = true;
    showMessage('');
});

// Footer year.
document.getElementById('current-year').textContent =
    new Date().getFullYear();
