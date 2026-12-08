
// =========================
// CONFIGURATION
// =========================

const DEFAULT_LOCATION = 'Subotica'
let weatherData = null
let selectedDayIndex = null


// =========================
// DOM ELEMENTS
// =========================

const elements = {
    appMessage: document.getElementById('app-message'),

    locationName: document.getElementById('location-name'),
    locationDate: document.getElementById('location-date'),
    locationCountry: document.getElementById('location-country'),

    currentTemperature: document.getElementById('current-temperature'),
    currentCondition: document.getElementById('current-condition'),
    feelsLike: document.getElementById('feels-like'),
    currentWeatherImage: document.getElementById('current-weather-image'),
    currentWeatherPlaceholder: document.getElementById('current-weather-placeholder'),

    todayHigh: document.getElementById('today-high'),
    todayLow: document.getElementById('today-low'),
    lastUpdated: document.getElementById('last-updated'),

    wind: document.getElementById('detail-wind'),
    windDirection: document.getElementById('detail-wind-direction'),
    humidity: document.getElementById('detail-humidity'),
    pressure: document.getElementById('detail-pressure'),
    visibility: document.getElementById('detail-visibility'),
    uv: document.getElementById('detail-uv'),
    uvDescription: document.getElementById('detail-uv-description'),
    precipitation: document.getElementById('detail-precipitation'),

    currentYear: document.getElementById('current-year')
}


// =========================
// HELPERS
// =========================

function showMessage(message) {
    elements.appMessage.textContent = message
    elements.appMessage.hidden = false
}


function hideMessage() {
    elements.appMessage.textContent = ''
    elements.appMessage.hidden = true
}


function formatDate(dateString) {
    const date = new Date(dateString.replace(' ', 'T'))

    return date.toLocaleDateString(undefined, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    })
}


function getUvDescription(value) {

    if (value <= 2) return 'Low'
    if (value <= 5) return 'Moderate'
    if (value <= 7) return 'High'
    if (value <= 10) return 'Very high'

    return 'Extreme'
}


function formatHour(dateString) {

    const date = new Date(dateString.replace(' ', 'T'))

    return date.toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit'
    })

}


function formatForecastDay(dateString, index) {

    if (index === 0) return 'Today'
    if (index === 1) return 'Tomorrow'

    const date = new Date(`${dateString}T12:00:00`)

    return date.toLocaleDateString(undefined, {
        weekday: 'long'
    })

}




// =========================
// LOAD WEATHER DATA
// =========================

async function loadWeather(location = DEFAULT_LOCATION) {

    showMessage('Loading weather data...')

    try {

        const response = await fetch(
            `/api/weather/forecast?q=${encodeURIComponent(location)}`
        )

        const data = await response.json()

        if (!response.ok) {
            throw new Error(data.error || 'Unable to load weather data')
        }

        updateDashboard(data)

        hideMessage()

    } catch (error) {

        console.error('Weather loading error:', error)

        showMessage(
            error.message || 'Something went wrong while loading weather data.'
        )

    }

}


// =========================
// UPDATE DASHBOARD
// =========================

function updateDashboard(data) {

    weatherData = data
    selectedDayIndex = null

    const location = data.location
    const current = data.current
    const today = data.forecast.forecastday[0].day

    // Location

    elements.locationName.textContent = location.name
    elements.locationCountry.textContent =
        `${location.region}, ${location.country}`

    elements.locationDate.textContent = formatDate(location.localtime)

    // Current weather

    elements.currentTemperature.textContent =
        `${Math.round(current.temp_c)}°C`

    elements.currentCondition.textContent =
        current.condition.text

    elements.feelsLike.textContent =
        `Feels like ${Math.round(current.feelslike_c)}°C`

    // Weather icon

    elements.currentWeatherImage.src =
        `https:${current.condition.icon}`

    elements.currentWeatherImage.alt =
        current.condition.text

    elements.currentWeatherImage.hidden = false
    elements.currentWeatherPlaceholder.hidden = true

    // Today's forecast

    elements.todayHigh.textContent =
        `${Math.round(today.maxtemp_c)}°`

    elements.todayLow.textContent =
        `${Math.round(today.mintemp_c)}°`

    elements.lastUpdated.textContent =
        current.last_updated

    // Weather details

    elements.wind.textContent =
        `${current.wind_kph} km/h`

    elements.windDirection.textContent =
        current.wind_dir

    elements.humidity.textContent =
        `${current.humidity}%`

    elements.pressure.textContent =
        `${current.pressure_mb} mb`

    elements.visibility.textContent =
        `${current.vis_km} km`

    elements.uv.textContent =
        current.uv

    elements.uvDescription.textContent =
        getUvDescription(current.uv)

    elements.precipitation.textContent =
        `${current.precip_mm} mm`

    updateHourlyForecast(data.forecast.forecastday)
    updateDailyForecast(data.forecast.forecastday)

    document.getElementById('return-current-weather').hidden = true

    updateDailyCardSelection()
}



function updateHourlyForecast(forecastDays, selectedIndex = null) {

    const hourlyContainer = document.getElementById('hourly-forecast')
    const now = new Date()

    let hourlyData

    if (selectedIndex === null) {

        hourlyData = forecastDays
            .flatMap(day => day.hour)
            .filter(hour =>
                new Date(hour.time.replace(' ', 'T')) >= now
            )
            .slice(0, 24)

    } else {

        hourlyData = forecastDays[selectedIndex].hour

        if (selectedIndex === 0) {
            hourlyData = hourlyData.filter(hour =>
                new Date(hour.time.replace(' ', 'T')) >= now
            )
        }

    }

    hourlyContainer.innerHTML = ''

    hourlyData.forEach(hour => {

        const card = document.createElement('article')
        card.className = 'hourly-item'

        card.innerHTML = `
            <span class="hourly-time">
                ${formatHour(hour.time)}
            </span>

            <img
                class="hourly-icon"
                src="https:${hour.condition.icon}"
                alt="${hour.condition.text}"
            >

            <span class="hourly-temperature">
                ${Math.round(hour.temp_c)}°
            </span>

            <span class="hourly-rain">
                ${hour.chance_of_rain}%
            </span>
        `

        hourlyContainer.appendChild(card)

    })

}




function updateDailyForecast(forecastDays) {

    const dailyContainer = document.getElementById('daily-forecast')

    dailyContainer.innerHTML = ''

    forecastDays.forEach((forecast, index) => {

        const day = forecast.day

        const card = document.createElement('article')
        card.className = 'daily-card'
        card.dataset.index = index
        card.tabIndex = 0
        card.setAttribute('role', 'button')
        card.setAttribute('aria-pressed', 'false')

        card.innerHTML = `
            <h3 class="daily-day">
                ${formatForecastDay(forecast.date, index)}
            </h3>

            <img
                class="daily-icon"
                src="https:${day.condition.icon}"
                alt="${day.condition.text}"
            >

            <p class="daily-condition">
                ${day.condition.text}
            </p>

            <div class="daily-temperatures">
                <span class="daily-max">
                    ${Math.round(day.maxtemp_c)}°
                </span>

                <span class="daily-min">
                    ${Math.round(day.mintemp_c)}°
                </span>
            </div>

            <p class="daily-average">
                Average: ${Math.round(day.avgtemp_c)}°
            </p>

            <p class="daily-rain">
                💧 ${day.daily_chance_of_rain}%
            </p>
        `

        card.addEventListener('click', () => {
            showSelectedDay(index)
        })

        card.addEventListener('keydown', event => {

            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                showSelectedDay(index)
            }

        })

        dailyContainer.appendChild(card)

    })

    updateDailyNavigation()

}



function updateDailyCardSelection() {

    const activeIndex = selectedDayIndex === null
        ? 0
        : selectedDayIndex

    document.querySelectorAll('.daily-card').forEach(card => {

        const index = Number(card.dataset.index)
        const selected = index === selectedDayIndex

        card.classList.toggle('is-selected', selected)
        card.classList.toggle('is-active', index === activeIndex)

        card.setAttribute('aria-pressed', String(selected))

    })

}

function updateDailyNavigation() {

    const container = document.getElementById('daily-forecast')
    const previousButton = document.getElementById('daily-prev')
    const nextButton = document.getElementById('daily-next')

    const isMobile = window.matchMedia('(max-width: 600px)').matches

    const cards = container.querySelectorAll('.daily-card')

    if (cards.length <= 1) {
        previousButton.hidden = true
        nextButton.hidden = true
        return
    }

    // On mobile, arrows navigate between individual cards.
    // On desktop, show them only if all cards do not fit.

    const needsNavigation =
        isMobile || container.scrollWidth > container.clientWidth + 2

    previousButton.hidden = !needsNavigation
    nextButton.hidden = !needsNavigation

    if (!needsNavigation) return

    if (isMobile) {

        updateDailyCardSelection()

    }

}


function navigateDailyForecast(direction) {

    const cards = document.querySelectorAll('.daily-card')

    if (!cards.length) return

    const isMobile = window.matchMedia('(max-width: 600px)').matches

    if (isMobile) {

        let currentIndex = selectedDayIndex === null
        ? 0
        : selectedDayIndex

        let nextIndex = currentIndex + direction

        if (nextIndex < 0) nextIndex = cards.length - 1
        if (nextIndex >= cards.length) nextIndex = 0

        showSelectedDay(nextIndex)

    } else {

        const container = document.getElementById('daily-forecast')

        const cardWidth = cards[0].getBoundingClientRect().width
        const gap = parseFloat(getComputedStyle(container).columnGap) || 0

        container.scrollBy({
            left: direction * (cardWidth + gap),
            behavior: 'smooth'
        })

    }

}


function showSelectedDay(index) {

    const forecastDays = weatherData.forecast.forecastday
    const forecast = forecastDays[index]
    const day = forecast.day

    selectedDayIndex = index

    // Selected date

    const selectedDate = new Date(`${forecast.date}T12:00:00`)

    elements.locationDate.textContent =
        selectedDate.toLocaleDateString(undefined, {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        })

    // Main weather panel

    elements.currentTemperature.textContent =
        `${Math.round(day.avgtemp_c)}°C`

    elements.currentCondition.textContent =
        day.condition.text

    elements.feelsLike.textContent =
        `High ${Math.round(day.maxtemp_c)}° · Low ${Math.round(day.mintemp_c)}°`

    elements.currentWeatherImage.src =
        `https:${day.condition.icon}`

    elements.currentWeatherImage.alt =
        day.condition.text

    elements.currentWeatherImage.hidden = false
    elements.currentWeatherPlaceholder.hidden = true

    elements.todayHigh.textContent =
        `${Math.round(day.maxtemp_c)}°`

    elements.todayLow.textContent =
        `${Math.round(day.mintemp_c)}°`

    elements.lastUpdated.textContent = 'Daily forecast'

    // Daily weather details

    elements.wind.textContent =
        `${day.maxwind_kph} km/h`

    elements.windDirection.textContent = '—'

    elements.humidity.textContent =
        `${Math.round(day.avghumidity)}%`

    elements.pressure.textContent = '—'
    elements.visibility.textContent = '—'

    elements.uv.textContent = day.uv
    elements.uvDescription.textContent =
        getUvDescription(day.uv)

    elements.precipitation.textContent =
        `${day.totalprecip_mm} mm`

    // Selected day's hourly forecast

    updateHourlyForecast(forecastDays, index)

    // Highlight selected card

    updateDailyCardSelection()

    // Show return button

    document.getElementById('return-current-weather').hidden = false

}


function showCurrentWeather() {

    if (!weatherData) return

    selectedDayIndex = null

    // Restore the original current conditions

    updateDashboard(weatherData)

    document.getElementById('return-current-weather').hidden = true

    updateDailyCardSelection()

}

// =========================
// INITIALIZATION
// =========================

function init() {

    elements.currentYear.textContent = new Date().getFullYear()

    loadWeather()

}

document.getElementById('daily-prev').addEventListener('click', () => {
    navigateDailyForecast(-1)
})

document.getElementById('daily-next').addEventListener('click', () => {
    navigateDailyForecast(1)
})

window.addEventListener('resize', updateDailyNavigation)

const returnButton = document.createElement('button')

returnButton.id = 'return-current-weather'
returnButton.className = 'return-current-weather'
returnButton.textContent = '← Back to current weather'
returnButton.hidden = true

returnButton.addEventListener('click', showCurrentWeather)

document.querySelector('.current-weather-section')
    .prepend(returnButton)

init()
