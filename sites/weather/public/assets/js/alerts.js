
// =========================
// WEATHER ALERTS
// =========================

const alertElements = {
    section: document.getElementById('alerts-section'),
    card: document.getElementById('alert-card'),

    severity: document.getElementById('alert-severity'),
    title: document.getElementById('alert-title'),
    description: document.getElementById('alert-description'),

    detailsButton: document.getElementById('alert-details-button'),
    details: document.getElementById('alert-details'),

    area: document.getElementById('alert-area'),
    effective: document.getElementById('alert-effective'),
    expires: document.getElementById('alert-expires'),
    instructions: document.getElementById('alert-instructions'),

    previous: document.getElementById('alert-prev'),
    next: document.getElementById('alert-next'),
    counter: document.getElementById('alert-counter')
}

let weatherAlerts = []
let selectedAlertIndex = 0


// =========================
// HELPERS
// =========================

function setAlertText(element, value) {
    if (!element) return

    element.textContent = value || 'Not available'
}


function formatAlertDate(value) {
    if (!value) return 'Not available'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return value
    }

    return date.toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short'
    })
}


// =========================
// UPDATE ALERTS
// =========================

function updateWeatherAlerts(alerts) {
    weatherAlerts = Array.isArray(alerts) ? alerts : []
    selectedAlertIndex = 0

    if (weatherAlerts.length === 0) {
        alertElements.section.hidden = true
        return
    }

    alertElements.section.hidden = false

    displaySelectedAlert()
}


// =========================
// DISPLAY SELECTED ALERT
// =========================

function displaySelectedAlert() {
    const alert = weatherAlerts[selectedAlertIndex]

    if (!alert) return

    const severity = String(alert.severity || 'Unknown')
        .toLowerCase()

    // Severity
    setAlertText(
        alertElements.severity,
        alert.severity || 'Unknown'
    )

    // Title and description
    setAlertText(
        alertElements.title,
        alert.headline || alert.event || 'Weather alert'
    )

    setAlertText(
        alertElements.description,
        alert.desc || alert.note || 'No additional description available.'
    )

    // Additional details
    setAlertText(
        alertElements.area,
        alert.areas || 'Not specified'
    )

    setAlertText(
        alertElements.effective,
        formatAlertDate(alert.effective)
    )

    setAlertText(
        alertElements.expires,
        formatAlertDate(alert.expires)
    )

    setAlertText(
        alertElements.instructions,
        alert.instruction || 'No special instructions provided.'
    )

    // Store severity for styling.
    alertElements.card.dataset.severity = severity

    // Reset expanded details when changing alerts.
    alertElements.details.hidden = true
    alertElements.detailsButton.setAttribute('aria-expanded', 'false')
    alertElements.detailsButton.textContent = 'View details'

    // Navigation
    alertElements.counter.textContent =
        `${selectedAlertIndex + 1} / ${weatherAlerts.length}`

    alertElements.previous.disabled = selectedAlertIndex === 0
    alertElements.next.disabled =
        selectedAlertIndex === weatherAlerts.length - 1
}


// =========================
// NAVIGATION
// =========================

function showPreviousAlert() {
    if (selectedAlertIndex <= 0) return

    selectedAlertIndex--

    displaySelectedAlert()
}


function showNextAlert() {
    if (selectedAlertIndex >= weatherAlerts.length - 1) return

    selectedAlertIndex++

    displaySelectedAlert()
}


// =========================
// DETAILS TOGGLE
// =========================

function toggleAlertDetails() {
    const isExpanded =
        alertElements.detailsButton.getAttribute('aria-expanded') === 'true'

    alertElements.details.hidden = isExpanded

    alertElements.detailsButton.setAttribute(
        'aria-expanded',
        String(!isExpanded)
    )

    alertElements.detailsButton.textContent =
        isExpanded ? 'View details' : 'Hide details'
}


// =========================
// INITIALIZATION
// =========================

alertElements.previous.addEventListener('click', showPreviousAlert)
alertElements.next.addEventListener('click', showNextAlert)

alertElements.detailsButton.addEventListener(
    'click',
    toggleAlertDetails
)

// Expose the update function for app.js.
window.updateWeatherAlerts = updateWeatherAlerts
