
 // =========================
 // COUNTDOWN TIMER
 // =========================

const STORAGE_KEY = 'onlineToolsCountdown'

let countdownInterval = null

// DISPLAY RESULT
function showResult(message) {
    document.querySelector('#countdown-result').textContent = message
}

// SHOW FINISHED POPUP
function showFinishedPopup() {
    const popup = document.querySelector('#countdown-popup')

    popup.hidden = false

    document.querySelector('#close-countdown-popup').focus()
}

// CLOSE FINISHED POPUP
function closeFinishedPopup() {
    document.querySelector('#countdown-popup').hidden = true
}

// FORMAT NUMBER
function formatNumber(number) {
    return String(number).padStart(2, '0')
}

// FORMAT ELAPSED TIME
function formatElapsedTime(totalSeconds) {
    const days = Math.floor(totalSeconds / 86400)
    const hours = Math.floor((totalSeconds % 86400) / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const seconds = totalSeconds % 60

    return `${days} days, ${hours} hours, ${minutes} minutes and ${seconds} seconds`
}

// DISPLAY COUNTDOWN BLOCKS
function displayCountdown(days, hours, minutes, seconds) {
    const result = document.querySelector('#countdown-result')

    result.innerHTML = `
        <div class="countdown-unit">
            <span class="countdown-number">${days}</span>
            <span class="countdown-label">Days</span>
        </div>

        <div class="countdown-unit">
            <span class="countdown-number">${formatNumber(hours)}</span>
            <span class="countdown-label">Hours</span>
        </div>

        <div class="countdown-unit">
            <span class="countdown-number">${formatNumber(minutes)}</span>
            <span class="countdown-label">Minutes</span>
        </div>

        <div class="countdown-unit">
            <span class="countdown-number">${formatNumber(seconds)}</span>
            <span class="countdown-label">Seconds</span>
        </div>
    `
}

// UPDATE COUNTDOWN
function updateCountdown(targetTime, showPopup = true) {
    const difference = targetTime - Date.now()

    // EVENT HAS PASSED
    if (difference <= 0) {
        if (countdownInterval !== null) {
            clearInterval(countdownInterval)
            countdownInterval = null
        }

        const elapsedSeconds = Math.floor(
            (Date.now() - targetTime) / 1000
        )

        showResult(
            `Event passed ${formatElapsedTime(elapsedSeconds)} ago.`
        )

        localStorage.removeItem(STORAGE_KEY)

        if (showPopup) {
            showFinishedPopup()
        }

        return
    }

    const totalSeconds = Math.floor(difference / 1000)

    const days = Math.floor(totalSeconds / 86400)
    const hours = Math.floor((totalSeconds % 86400) / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const seconds = totalSeconds % 60

    displayCountdown(days, hours, minutes, seconds)
}

// PREFILL INPUTS FROM SAVED DATE
function prefillInputs(targetTime) {
    const targetDate = new Date(targetTime)

    const year = targetDate.getFullYear()
    const month = String(targetDate.getMonth() + 1).padStart(2, '0')
    const day = String(targetDate.getDate()).padStart(2, '0')

    const hours = String(targetDate.getHours()).padStart(2, '0')
    const minutes = String(targetDate.getMinutes()).padStart(2, '0')

    const form = document.querySelector('#countdown-form')

    form.elements.targetDate.value = `${year}-${month}-${day}`
    form.elements.targetTime.value = `${hours}:${minutes}`
}

// START COUNTDOWN
function startCountdown() {
    const form = document.querySelector('#countdown-form')

    const dateValue = form.elements.targetDate.value
    const timeValue = form.elements.targetTime.value

    if (!dateValue || !timeValue) {
        showResult('Please select a valid date and time.')
        return
    }

    const [year, month, day] = dateValue.split('-').map(Number)
    const [hours, minutes] = timeValue.split(':').map(Number)

    const targetDate = new Date(
        year,
        month - 1,
        day,
        hours,
        minutes,
        0,
        0
    )

    // VALIDATE DATE AND TIME
    if (
        targetDate.getFullYear() !== year ||
        targetDate.getMonth() !== month - 1 ||
        targetDate.getDate() !== day ||
        targetDate.getHours() !== hours ||
        targetDate.getMinutes() !== minutes
    ) {
        showResult('Please select a valid date and time.')
        return
    }

    const targetTime = targetDate.getTime()

    if (targetTime <= Date.now()) {
        showResult('Please select a future date and time.')
        return
    }

    // STOP PREVIOUS COUNTDOWN
    if (countdownInterval !== null) {
        clearInterval(countdownInterval)
        countdownInterval = null
    }

    // CLOSE ANY OLD POPUP
    closeFinishedPopup()

    // SAVE NEW COUNTDOWN
    localStorage.setItem(STORAGE_KEY, String(targetTime))

    // START NEW COUNTDOWN
    updateCountdown(targetTime)

    countdownInterval = setInterval(() => {
        updateCountdown(targetTime)
    }, 1000)
}

// CLEAR COUNTDOWN
function clearCountdown() {
    if (countdownInterval !== null) {
        clearInterval(countdownInterval)
        countdownInterval = null
    }

    localStorage.removeItem(STORAGE_KEY)

    closeFinishedPopup()

    showResult('Countdown cleared. Select a new date and time.')
}

// RESTORE COUNTDOWN
function restoreCountdown() {
    const savedTime = localStorage.getItem(STORAGE_KEY)

    if (!savedTime) {
        return
    }

    const targetTime = Number(savedTime)

    if (!Number.isFinite(targetTime) || targetTime <= 0) {
        localStorage.removeItem(STORAGE_KEY)
        return
    }

    // RESTORE SELECTED DATE AND TIME
    prefillInputs(targetTime)

    // SHOW CURRENT COUNTDOWN OR ELAPSED TIME
    // Do not show popup if the event passed while the page was closed.
    updateCountdown(targetTime, false)

    // START INTERVAL ONLY IF STILL ACTIVE
    if (targetTime > Date.now()) {
        countdownInterval = setInterval(() => {
            updateCountdown(targetTime)
        }, 1000)
    }
}

// FORM SUBMISSION
const countdownForm = document.querySelector('#countdown-form')

if (countdownForm) {
    countdownForm.addEventListener('submit', event => {
        event.preventDefault()
        startCountdown()
    })
}

// CLEAR BUTTON
const clearButton = document.querySelector('#clear-countdown')

if (clearButton) {
    clearButton.addEventListener('click', clearCountdown)
}

// CLOSE POPUP BUTTON
const closePopupButton = document.querySelector('#close-countdown-popup')

if (closePopupButton) {
    closePopupButton.addEventListener('click', closeFinishedPopup)
}

// CLOSE POPUP WITH ESCAPE
document.addEventListener('keydown', event => {
    const popup = document.querySelector('#countdown-popup')

    if (event.key === 'Escape' && !popup.hidden) {
        closeFinishedPopup()
    }
})

// RESTORE ON PAGE LOAD
restoreCountdown()

// FOOTER
const currentYear = document.querySelector('#current-year')

if (currentYear) {
    currentYear.textContent = new Date().getFullYear()
}
