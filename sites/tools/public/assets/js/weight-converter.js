
 // =========================
 // WEIGHT UNITS
 // Base unit: grams
 // =========================

const weightUnits = {
    mg: {
        name: 'Milligrams',
        factor: 0.001
    },
    g: {
        name: 'Grams',
        factor: 1
    },
    kg: {
        name: 'Kilograms',
        factor: 1000
    },
    tonne: {
        name: 'Metric Tonnes',
        factor: 1000000
    },
    oz: {
        name: 'Ounces',
        factor: 28.349523125
    },
    lb: {
        name: 'Pounds',
        factor: 453.59237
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
// CONVERSION
// =========================

function convertWeight(value, fromUnit, toUnit) {
    const valueInGrams = value * weightUnits[fromUnit].factor

    return valueInGrams / weightUnits[toUnit].factor
}

// =========================
// DISPLAY RESULT
// =========================

function showResult(message, isError = false) {
    const result = document.querySelector('#weight-result')

    result.textContent = message
    result.classList.toggle('error', isError)
}

// =========================
// CALCULATE
// =========================

function calculateWeight() {
    const form = document.querySelector('#weight-converter-form')

    const valueInput = form.elements.value
    const value = Number(valueInput.value)

    const fromUnit = form.elements.from.value
    const toUnit = form.elements.to.value

    if (valueInput.value.trim() === '' || !Number.isFinite(value)) {
        showResult('Please enter a valid number.', true)
        return
    }

    if (!weightUnits[fromUnit] || !weightUnits[toUnit]) {
        showResult('Please select valid units.', true)
        return
    }

    const convertedValue = convertWeight(value, fromUnit, toUnit)

    if (!Number.isFinite(convertedValue)) {
        showResult('The result is too large to calculate.', true)
        return
    }

    const message = `${formatResult(value)} ${fromUnit} = ${formatResult(convertedValue)} ${toUnit}`

    showResult(message)
}

// =========================
// FORM SUBMISSION
// =========================

const weightForm = document.querySelector('#weight-converter-form')

if (weightForm) {
    weightForm.addEventListener('submit', event => {
        event.preventDefault()
        calculateWeight()
    })
}

// =========================
// SWAP UNITS
// =========================

const swapButton = document.querySelector('#swap-units')

if (swapButton) {
    swapButton.addEventListener('click', () => {
        const fromSelect = document.querySelector('#weight-from')
        const toSelect = document.querySelector('#weight-to')

        const previousFrom = fromSelect.value

        fromSelect.value = toSelect.value
        toSelect.value = previousFrom

        calculateWeight()
    })
}

// =========================
// AUTOMATIC RECALCULATION
// =========================

if (weightForm) {
    weightForm.querySelectorAll('input, select').forEach(input => {
        input.addEventListener('input', calculateWeight)
        input.addEventListener('change', calculateWeight)
    })
}

// =========================
// FOOTER
// =========================

const currentYear = document.querySelector('#current-year')

if (currentYear) {
    currentYear.textContent = new Date().getFullYear()
}
