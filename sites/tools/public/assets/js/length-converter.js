
 // =========================
 // LENGTH UNITS
 // =========================

const lengthUnits = {
    mm: {
        name: 'Millimeters',
        factor: 0.001
    },
    cm: {
        name: 'Centimeters',
        factor: 0.01
    },
    m: {
        name: 'Meters',
        factor: 1
    },
    km: {
        name: 'Kilometers',
        factor: 1000
    },
    in: {
        name: 'Inches',
        factor: 0.0254
    },
    ft: {
        name: 'Feet',
        factor: 0.3048
    },
    yd: {
        name: 'Yards',
        factor: 0.9144
    },
    mi: {
        name: 'Miles',
        factor: 1609.344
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

function convertLength(value, fromUnit, toUnit) {
    const valueInMeters = value * lengthUnits[fromUnit].factor

    return valueInMeters / lengthUnits[toUnit].factor
}

// =========================
// DISPLAY RESULT
// =========================

function showResult(message, isError = false) {
    const result = document.querySelector('#length-result')

    result.textContent = message
    result.classList.toggle('error', isError)
}

// =========================
// CALCULATE
// =========================

function calculateLength() {
    const form = document.querySelector('#length-converter-form')

    const valueInput = form.elements.value
    const value = Number(valueInput.value)

    const fromUnit = form.elements.from.value
    const toUnit = form.elements.to.value

    if (valueInput.value.trim() === '' || !Number.isFinite(value)) {
        showResult('Please enter a valid number.', true)
        return
    }

    if (!lengthUnits[fromUnit] || !lengthUnits[toUnit]) {
        showResult('Please select valid units.', true)
        return
    }

    const convertedValue = convertLength(value, fromUnit, toUnit)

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

const lengthForm = document.querySelector('#length-converter-form')

if (lengthForm) {
    lengthForm.addEventListener('submit', event => {
        event.preventDefault()
        calculateLength()
    })
}

// =========================
// SWAP UNITS
// =========================

const swapButton = document.querySelector('#swap-units')

if (swapButton) {
    swapButton.addEventListener('click', () => {
        const fromSelect = document.querySelector('#length-from')
        const toSelect = document.querySelector('#length-to')

        const previousFrom = fromSelect.value

        fromSelect.value = toSelect.value
        toSelect.value = previousFrom
    })
}

// =========================
// AUTOMATIC RECALCULATION
// =========================

if (lengthForm) {
    lengthForm.querySelectorAll('input, select').forEach(input => {
        input.addEventListener('input', calculateLength)
        input.addEventListener('change', calculateLength)
    })
}

// =========================
// FOOTER
// =========================

const currentYear = document.querySelector('#current-year')

if (currentYear) {
    currentYear.textContent = new Date().getFullYear()
}
