
// =========================
// TEMPERATURE UNITS
// =========================

const temperatureUnits = {
    celsius: {
        name: 'Celsius',
        symbol: '°C'
    },
    fahrenheit: {
        name: 'Fahrenheit',
        symbol: '°F'
    },
    kelvin: {
        name: 'Kelvin',
        symbol: 'K'
    }
}

// =========================
// FORMAT RESULT
// =========================

function formatResult(value) {
    return new Intl.NumberFormat('en-US', {
        maximumSignificantDigits: 12
    }).format(value)
}

// =========================
// CONVERT TO CELSIUS
// =========================

function toCelsius(value, unit) {
    switch (unit) {
        case 'celsius':
            return value

        case 'fahrenheit':
            return (value - 32) * 5 / 9

        case 'kelvin':
            return value - 273.15

        default:
            return null
    }
}

// =========================
// CONVERT FROM CELSIUS
// =========================

function fromCelsius(value, unit) {
    switch (unit) {
        case 'celsius':
            return value

        case 'fahrenheit':
            return (value * 9 / 5) + 32

        case 'kelvin':
            return value + 273.15

        default:
            return null
    }
}

// =========================
// DISPLAY RESULT
// =========================

function showResult(message, isError = false) {
    const result = document.querySelector('#temperature-result')

    result.textContent = message
    result.classList.toggle('error', isError)
}

// =========================
// CALCULATE
// =========================

function calculateTemperature() {
    const form = document.querySelector('#temperature-converter-form')

    const valueInput = form.elements.value
    const value = Number(valueInput.value)

    const fromUnit = form.elements.from.value
    const toUnit = form.elements.to.value

    if (valueInput.value.trim() === '' || !Number.isFinite(value)) {
        showResult('Please enter a valid temperature.', true)
        return
    }

    if (!temperatureUnits[fromUnit] || !temperatureUnits[toUnit]) {
        showResult('Please select valid temperature units.', true)
        return
    }

    // Convert the input to Celsius first.
    const valueInCelsius = toCelsius(value, fromUnit)

    // Absolute zero is the lowest physically possible temperature.
    if (valueInCelsius < -273.15) {
        showResult('Temperature cannot be below absolute zero (0 K).', true)
        return
    }

    // Convert Celsius to the selected target unit.
    const convertedValue = fromCelsius(valueInCelsius, toUnit)

    if (!Number.isFinite(convertedValue)) {
        showResult('The result is too large to calculate.', true)
        return
    }

    const message =
        `${formatResult(value)} ${temperatureUnits[fromUnit].symbol} = ` +
        `${formatResult(convertedValue)} ${temperatureUnits[toUnit].symbol}`

    showResult(message)
}

// =========================
// FORM SUBMISSION
// =========================

const temperatureForm = document.querySelector('#temperature-converter-form')

if (temperatureForm) {
    temperatureForm.addEventListener('submit', event => {
        event.preventDefault()
        calculateTemperature()
    })
}

// =========================
// SWAP UNITS
// =========================

const swapButton = document.querySelector('#swap-units')

if (swapButton) {
    swapButton.addEventListener('click', () => {
        const fromSelect = document.querySelector('#temperature-from')
        const toSelect = document.querySelector('#temperature-to')

        const previousFrom = fromSelect.value

        fromSelect.value = toSelect.value
        toSelect.value = previousFrom

        calculateTemperature()
    })
}

// =========================
// AUTOMATIC RECALCULATION
// =========================

if (temperatureForm) {
    temperatureForm.querySelectorAll('input, select').forEach(input => {
        input.addEventListener('input', calculateTemperature)
        input.addEventListener('change', calculateTemperature)
    })
}

// =========================
// FOOTER
// =========================

const currentYear = document.querySelector('#current-year')

if (currentYear) {
    currentYear.textContent = new Date().getFullYear()
}
