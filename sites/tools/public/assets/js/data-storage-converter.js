
// =========================
// DATA STORAGE UNITS
// =========================
// All factors represent bits.
// Decimal units use powers of 1000.
// Binary units use powers of 1024.

const dataStorageUnits = {
    bit: {
        name: 'Bits',
        symbol: 'b',
        factor: 1
    },
    byte: {
        name: 'Bytes',
        symbol: 'B',
        factor: 8
    },
    kb: {
        name: 'Kilobytes',
        symbol: 'KB',
        factor: 8000
    },
    mb: {
        name: 'Megabytes',
        symbol: 'MB',
        factor: 8000000
    },
    gb: {
        name: 'Gigabytes',
        symbol: 'GB',
        factor: 8000000000
    },
    tb: {
        name: 'Terabytes',
        symbol: 'TB',
        factor: 8000000000000
    },
    kib: {
        name: 'Kibibytes',
        symbol: 'KiB',
        factor: 8192
    },
    mib: {
        name: 'Mebibytes',
        symbol: 'MiB',
        factor: 8388608
    },
    gib: {
        name: 'Gibibytes',
        symbol: 'GiB',
        factor: 8589934592
    },
    tib: {
        name: 'Tebibytes',
        symbol: 'TiB',
        factor: 8796093022208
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
    const result = document.querySelector('#data-storage-result')

    result.textContent = message
    result.classList.toggle('error', isError)
}

// CALCULATE
function calculateDataStorage() {
    const form = document.querySelector('#data-storage-converter-form')

    const valueInput = form.elements.value
    const value = Number(valueInput.value)

    const fromUnit = form.elements.from.value
    const toUnit = form.elements.to.value

    if (valueInput.value.trim() === '' || !Number.isFinite(value)) {
        showResult('Please enter a valid data storage amount.', true)
        return
    }

    if (!dataStorageUnits[fromUnit] || !dataStorageUnits[toUnit]) {
        showResult('Please select valid data storage units.', true)
        return
    }

    // Convert to bits
    const valueInBits = value * dataStorageUnits[fromUnit].factor

    // Convert from bits to target unit
    const convertedValue = valueInBits / dataStorageUnits[toUnit].factor

    if (!Number.isFinite(convertedValue)) {
        showResult('The result is too large to calculate.', true)
        return
    }

    const message =
        `${formatResult(value)} ${dataStorageUnits[fromUnit].symbol} = ` +
        `${formatResult(convertedValue)} ${dataStorageUnits[toUnit].symbol}`

    showResult(message)
}

// FORM SUBMISSION
const dataStorageForm = document.querySelector('#data-storage-converter-form')

if (dataStorageForm) {
    dataStorageForm.addEventListener('submit', event => {
        event.preventDefault()
        calculateDataStorage()
    })
}

// SWAP UNITS
const swapButton = document.querySelector('#swap-units')

if (swapButton) {
    swapButton.addEventListener('click', () => {
        const fromSelect = document.querySelector('#data-storage-from')
        const toSelect = document.querySelector('#data-storage-to')

        const previousFrom = fromSelect.value

        fromSelect.value = toSelect.value
        toSelect.value = previousFrom

        calculateDataStorage()
    })
}

// AUTOMATIC RECALCULATION
if (dataStorageForm) {
    dataStorageForm.querySelectorAll('input, select').forEach(input => {
        input.addEventListener('input', calculateDataStorage)
        input.addEventListener('change', calculateDataStorage)
    })
}

// FOOTER
const currentYear = document.querySelector('#current-year')

if (currentYear) {
    currentYear.textContent = new Date().getFullYear()
}
