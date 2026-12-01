
// =========================
// VOLUME UNITS
// =========================
const volumeUnits = {
    ml: {
        name: 'Milliliters',
        symbol: 'mL',
        factor: 0.001
    },
    l: {
        name: 'Liters',
        symbol: 'L',
        factor: 1
    },
    m3: {
        name: 'Cubic meters',
        symbol: 'm³',
        factor: 1000
    },
    floz: {
        name: 'US fluid ounces',
        symbol: 'fl oz',
        factor: 0.0295735295625
    },
    cup: {
        name: 'US cups',
        symbol: 'cups',
        factor: 0.2365882365
    },
    pint: {
        name: 'US pints',
        symbol: 'pt',
        factor: 0.473176473
    },
    gallon: {
        name: 'US gallons',
        symbol: 'gal',
        factor: 3.785411784
    }
}

// FORMAT RESULT
function formatResult(value) {
    return new Intl.NumberFormat('en-US', {
        maximumSignificantDigits: 12
    }).format(value)
}

// DISPLAY RESULT
function showResult(message, isError = false) {
    const result = document.querySelector('#volume-result')

    result.textContent = message
    result.classList.toggle('error', isError)
}

// CALCULATE
function calculateVolume() {
    const form = document.querySelector('#volume-converter-form')

    const valueInput = form.elements.value
    const value = Number(valueInput.value)

    const fromUnit = form.elements.from.value
    const toUnit = form.elements.to.value

    if (valueInput.value.trim() === '' || !Number.isFinite(value)) {
        showResult('Please enter a valid volume.', true)
        return
    }

    if (!volumeUnits[fromUnit] || !volumeUnits[toUnit]) {
        showResult('Please select valid volume units.', true)
        return
    }

    // Convert to liters
    const valueInLiters = value * volumeUnits[fromUnit].factor

    // Convert from liters to target unit
    const convertedValue = valueInLiters / volumeUnits[toUnit].factor

    if (!Number.isFinite(convertedValue)) {
        showResult('The result is too large to calculate.', true)
        return
    }

    const message =
        `${formatResult(value)} ${volumeUnits[fromUnit].symbol} = ` +
        `${formatResult(convertedValue)} ${volumeUnits[toUnit].symbol}`

    showResult(message)
}

// FORM SUBMISSION
const volumeForm = document.querySelector('#volume-converter-form')

if (volumeForm) {
    volumeForm.addEventListener('submit', event => {
        event.preventDefault()
        calculateVolume()
    })
}

// SWAP UNITS
const swapButton = document.querySelector('#swap-units')

if (swapButton) {
    swapButton.addEventListener('click', () => {
        const fromSelect = document.querySelector('#volume-from')
        const toSelect = document.querySelector('#volume-to')

        const previousFrom = fromSelect.value

        fromSelect.value = toSelect.value
        toSelect.value = previousFrom

        calculateVolume()
    })
}

// AUTOMATIC RECALCULATION
if (volumeForm) {
    volumeForm.querySelectorAll('input, select').forEach(input => {
        input.addEventListener('input', calculateVolume)
        input.addEventListener('change', calculateVolume)
    })
}

// FOOTER
const currentYear = document.querySelector('#current-year')

if (currentYear) {
    currentYear.textContent = new Date().getFullYear()
}
