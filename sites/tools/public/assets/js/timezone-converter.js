
// =========================
// TIME ZONE CONVERTER
// =========================

// FORMAT DATE
function formatDate(date, timezone) {
    return new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    }).format(date)
}

// FORMAT TIME
function formatTime(date, timezone) {
    return new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    }).format(date)
}

// GET TIME ZONE OFFSET
function getTimezoneOffset(date, timezone) {
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        timeZoneName: 'longOffset'
    }).formatToParts(date)

    return parts.find(part => part.type === 'timeZoneName')?.value || 'UTC'
}

// GET LOCAL DATE/TIME PARTS IN A TIME ZONE
function getZonedParts(timestamp, timezone) {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23'
    }).formatToParts(new Date(timestamp))

    return Object.fromEntries(
        parts
            .filter(part => part.type !== 'literal')
            .map(part => [part.type, Number(part.value)])
    )
}

// CONVERT LOCAL TIME TO UTC TIMESTAMP
function localTimeToTimestamp(year, month, day, hour, minute, timezone) {
    const desired = Date.UTC(year, month - 1, day, hour, minute)

    let timestamp = desired

    // Resolve the timezone offset using the browser's timezone database.
    // Repeat to account for daylight saving time transitions.
    for (let i = 0; i < 4; i++) {
        const parts = getZonedParts(timestamp, timezone)

        const represented = Date.UTC(
            parts.year,
            parts.month - 1,
            parts.day,
            parts.hour,
            parts.minute,
            parts.second
        )

        const difference = desired - represented

        if (difference === 0) {
            break
        }

        timestamp += difference
    }

    const result = getZonedParts(timestamp, timezone)

    // Reject nonexistent local times during the spring DST transition.
    if (
        result.year !== year ||
        result.month !== month ||
        result.day !== day ||
        result.hour !== hour ||
        result.minute !== minute
    ) {
        return null
    }

    return timestamp
}

// DISPLAY RESULT
function showResult(message, isError = false) {
    const result = document.querySelector('#timezone-result')

    result.textContent = message
    result.classList.toggle('error', isError)
}

// CONVERT TIME
function convertTimezone() {
    const form = document.querySelector('#timezone-form')

    const sourceTimezone = form.elements.sourceTimezone.value
    const destinationTimezone = form.elements.destinationTimezone.value
    const dateValue = form.elements.sourceDate.value
    const timeValue = form.elements.sourceTime.value

    if (!dateValue || !timeValue) {
        showResult('Please select a valid date and time.', true)
        return
    }

    const [year, month, day] = dateValue.split('-').map(Number)
    const [hour, minute] = timeValue.split(':').map(Number)

    let timestamp

    try {
        timestamp = localTimeToTimestamp(
            year,
            month,
            day,
            hour,
            minute,
            sourceTimezone
        )
    } catch (error) {
        showResult('This browser does not support the selected time zone.', true)
        return
    }

    if (timestamp === null || !Number.isFinite(timestamp)) {
        showResult(
            'This local time does not exist because of a daylight saving time change. Please choose another time.',
            true
        )
        return
    }

    const convertedDate = new Date(timestamp)

    try {
        const sourceOffset = getTimezoneOffset(convertedDate, sourceTimezone)
        const destinationOffset = getTimezoneOffset(convertedDate, destinationTimezone)

        const sourceName = sourceTimezone.replaceAll('_', ' ')
        const destinationName = destinationTimezone.replaceAll('_', ' ')

        const resultMessage = [
            `Source: ${sourceName}`,
            `${formatDate(convertedDate, sourceTimezone)}`,
            `${formatTime(convertedDate, sourceTimezone)} (${sourceOffset})`,
            '',
            `Converted: ${destinationName}`,
            `${formatDate(convertedDate, destinationTimezone)}`,
            `${formatTime(convertedDate, destinationTimezone)} (${destinationOffset})`
        ].join('\n')

        showResult(resultMessage)
    } catch (error) {
        showResult('Unable to convert the selected time zone.', true)
    }
}

// FORM SUBMISSION
const timezoneForm = document.querySelector('#timezone-form')

if (timezoneForm) {
    timezoneForm.addEventListener('submit', event => {
        event.preventDefault()
        convertTimezone()
    })

    // AUTOMATIC RECALCULATION
    timezoneForm.querySelectorAll('input, select').forEach(input => {
        input.addEventListener('input', convertTimezone)
        input.addEventListener('change', convertTimezone)
    })

    // SET TODAY AS DEFAULT DATE
    const today = new Date()

    const year = today.getFullYear()
    const month = String(today.getMonth() + 1).padStart(2, '0')
    const day = String(today.getDate()).padStart(2, '0')

    timezoneForm.elements.sourceDate.value = `${year}-${month}-${day}`

    convertTimezone()
}

// FOOTER
const currentYear = document.querySelector('#current-year')

if (currentYear) {
    currentYear.textContent = new Date().getFullYear()
}
