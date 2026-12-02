
// =========================
// DATE CALCULATOR
// =========================

// FORMAT DATE
function formatDate(date) {
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    }).format(date)
}

// DISPLAY RESULT
function showResult(message, isError = false) {
    const result = document.querySelector('#date-calculator-result')

    result.textContent = message
    result.classList.toggle('error', isError)
}

// ADD DAYS
function addDays(date, amount) {
    const result = new Date(date)

    result.setDate(result.getDate() + amount)

    return result
}

// ADD MONTHS
function addMonths(date, amount) {
    const result = new Date(date)
    const originalDay = result.getDate()

    // Move to the first day of the target month
    result.setDate(1)
    result.setMonth(result.getMonth() + amount)

    // Find the last valid day of the target month
    const lastDay = new Date(
        result.getFullYear(),
        result.getMonth() + 1,
        0
    ).getDate()

    // Restore the original day, or use the month's last day
    result.setDate(Math.min(originalDay, lastDay))

    return result
}

// ADD YEARS
function addYears(date, amount) {
    return addMonths(date, amount * 12)
}

// CALCULATE DATE
function calculateDate() {
    const form = document.querySelector('#date-calculator-form')

    const startDateValue = form.elements.startDate.value
    const operation = form.elements.operation.value
    const amountValue = form.elements.amount.value
    const unit = form.elements.unit.value

    if (!startDateValue) {
        showResult('Please select a starting date.', true)
        return
    }

    const amount = Number(amountValue)

    if (
        amountValue.trim() === '' ||
        !Number.isSafeInteger(amount) ||
        amount < 0
    ) {
        showResult('Please enter a valid non-negative whole number.', true)
        return
    }

    // Parse date as local time to avoid timezone shifts
    const [year, month, day] = startDateValue.split('-').map(Number)

    const startDate = new Date(year, month - 1, day)

    // Validate the selected date
    if (
        startDate.getFullYear() !== year ||
        startDate.getMonth() !== month - 1 ||
        startDate.getDate() !== day
    ) {
        showResult('Please select a valid date.', true)
        return
    }

    const direction = operation === 'subtract' ? -1 : 1
    const adjustedAmount = amount * direction

    let resultDate

    switch (unit) {
        case 'days':
            resultDate = addDays(startDate, adjustedAmount)
            break

        case 'weeks':
            resultDate = addDays(startDate, adjustedAmount * 7)
            break

        case 'months':
            resultDate = addMonths(startDate, adjustedAmount)
            break

        case 'years':
            resultDate = addYears(startDate, adjustedAmount)
            break

        default:
            showResult('Please select a valid time unit.', true)
            return
    }

    if (!Number.isFinite(resultDate.getTime())) {
        showResult('The resulting date is outside the supported range.', true)
        return
    }

    const weekday = new Intl.DateTimeFormat('en-US', {
        weekday: 'long'
    }).format(resultDate)

    const message =
        `Result: ${formatDate(resultDate)} (${weekday})`

    showResult(message)
}

// FORM SUBMISSION
const dateCalculatorForm = document.querySelector('#date-calculator-form')

if (dateCalculatorForm) {
    dateCalculatorForm.addEventListener('submit', event => {
        event.preventDefault()
        calculateDate()
    })
}

// AUTOMATIC RECALCULATION
if (dateCalculatorForm) {
    dateCalculatorForm.querySelectorAll('input, select').forEach(input => {
        input.addEventListener('input', calculateDate)
        input.addEventListener('change', calculateDate)
    })

    // Set today's date as the default
    const startDateInput = dateCalculatorForm.elements.startDate

    const today = new Date()
    const year = today.getFullYear()
    const month = String(today.getMonth() + 1).padStart(2, '0')
    const day = String(today.getDate()).padStart(2, '0')

    startDateInput.value = `${year}-${month}-${day}`
    calculateDate()
}

// FOOTER
const currentYear = document.querySelector('#current-year')

if (currentYear) {
    currentYear.textContent = new Date().getFullYear()
}
