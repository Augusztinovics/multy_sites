
// =========================
// AREA UNITS
// =========================
const areaUnits = {
    mm2: {
        name: 'Square millimeters',
        symbol: 'mm²',
        factor: 0.000001
    },
    cm2: {
        name: 'Square centimeters',
        symbol: 'cm²',
        factor: 0.0001
    },
    m2: {
        name: 'Square meters',
        symbol: 'm²',
        factor: 1
    },
    km2: {
        name: 'Square kilometers',
        symbol: 'km²',
        factor: 1000000
    },
    ha: {
        name: 'Hectares',
        symbol: 'ha',
        factor: 10000
    },
    in2: {
        name: 'Square inches',
        symbol: 'in²',
        factor: 0.00064516
    },
    ft2: {
        name: 'Square feet',
        symbol: 'ft²',
        factor: 0.09290304
    },
    yd2: {
        name: 'Square yards',
        symbol: 'yd²',
        factor: 0.83612736
    },
    ac: {
        name: 'Acres',
        symbol: 'ac',
        factor: 4046.8564224
    },
    mi2: {
        name: 'Square miles',
        symbol: 'mi²',
        factor: 2589988.110336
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
    const result = document.querySelector('#area-result')

    result.textContent = message
    result.classList.toggle('error', isError)
}

// CALCULATE
function calculateArea() {
    const form = document.querySelector('#area-converter-form')

    const valueInput = form.elements.value
    const value = Number(valueInput.value)

    const fromUnit = form.elements.from.value
    const toUnit = form.elements.to.value

    if (valueInput.value.trim() === '' || !Number.isFinite(value)) {
        showResult('Please enter a valid area.', true)
        return
    }

    if (!areaUnits[fromUnit] || !areaUnits[toUnit]) {
        showResult('Please select valid area units.', true)
        return
    }

    // Convert to square meters
    const valueInSquareMeters = value * areaUnits[fromUnit].factor

    // Convert from square meters to target unit
    const convertedValue = valueInSquareMeters / areaUnits[toUnit].factor

    if (!Number.isFinite(convertedValue)) {
        showResult('The result is too large to calculate.', true)
        return
    }

    const message =
        `${formatResult(value)} ${areaUnits[fromUnit].symbol} = ` +
        `${formatResult(convertedValue)} ${areaUnits[toUnit].symbol}`

    showResult(message)
}

// FORM SUBMISSION
const areaForm = document.querySelector('#area-converter-form')

if (areaForm) {
    areaForm.addEventListener('submit', event => {
        event.preventDefault()
        calculateArea()
    })
}

// SWAP UNITS
const swapButton = document.querySelector('#swap-units')

if (swapButton) {
    swapButton.addEventListener('click', () => {
        const fromSelect = document.querySelector('#area-from')
        const toSelect = document.querySelector('#area-to')

        const previousFrom = fromSelect.value

        fromSelect.value = toSelect.value
        toSelect.value = previousFrom

        calculateArea()
    })
}

// AUTOMATIC RECALCULATION
if (areaForm) {
    areaForm.querySelectorAll('input, select').forEach(input => {
        input.addEventListener('input', calculateArea)
        input.addEventListener('change', calculateArea)
    })
}

// FOOTER
const currentYear = document.querySelector('#current-year')

if (currentYear) {
    currentYear.textContent = new Date().getFullYear()
}
