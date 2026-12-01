
// =========================
// DATE HELPERS
// =========================

function parseDate(value) {
    if (!value) return null

    const [year, month, day] = value.split('-').map(Number)

    const date = new Date(year, month - 1, day)

    // Validate the date to prevent invalid calendar dates.
    if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
    ) {
        return null
    }

    return date
}

function getToday() {
    const today = new Date()

    return new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
    )
}

function formatNumber(value) {
    return new Intl.NumberFormat('en-US').format(value)
}

// =========================
// DATE VALIDATION
// =========================

function showAgeResult(form, message, isError = false) {
    const result = form.querySelector('.calculator-result')

    result.textContent = message
    result.classList.toggle('error', isError)
}

function validateDates(form, birthDate, targetDate) {
    if (!birthDate || !targetDate) {
        showAgeResult(form, 'Please enter valid dates.', true)
        return false
    }

    if (birthDate > targetDate) {
        showAgeResult(form, 'Date of birth cannot be after the calculation date.', true)
        return false
    }

    return true
}

// =========================
// AGE CALCULATION
// =========================

function calculateAge(birthDate, targetDate) {
    let years = targetDate.getFullYear() - birthDate.getFullYear()
    let months = targetDate.getMonth() - birthDate.getMonth()
    let days = targetDate.getDate() - birthDate.getDate()

    if (days < 0) {
        months--

        // Get the number of days in the previous month.
        const previousMonth = new Date(
            targetDate.getFullYear(),
            targetDate.getMonth(),
            0
        )

        days += previousMonth.getDate()
    }

    if (months < 0) {
        years--
        months += 12
    }

    return {
        years,
        months,
        days
    }
}

// =========================
// TOTAL DAYS CALCULATION
// =========================

function calculateTotalDays(birthDate, targetDate) {
    const millisecondsPerDay = 1000 * 60 * 60 * 24

    // Convert both dates to UTC to avoid daylight-saving-time issues.
    const birthUTC = Date.UTC(
        birthDate.getFullYear(),
        birthDate.getMonth(),
        birthDate.getDate()
    )

    const targetUTC = Date.UTC(
        targetDate.getFullYear(),
        targetDate.getMonth(),
        targetDate.getDate()
    )

    return Math.round(
        (targetUTC - birthUTC) / millisecondsPerDay
    )
}

// =========================
// RESULT FORMATTING
// =========================

function formatAge(age) {
    const parts = []

    if (age.years > 0) {
        parts.push(`${formatNumber(age.years)} ${age.years === 1 ? 'year' : 'years'}`)
    }

    if (age.months > 0) {
        parts.push(`${formatNumber(age.months)} ${age.months === 1 ? 'month' : 'months'}`)
    }

    if (age.days > 0 || parts.length === 0) {
        parts.push(`${formatNumber(age.days)} ${age.days === 1 ? 'day' : 'days'}`)
    }

    return parts.join(', ')
}

function displayAgeResult(form, age, totalDays, description) {
    const result = form.querySelector('.calculator-result')

    result.classList.remove('error')

    const ageLine = document.createElement('p')
    ageLine.className = 'age-result-main'
    ageLine.textContent = description

    const daysLine = document.createElement('p')
    daysLine.className = 'age-result-days'
    daysLine.textContent = `Total days: ${formatNumber(totalDays)}`

    result.replaceChildren(ageLine, daysLine)
}

// =========================
// CURRENT AGE CALCULATOR
// =========================

const ageForm = document.querySelector('#age-calculator-form')

if (ageForm) {
    ageForm.addEventListener('submit', event => {
        event.preventDefault()

        const birthDate = parseDate(ageForm.elements.birthDate.value)
        const today = getToday()

        if (!validateDates(ageForm, birthDate, today)) return

        const age = calculateAge(birthDate, today)
        const totalDays = calculateTotalDays(birthDate, today)

        displayAgeResult(
            ageForm,
            age,
            totalDays,
            `Your age is ${formatAge(age)}.`
        )
    })
}

// =========================
// SPECIFIC DATE AGE CALCULATOR
// =========================

const specificAgeForm = document.querySelector('#specific-age-form')

if (specificAgeForm) {
    specificAgeForm.addEventListener('submit', event => {
        event.preventDefault()

        const birthDate = parseDate(specificAgeForm.elements.birthDate.value)
        const targetDate = parseDate(specificAgeForm.elements.targetDate.value)

        if (!validateDates(specificAgeForm, birthDate, targetDate)) return

        const age = calculateAge(birthDate, targetDate)
        const totalDays = calculateTotalDays(birthDate, targetDate)

        const today = getToday()

        let description

        if (targetDate.getTime() < today.getTime()) {
            description = `Your age was ${formatAge(age)}.`
        } else if (targetDate.getTime() > today.getTime()) {
            description = `Your age will be ${formatAge(age)}.`
        } else {
            description = `Your age is ${formatAge(age)}.`
        }

        displayAgeResult(
            specificAgeForm,
            age,
            totalDays,
            description
        )
    })
}

// =========================
// CLEAR RESULTS ON INPUT
// =========================

document.querySelectorAll('.calculator-form input[type="date"]').forEach(input => {
    input.addEventListener('input', () => {
        const form = input.closest('.calculator-form')

        const result = form.querySelector('.calculator-result')

        result.textContent = ''
        result.classList.remove('error')
    })
})

// =========================
// FOOTER
// =========================

const currentYear = document.querySelector('#current-year')

if (currentYear) {
    currentYear.textContent = new Date().getFullYear()
}
