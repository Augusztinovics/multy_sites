
// =========================
// NUMBER FORMATTING
// =========================

function formatResult(value) {

    return new Intl.NumberFormat('en-US', {
        maximumFractionDigits: 10
    }).format(value)

}


// =========================
// RESULT HANDLING
// =========================

function showResult(form, message, isError = false) {

    const result = form.querySelector('.calculator-result')

    result.textContent = message

    result.classList.toggle('error', isError)

}

function showCalculation(form, result, message) {
    if (!Number.isFinite(result)) {
        showResult(form, 'The result is too large to calculate.', true)
        return
    }

    showResult(form, message)
}


// =========================
// INPUT VALIDATION
// =========================

function getInput(form, name) {
    const input = form.elements[name]
    const value = input.value.trim()

    if (value === '') return null

    const number = Number(value)

    if (!Number.isFinite(number)) return null

    return number
}


// =========================
// CALCULATIONS
// =========================

// 1. What is X% of Y?

function calculatePercentageOf(form) {

    const percentage = getInput(form, 'percentage')
    const number = getInput(form, 'number')

    if (percentage === null || number === null) {
        showResult(form, 'Please enter valid numbers.', true)
        return
    }

    const result = (percentage / 100) * number

    showCalculation(
        form,
        result,
        `${formatResult(percentage)}% of ${formatResult(number)} = ${formatResult(result)}`
    )

}


// 2. X is what percentage of Y?

function calculateWhatPercentage(form) {

    const part = getInput(form, 'part')
    const whole = getInput(form, 'whole')

    if (part === null || whole === null) {
        showResult(form, 'Please enter valid numbers.', true)
        return
    }

    if (whole === 0) {
        showResult(form, 'The whole value cannot be zero.', true)
        return
    }

    const result = (part / whole) * 100

    showCalculation(
        form,
        result,
        `${formatResult(part)} is ${formatResult(result)}% of ${formatResult(whole)}`
    )

}


// 3. Percentage Increase

function calculatePercentageIncrease(form) {

    const original = getInput(form, 'original')
    const newValue = getInput(form, 'new')

    if (original === null || newValue === null) {
        showResult(form, 'Please enter valid numbers.', true)
        return
    }

    if (original === 0) {
        showResult(form, 'The original value cannot be zero.', true)
        return
    }

    const result = ((newValue - original) / Math.abs(original)) * 100

    if (result < 0) {

        showCalculation(
            form,
            result,
            `The value decreased by ${formatResult(Math.abs(result))}%.`
        )

        return

    }

    showCalculation(
        form,
        result,
        `Percentage increase: ${formatResult(result)}%.`
    )

}


// 4. Percentage Decrease

function calculatePercentageDecrease(form) {

    const original = getInput(form, 'original')
    const newValue = getInput(form, 'new')

    if (original === null || newValue === null) {
        showResult(form, 'Please enter valid numbers.', true)
        return
    }

    if (original === 0) {
        showResult(form, 'The original value cannot be zero.', true)
        return
    }

    const result = ((original - newValue) / Math.abs(original)) * 100

    if (result < 0) {

        showCalculation(
            form,
            result,
            `The value increased by ${formatResult(Math.abs(result))}%.`
        )

        return

    }

    showCalculation(
        form,
        result,
        `Percentage decrease: ${formatResult(result)}%.`
    )

}


// =========================
// FORM HANDLERS
// =========================

const calculators = {

    'percentage-of': calculatePercentageOf,

    'what-percentage': calculateWhatPercentage,

    'percentage-increase': calculatePercentageIncrease,

    'percentage-decrease': calculatePercentageDecrease

}


document.querySelectorAll('.calculator-form').forEach(form => {

    form.addEventListener('submit', event => {

        event.preventDefault()

        const calculatorType = form.dataset.calculator
        const calculate = calculators[calculatorType]

        if (!calculate) {
            showResult(form, 'Calculator not found.', true)
            return
        }

        calculate(form)

    })

    document.querySelectorAll('.calculator-form').forEach(form => {
        form.querySelectorAll('input').forEach(input => {
            input.addEventListener('input', () => {
                const result = form.querySelector('.calculator-result')

                result.textContent = ''
                result.classList.remove('error')
            })
        })
    })

})


// =========================
// FOOTER
// =========================

const currentYear = document.querySelector('#current-year')

if (currentYear) {
    currentYear.textContent = new Date().getFullYear()
}
