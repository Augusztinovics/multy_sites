
 // =========================
 // STOPWATCH
 // =========================

let startTime = 0
let elapsedTime = 0
let timerInterval = null
let isRunning = false
let lapCount = 0

// ELEMENTS
const display = document.querySelector('#stopwatch-display')
const startPauseButton = document.querySelector('#start-pause-button')
const lapButton = document.querySelector('#lap-button')
const resetButton = document.querySelector('#reset-button')
const lapsList = document.querySelector('#stopwatch-laps')

// FORMAT TIME
function formatTime(milliseconds) {
    const totalMilliseconds = Math.floor(milliseconds)

    const hours = Math.floor(totalMilliseconds / 3600000)
    const minutes = Math.floor((totalMilliseconds % 3600000) / 60000)
    const seconds = Math.floor((totalMilliseconds % 60000) / 1000)
    const ms = totalMilliseconds % 1000

    return (
        `${String(hours).padStart(2, '0')}:` +
        `${String(minutes).padStart(2, '0')}:` +
        `${String(seconds).padStart(2, '0')}.` +
        `${String(ms).padStart(3, '0')}`
    )
}

// UPDATE DISPLAY
function updateDisplay() {
    const currentTime = isRunning
        ? elapsedTime + (performance.now() - startTime)
        : elapsedTime

    display.textContent = formatTime(currentTime)
}

// UPDATE BUTTONS
function updateButtons() {
    startPauseButton.textContent = isRunning
        ? 'Pause'
        : elapsedTime > 0 ? 'Resume' : 'Start'

    lapButton.disabled = !isRunning
    resetButton.disabled = isRunning || elapsedTime === 0
}

// START TIMER
function startStopwatch() {
    if (isRunning) return

    startTime = performance.now()
    isRunning = true

    timerInterval = setInterval(updateDisplay, 10)

    updateButtons()
}

// PAUSE TIMER
function pauseStopwatch() {
    if (!isRunning) return

    elapsedTime += performance.now() - startTime

    isRunning = false

    clearInterval(timerInterval)
    timerInterval = null

    updateDisplay()
    updateButtons()
}

// RESET TIMER
function resetStopwatch() {
    if (isRunning) return

    elapsedTime = 0
    startTime = 0
    lapCount = 0

    display.textContent = formatTime(0)

    lapsList.innerHTML = '<li>No laps recorded yet.</li>'

    updateButtons()
}

// RECORD LAP
function recordLap() {
    if (!isRunning) return

    const currentTime =
        elapsedTime + (performance.now() - startTime)

    lapCount++

    const lapItem = document.createElement('li')

    lapItem.textContent =
        `Lap ${lapCount}: ${formatTime(currentTime)}`

    // REMOVE PLACEHOLDER
    if (lapCount === 1) {
        lapsList.innerHTML = ''
    }

    lapsList.append(lapItem)
}

// START / PAUSE BUTTON
startPauseButton.addEventListener('click', () => {
    if (isRunning) {
        pauseStopwatch()
    } else {
        startStopwatch()
    }
})

// LAP BUTTON
lapButton.addEventListener('click', recordLap)

// RESET BUTTON
resetButton.addEventListener('click', resetStopwatch)

// FOOTER
const currentYear = document.querySelector('#current-year')

if (currentYear) {
    currentYear.textContent = new Date().getFullYear()
}

// INITIAL STATE
updateDisplay()
updateButtons()
