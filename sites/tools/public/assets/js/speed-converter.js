
// =========================
// SPEED UNITS
// =========================
const speedUnits = {
    ms: {
        name: 'Meters per second',
        symbol: 'm/s',
        factor: 1
    },
    kmh: {
        name: 'Kilometers per hour',
        symbol: 'km/h',
        factor: 1 / 3.6
    },
    mph: {
        name: 'Miles per hour',
        symbol: 'mph',
        factor: 0.44704
    },
    fts: {
        name: 'Feet per second',
        symbol: 'ft/s',
        factor: 0.3048
    },
    kn: {
        name: 'Knots',
        symbol: 'kn',
        factor: 0.5144444444444445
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
    const result = document.querySelector('#speed-result')

    result.textContent = message
    result.classList.toggle('error', isError)
}

// CALCULATE
function calculateSpeed() {
    const form = document.querySelector('#speed-converter-form')

    const valueInput = form.elements.value
    const value = Number(valueInput.value)

    const fromUnit = form.elements.from.value
    const toUnit = form.elements.to.value

    if (valueInput.value.trim() === '' || !Number.isFinite(value)) {
        showResult('Please enter a valid speed.', true)
        return
    }

    if (!speedUnits[fromUnit] || !speedUnits[toUnit]) {
        showResult('Please select valid speed units.', true)
        return
    }

    // Convert to meters per second
    const valueInMetersPerSecond = value * speedUnits[fromUnit].factor

    // Convert from meters per second to target unit
    const convertedValue = valueInMetersPerSecond / speedUnits[toUnit].factor

    if (!Number.isFinite(convertedValue)) {
        showResult('The result is too large to calculate.', true)
        return
    }

    const message =
        `${formatResult(value)} ${speedUnits[fromUnit].symbol} = ` +
        `${formatResult(convertedValue)} ${speedUnits[toUnit].symbol}`

    showResult(message)
}

// FORM SUBMISSION
const speedForm = document.querySelector('#speed-converter-form')

if (speedForm) {
    speedForm.addEventListener('submit', event => {
        event.preventDefault()
        calculateSpeed()
    })
}

// SWAP UNITS
const swapButton = document.querySelector('#swap-units')

if (swapButton) {
    swapButton.addEventListener('click', () => {
        const fromSelect = document.querySelector('#speed-from')
        const toSelect = document.querySelector('#speed-to')

        const previousFrom = fromSelect.value

        fromSelect.value = toSelect.value
        toSelect.value = previousFrom

        calculateSpeed()
    })
}

// AUTOMATIC RECALCULATION
if (speedForm) {
    speedForm.querySelectorAll('input, select').forEach(input => {
        input.addEventListener('input', calculateSpeed)
        input.addEventListener('change', calculateSpeed)
    })
}

// FOOTER
const currentYear = document.querySelector('#current-year')

if (currentYear) {
    currentYear.textContent = new Date().getFullYear()
}
