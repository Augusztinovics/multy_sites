
const colorInput = document.getElementById('color-input');
const colorPreview = document.getElementById('color-preview');
const previewColorCode = document.getElementById('preview-color-code');

const hexInput = document.getElementById('hex-input');
const rgbInput = document.getElementById('rgb-input');
const hslInput = document.getElementById('hsl-input');

const randomButton = document.getElementById('random-color');
const resetButton = document.getElementById('reset-color');
const messageElement = document.getElementById('color-message');

const initialColor = '#2457A6';

// Convert HEX to RGB.
function hexToRgb(hex) {
    const cleanHex = hex.replace('#', '');

    if (!/^[0-9a-fA-F]{6}$/.test(cleanHex)) {
        return null;
    }

    return {
        r: parseInt(cleanHex.substring(0, 2), 16),
        g: parseInt(cleanHex.substring(2, 4), 16),
        b: parseInt(cleanHex.substring(4, 6), 16)
    };
}

// Convert RGB to HEX.
function rgbToHex(r, g, b) {
    return '#' + [r, g, b]
        .map(value => value.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase();
}

// Convert RGB to HSL.
function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);

    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
        const delta = max - min;

        s = l > 0.5
            ? delta / (2 - max - min)
            : delta / (max + min);

        switch (max) {
            case r:
                h = (g - b) / delta + (g < b ? 6 : 0);
                break;
            case g:
                h = (b - r) / delta + 2;
                break;
            case b:
                h = (r - g) / delta + 4;
                break;
        }

        h *= 60;
    }

    return {
        h: Math.round(h),
        s: Math.round(s * 100),
        l: Math.round(l * 100)
    };
}

// Convert HSL to RGB.
function hslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s /= 100;
    l /= 100;

    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = l - c / 2;

    let r = 0;
    let g = 0;
    let b = 0;

    if (h < 60) {
        [r, g, b] = [c, x, 0];
    } else if (h < 120) {
        [r, g, b] = [x, c, 0];
    } else if (h < 180) {
        [r, g, b] = [0, c, x];
    } else if (h < 240) {
        [r, g, b] = [0, x, c];
    } else if (h < 300) {
        [r, g, b] = [x, 0, c];
    } else {
        [r, g, b] = [c, 0, x];
    }

    return {
        r: Math.round((r + m) * 255),
        g: Math.round((g + m) * 255),
        b: Math.round((b + m) * 255)
    };
}

// Update all color fields and the preview.
function updateColor(hex) {
    const rgb = hexToRgb(hex);

    if (!rgb) {
        return;
    }

    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    const normalizedHex = rgbToHex(rgb.r, rgb.g, rgb.b);

    colorInput.value = normalizedHex;
    hexInput.value = normalizedHex;

    rgbInput.value = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
    hslInput.value = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;

    colorPreview.style.backgroundColor = normalizedHex;
    previewColorCode.textContent = normalizedHex;

    // Choose readable preview text color.
    const brightness =
        (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;

    previewColorCode.style.color =
        brightness > 150 ? '#000' : '#fff';

    previewColorCode.style.background =
        brightness > 150
            ? 'rgba(255, 255, 255, 0.55)'
            : 'rgba(0, 0, 0, 0.35)';
}

// Read and validate HEX input.
function handleHexInput() {
    const value = hexInput.value.trim();

    if (!/^#?[0-9a-fA-F]{6}$/.test(value)) {
        messageElement.textContent =
            'Enter a valid 6-digit HEX color.';
        return;
    }

    messageElement.textContent = '';
    updateColor(value.startsWith('#') ? value : `#${value}`);
}

// Read and validate RGB input.
function handleRgbInput() {
    const match = rgbInput.value.trim().match(
        /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i
    );

    if (!match) {
        messageElement.textContent =
            'Enter RGB in this format: rgb(36, 87, 166).';
        return;
    }

    const [r, g, b] = match.slice(1).map(Number);

    if ([r, g, b].some(value => value > 255)) {
        messageElement.textContent =
            'RGB values must be between 0 and 255.';
        return;
    }

    messageElement.textContent = '';
    updateColor(rgbToHex(r, g, b));
}

// Read and validate HSL input.
function handleHslInput() {
    const match = hslInput.value.trim().match(
        /^hsl\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)%\s*,\s*(\d+(?:\.\d+)?)%\s*\)$/i
    );

    if (!match) {
        messageElement.textContent =
            'Enter HSL in this format: hsl(217, 64%, 40%).';
        return;
    }

    const h = Number(match[1]);
    const s = Number(match[2]);
    const l = Number(match[3]);

    if (s > 100 || l > 100) {
        messageElement.textContent =
            'HSL saturation and lightness must be between 0% and 100%.';
        return;
    }

    messageElement.textContent = '';

    const rgb = hslToRgb(h, s, l);
    updateColor(rgbToHex(rgb.r, rgb.g, rgb.b));
}

// Synchronize changes from the visual picker.
colorInput.addEventListener('input', () => {
    messageElement.textContent = '';
    updateColor(colorInput.value);
});

// Synchronize manually entered values when the user leaves the field.
hexInput.addEventListener('change', handleHexInput);
rgbInput.addEventListener('change', handleRgbInput);
hslInput.addEventListener('change', handleHslInput);

// Generate a random color.
randomButton.addEventListener('click', () => {
    const randomBytes = new Uint8Array(3);
    crypto.getRandomValues(randomBytes);

    const hex = rgbToHex(
        randomBytes[0],
        randomBytes[1],
        randomBytes[2]
    );

    messageElement.textContent = '';
    updateColor(hex);
});

// Reset to the initial color.
resetButton.addEventListener('click', () => {
    messageElement.textContent = '';
    updateColor(initialColor);
});

// Copy individual color formats.
async function copyColor(value, format) {
    try {
        await navigator.clipboard.writeText(value);
        messageElement.textContent = `${format} value copied.`;
    } catch {
        messageElement.textContent = 'Unable to copy color value.';
    }
}

document.getElementById('copy-hex').addEventListener('click', () => {
    copyColor(hexInput.value, 'HEX');
});

document.getElementById('copy-rgb').addEventListener('click', () => {
    copyColor(rgbInput.value, 'RGB');
});

document.getElementById('copy-hsl').addEventListener('click', () => {
    copyColor(hslInput.value, 'HSL');
});

// Footer year.
document.getElementById('current-year').textContent =
    new Date().getFullYear();

// Initialize the color.
updateColor(initialColor);
