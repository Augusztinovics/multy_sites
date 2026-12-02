
// =========================
// DATE DIFFERENCE CALCULATOR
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
    const result = document.querySelector('#date-difference-result')

    result.textContent = message
    result.classList.toggle('error', isError)
}

// PARSE DATE
function parseDate(value) {
    if (!value) return null

    const [year, month, day] = value.split('-').map(Number)

    const date = new Date(year, month - 1, day)

    if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
    ) {
        return null
    }

    return date
}

// GET DAYS BETWEEN DATES
function getTotalDays(startDate, endDate) {
    const startUTC = Date.UTC(
        startDate.getFullYear(),
        startDate.getMonth(),
        startDate.getDate()
    )

    const endUTC = Date.UTC(
        endDate.getFullYear(),
        endDate.getMonth(),
        endDate.getDate()
    )

    return Math.round((endUTC - startUTC) / 86400000)
}

// ADD MONTHS WITHOUT OVERFLOW
function addMonths(date, amount) {
    const result = new Date(date)
    const originalDay = result.getDate()

    result.setDate(1)
    result.setMonth(result.getMonth() + amount)

    const lastDay = new Date(
        result.getFullYear(),
        result.getMonth() + 1,
        0
    ).getDate()

    result.setDate(Math.min(originalDay, lastDay))

    return result
}

// CALCULATE CALENDAR DIFFERENCE
function getCalendarDifference(startDate, endDate) {
    let years = endDate.getFullYear() - startDate.getFullYear()

    let currentDate = addMonths(startDate, years * 12)

    if (currentDate > endDate) {
        years--
        currentDate = addMonths(startDate, years * 12)
    }

    let months =
        (endDate.getFullYear() - currentDate.getFullYear()) * 12 +
        endDate.getMonth() - currentDate.getMonth()

    let nextDate = addMonths(currentDate, months)

    if (nextDate > endDate) {
        months--
        nextDate = addMonths(currentDate, months)
    }

    const days = getTotalDays(nextDate, endDate)

    return { years, months, days }
}

// CALCULATE DIFFERENCE
function calculateDifference() {
    const form = document.querySelector('#date-difference-form')

    const startDate = parseDate(form.elements.startDate.value)
    const endDate = parseDate(form.elements.endDate.value)

    if (!startDate || !endDate) {
        showResult('Please select two valid dates.', true)
        return
    }

    let firstDate = startDate
    let lastDate = endDate

    if (firstDate > lastDate) {
        firstDate = endDate
        lastDate = startDate
    }

    const totalDays = getTotalDays(firstDate, lastDate)

    const weeks = Math.floor(totalDays / 7)
    const remainingDays = totalDays % 7

    const difference = getCalendarDifference(firstDate, lastDate)

    const yearText = difference.years === 1 ? 'year' : 'years'
    const monthText = difference.months === 1 ? 'month' : 'months'
    const dayText = difference.days === 1 ? 'day' : 'days'

    const weekText = weeks === 1 ? 'week' : 'weeks'

    const message = [
        `From ${formatDate(firstDate)} to ${formatDate(lastDate)}:`,
        `${difference.years} ${yearText}, ${difference.months} ${monthText}, ${difference.days} ${dayText}.`,
        `Total: ${totalDays.toLocaleString('en-US')} days.`,
        `Total: ${weeks.toLocaleString('en-US')} ${weekText} and ${remainingDays} ${remainingDays === 1 ? 'day' : 'days'}.`
    ].join('\n')

    showResult(message)
}

// FORM SUBMISSION
const dateDifferenceForm = document.querySelector('#date-difference-form')

if (dateDifferenceForm) {
    dateDifferenceForm.addEventListener('submit', event => {
        event.preventDefault()
        calculateDifference()
    })

    // AUTOMATIC RECALCULATION
    dateDifferenceForm.querySelectorAll('input').forEach(input => {
        input.addEventListener('input', calculateDifference)
        input.addEventListener('change', calculateDifference)
    })

    // DEFAULT DATES: TODAY AND ONE WEEK LATER
    const today = new Date()

    const nextWeek = new Date(today)
    nextWeek.setDate(nextWeek.getDate() + 7)

    function toInputDate(date) {
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')

        return `${year}-${month}-${day}`
    }

    dateDifferenceForm.elements.startDate.value = toInputDate(today)
    dateDifferenceForm.elements.endDate.value = toInputDate(nextWeek)

    calculateDifference()
}

// FOOTER
const currentYear = document.querySelector('#current-year')

if (currentYear) {
    currentYear.textContent = new Date().getFullYear()
}
