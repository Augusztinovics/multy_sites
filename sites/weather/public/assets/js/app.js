// =========================
// CONFIGURATION
// =========================

const DEFAULT_LOCATION = 'Subotica'

let weatherData = null
let selectedDayIndex = 0

const DEFAULT_SETTINGS = {
    temperatureUnit: 'c',
    windUnit: 'kph',
    theme: 'light',
    language: 'en'
}

let settings = { ...DEFAULT_SETTINGS }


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

    currentYear: document.getElementById('current-year'),

    hourlyForecast: document.getElementById('hourly-forecast'),
    dailyForecast: document.getElementById('daily-forecast'),
    dailyPrevious: document.getElementById('daily-prev'),
    dailyNext: document.getElementById('daily-next'),

    searchForm: document.getElementById('search-form'),
    citySearch: document.getElementById('city-search'),
    clearSearch: document.getElementById('clear-search'),
    searchResults: document.getElementById('search-results'),

    locationButton: document.getElementById('location-button'),

    settingsButton: document.getElementById('settings-button'),
    settingsDialog: document.getElementById('settings-dialog'),
    closeSettings: document.getElementById('close-settings'),
    temperatureUnit: document.getElementById('temperature-unit-select'),
    windUnit: document.getElementById('wind-unit-select'),
    theme: document.getElementById('theme-select'),
    language: document.getElementById('language-select'),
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


function formatLocalDate(dateTimeString) {
    const datePart = String(dateTimeString).split(' ')[0]
    const date = new Date(`${datePart}T12:00:00`)

    return date.toLocaleDateString(undefined, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    })
}


function formatLocalDateTime(dateTimeString) {
    const date = new Date(String(dateTimeString).replace(' ', 'T'))

    return date.toLocaleString(undefined, {
        dateStyle: 'short',
        timeStyle: 'short'
    })
}


function formatHour(dateTimeString) {
    const timePart = String(dateTimeString).split(' ')[1] || ''
    const [hours, minutes] = timePart.split(':').map(Number)

    if (!Number.isFinite(hours) || !Number.isFinite(minutes)) {
        return timePart
    }

    const date = new Date(2000, 0, 1, hours, minutes)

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


function getUvDescription(value) {
    if (value <= 2) return 'Low'
    if (value <= 5) return 'Moderate'
    if (value <= 7) return 'High'
    if (value <= 10) return 'Very high'

    return 'Extreme'
}


function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[character])
}


function setText(element, value) {
    if (element) {
        element.textContent = value ?? '--'
    }
}

function formatTemperature(tempC, tempF) {
    const value = settings.temperatureUnit === 'f'
        ? tempF
        : tempC

    const unit = settings.temperatureUnit === 'f' ? ' °F' : ' °C'

    return `${Math.round(value)}${unit}`
}


function formatWindSpeed(windKph, windMph) {
    if (settings.windUnit === 'mph') {
        return `${Math.round(windMph)} mph`
    }

    return `${Math.round(windKph)} km/h`
}


// =========================
// LOAD WEATHER DATA
// =========================

async function loadWeather(location = DEFAULT_LOCATION, saveSelection = false) {
    showMessage('Loading weather data...')

    try {
        const response = await fetch(
            `/api/weather/forecast?q=${encodeURIComponent(location)}`
        )

        const data = await response.json()

        if (!response.ok) {
            throw new Error(data.error || 'Unable to load weather data')
        }

        if (
            !data.location ||
            !data.current ||
            !Array.isArray(data.forecast?.forecastday) ||
            data.forecast.forecastday.length === 0
        ) {
            throw new Error('The weather response is incomplete.')
        }

        updateDashboard(data)
        if (saveSelection) {
            localStorage.setItem('weatherLocation', location)
        }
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
    selectedDayIndex = 0

    const location = data.location
    const current = data.current
    const today = data.forecast.forecastday[0].day

    // Location heading always represents the actual local date.

    setText(elements.locationName, location.name)

    setText(
        elements.locationCountry,
        [location.region, location.country].filter(Boolean).join(', ')
    )

    setText(elements.locationDate, formatLocalDate(location.localtime))

    // Current weather card always represents live current conditions.
    // The °C unit is already present in the HTML.

    setText(
        elements.currentTemperature,
        formatTemperature(current.temp_c, current.temp_f)
    )

    setText(elements.currentCondition, current.condition.text)

    setText(
        elements.feelsLike,
        formatTemperature(current.feelslike_c, current.feelslike_f)
    )

    elements.currentWeatherImage.src = `https:${current.condition.icon}`
    elements.currentWeatherImage.alt = current.condition.text
    elements.currentWeatherImage.hidden = false
    elements.currentWeatherPlaceholder.hidden = true

    setText(
        elements.todayHigh,
        formatTemperature(today.maxtemp_c, today.maxtemp_f)
    )

    setText(
        elements.todayLow,
        formatTemperature(today.mintemp_c, today.mintemp_f)
    )
    setText(elements.lastUpdated, formatLocalDateTime(current.last_updated))

    updateDailyForecast(data.forecast.forecastday)

    // Today is selected by default.
    // Only hourly forecast and details change when selecting another day.

    updateSelectedDayForecast()

    updateDailyNavigation()
    // Display weather alerts, if available.
    window.updateWeatherAlerts(data.alerts?.alert || [])
}


// =========================
// THREE-DAY FORECAST
// =========================

function updateDailyForecast(forecastDays) {
    elements.dailyForecast.innerHTML = ''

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
                ${escapeHtml(formatForecastDay(forecast.date, index))}
            </h3>

            <img
                class="daily-icon"
                src="https:${escapeHtml(day.condition.icon)}"
                alt="${escapeHtml(day.condition.text)}"
            >

            <p class="daily-condition">
                ${escapeHtml(day.condition.text)}
            </p>

            <div class="daily-temperatures">
                <span class="daily-max">
                    ${formatTemperature(day.maxtemp_c, day.maxtemp_f)}
                </span>

                <span class="daily-min">
                    ${formatTemperature(day.mintemp_c, day.mintemp_f)}
                </span>
            </div>

            <p class="daily-average">
                Average: ${formatTemperature(day.avgtemp_c, day.avgtemp_f)}
            </p>

            <p class="daily-rain">
                💧 ${day.daily_chance_of_rain}%
            </p>
        `

        card.addEventListener('click', () => {
            selectForecastDay(index)
        })

        card.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                selectForecastDay(index)
            }
        })

        elements.dailyForecast.appendChild(card)
    })

    updateDailyCardSelection()
}


function updateDailyCardSelection() {
    document.querySelectorAll('.daily-card').forEach(card => {
        const index = Number(card.dataset.index)
        const selected = index === selectedDayIndex

        card.classList.toggle('is-selected', selected)
        card.classList.toggle('is-active', selected)
        card.setAttribute('aria-pressed', String(selected))
    })
}


function selectForecastDay(index) {
    if (!weatherData) return

    const forecastDays = weatherData.forecast.forecastday

    if (index < 0 || index >= forecastDays.length) return

    selectedDayIndex = index

    updateSelectedDayForecast()
    updateDailyCardSelection()
}


// =========================
// SELECTED DAY: HOURLY + DETAILS
// =========================

function updateSelectedDayForecast() {
    if (!weatherData) return

    const forecastDays = weatherData.forecast.forecastday
    const forecast = forecastDays[selectedDayIndex]

    if (!forecast) return

    updateHourlyForecast(forecast, selectedDayIndex)
    updateWeatherDetails(forecast.day)

    const selectedDate = formatLocalDate(forecast.date)

    const hourlyDescription = document.querySelector(
        '.hourly-section .section-heading p'
    )

    const detailsDescription = document.querySelector(
        '.details-section .section-heading p'
    )

    setText(hourlyDescription, `Hourly forecast for ${selectedDate}`)
    setText(detailsDescription, `Weather details for ${selectedDate}`)
}


function updateHourlyForecast(forecast, dayIndex) {
    const hourlyContainer = elements.hourlyForecast
    const locationLocalTime = weatherData.location.localtime || ''

    let hourlyData = forecast.hour || []

    // For today, show remaining hours from the current local time.
    // For future days, show the full day.

    if (dayIndex === 0 && locationLocalTime) {
        hourlyData = hourlyData.filter(hour => hour.time >= locationLocalTime)
    }

    hourlyContainer.innerHTML = ''

    if (hourlyData.length === 0) {
        const emptyMessage = document.createElement('p')
        emptyMessage.className = 'hourly-empty'
        emptyMessage.textContent = 'No hourly forecast is available.'

        hourlyContainer.appendChild(emptyMessage)
        return
    }

    hourlyData.forEach(hour => {
        const row = document.createElement('article')
        row.className = 'hourly-row'

        row.innerHTML = `
            <span class="hourly-time">
                ${escapeHtml(formatHour(hour.time))}
            </span>

            <div class="hourly-condition">
                <img
                    class="hourly-icon"
                    src="https:${escapeHtml(hour.condition.icon)}"
                    alt=""
                >
                <span>${escapeHtml(hour.condition.text)}</span>
            </div>

            <strong class="hourly-temperature">
                ${formatTemperature(hour.temp_c, hour.temp_f)}
            </strong>

            <span class="hourly-rain">
                💧 ${hour.chance_of_rain}%
            </span>
        `

        hourlyContainer.appendChild(row)
    })
}


function updateWeatherDetails(day) {
    // Daily forecast provides summary values, not live measurements.

    setText(
        elements.wind,
        formatWindSpeed(day.maxwind_kph, day.maxwind_mph)
    )
    setText(elements.windDirection, 'Maximum wind')
    setText(elements.humidity, `${Math.round(day.avghumidity)}%`)
    setText(elements.pressure, '—')
    setText(elements.visibility, '—')
    setText(elements.uv, day.uv)
    setText(elements.uvDescription, getUvDescription(day.uv))
    setText(elements.precipitation, `${day.totalprecip_mm} mm`)
}


// =========================
// DAILY FORECAST NAVIGATION
// =========================

function updateDailyNavigation() {
    const cards = elements.dailyForecast.querySelectorAll('.daily-card')

    if (cards.length <= 1) {
        elements.dailyPrevious.hidden = true
        elements.dailyNext.hidden = true
        return
    }

    const isMobile = window.matchMedia('(max-width: 600px)').matches

    // Mobile: navigation is always needed because only one card is shown.
    // Desktop: arrows appear only if cards overflow.

    const needsNavigation = isMobile ||
        elements.dailyForecast.scrollWidth > elements.dailyForecast.clientWidth + 2

    elements.dailyPrevious.hidden = !needsNavigation
    elements.dailyNext.hidden = !needsNavigation

    updateDailyCardSelection()
}


function navigateDailyForecast(direction) {
    if (!weatherData) return

    const cards = elements.dailyForecast.querySelectorAll('.daily-card')

    if (!cards.length) return

    const isMobile = window.matchMedia('(max-width: 600px)').matches

    if (isMobile) {
        const nextIndex =
            (selectedDayIndex + direction + cards.length) % cards.length

        selectForecastDay(nextIndex)
        return
    }

    // Desktop fallback: scroll the forecast strip if it does not fit.

    const cardWidth = cards[0].getBoundingClientRect().width

    const gap =
        parseFloat(getComputedStyle(elements.dailyForecast).columnGap) || 0

    elements.dailyForecast.scrollBy({
        left: direction * (cardWidth + gap),
        behavior: 'smooth'
    })
}

// =========================
// CITY SEARCH
// =========================

let searchTimeout = null


async function searchCities(query) {
    try {
        const response = await fetch(
            `/api/weather/search?q=${encodeURIComponent(query)}`
        )

        const cities = await response.json()

        if (!response.ok) {
            throw new Error(cities.error || 'City search failed.')
        }

        displaySearchResults(cities)

    } catch (error) {
        console.error('City search error:', error)

        elements.searchResults.innerHTML = ''
        elements.searchResults.hidden = true
    }
}


function displaySearchResults(cities) {
    const container = elements.searchResults

    container.innerHTML = ''

    if (!Array.isArray(cities) || cities.length === 0) {
        container.hidden = true
        return
    }

    cities.forEach(city => {
        const button = document.createElement('button')

        button.type = 'button'
        button.className = 'search-result'

        button.innerHTML = `
            <span class="search-result-name">
                ${escapeHtml(city.name)}
            </span>

            <span class="search-result-location">
                ${escapeHtml(
                    [city.region, city.country].filter(Boolean).join(', ')
                )}
            </span>
        `

        button.addEventListener('click', () => {
            selectSearchResult(city)
        })

        container.appendChild(button)
    })

    container.hidden = false
}


function selectSearchResult(city) {
    const location = `${city.lat},${city.lon}`

    elements.citySearch.value = ''
    elements.searchResults.innerHTML = ''
    elements.searchResults.hidden = true

    loadWeather(location, true)
}


function handleSearchInput() {
    const query = elements.citySearch.value.trim()

    clearTimeout(searchTimeout)

    if (query.length < 2) {
        elements.searchResults.innerHTML = ''
        elements.searchResults.hidden = true
        return
    }

    searchTimeout = setTimeout(() => {
        searchCities(query)
    }, 350)
}


function clearCitySearch() {
    elements.citySearch.value = ''
    elements.searchResults.innerHTML = ''
    elements.searchResults.hidden = true

    elements.citySearch.focus()
}


function initCitySearch() {
    elements.searchForm.addEventListener('submit', event => {
        event.preventDefault()

        const firstResult = elements.searchResults.querySelector(
            '.search-result'
        )

        if (firstResult) {
            firstResult.click()
        }
    })

    elements.citySearch.addEventListener('input', handleSearchInput)

    elements.citySearch.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            clearCitySearch()
        }
    })

    elements.clearSearch.addEventListener('click', clearCitySearch)

    document.addEventListener('click', event => {
        if (
            !elements.searchForm.contains(event.target)
        ) {
            elements.searchResults.hidden = true
        }
    })
}

// =========================
// LOCATION DETECTION
// =========================

async function detectLocationByIP() {
    const response = await fetch('/api/weather/detect')

    if (!response.ok) {
        throw new Error('IP location detection failed')
    }

    const data = await response.json()

    if (!data.location?.lat || !data.location?.lon) {
        throw new Error('Invalid IP location response')
    }

    return `${data.location.lat},${data.location.lon}`
}


function detectLocationByBrowser() {
    return new Promise((resolve, reject) => {

        if (!navigator.geolocation) {
            reject(new Error('Browser geolocation is unavailable'))
            return
        }

        navigator.geolocation.getCurrentPosition(
            position => {
                const { latitude, longitude } = position.coords
                resolve(`${latitude},${longitude}`)
            },
            error => reject(error),
            {
                enableHighAccuracy: false,
                timeout: 10000,
                maximumAge: 300000
            }
        )

    })
}


async function detectUserLocation() {
    showMessage('Detecting your location...')

    try {
        let location

        try {
            location = await detectLocationByIP()
        } catch (error) {
            console.warn('IP detection failed:', error.message)

            location = await detectLocationByBrowser()
        }

        await loadWeather(location, false)

    } catch (error) {
        console.warn('Location detection failed:', error.message)

        showMessage('Unable to detect your location. Loading default location...')

        await loadWeather(DEFAULT_LOCATION, false)
    }
}

// =========================
// SETTINGS
// =========================

function loadSettings() {
    try {
        const savedSettings = JSON.parse(
            localStorage.getItem('weatherSettings') || '{}'
        )

        settings = {
            temperatureUnit: ['c', 'f'].includes(savedSettings.temperatureUnit)
                ? savedSettings.temperatureUnit
                : DEFAULT_SETTINGS.temperatureUnit,

            windUnit: ['kph', 'mph'].includes(savedSettings.windUnit)
                ? savedSettings.windUnit
                : DEFAULT_SETTINGS.windUnit,

            theme: ['light', 'dark', 'system'].includes(savedSettings.theme)
                ? savedSettings.theme
                : DEFAULT_SETTINGS.theme,

            language: ['en', 'sr', 'hu'].includes(savedSettings.language)
                ? savedSettings.language
                : DEFAULT_SETTINGS.language
        }

    } catch (error) {
        console.warn('Unable to load settings:', error)
        settings = { ...DEFAULT_SETTINGS }
    }

    elements.temperatureUnit.value = settings.temperatureUnit
    elements.windUnit.value = settings.windUnit
    elements.theme.value = settings.theme

    console.log(settings.language);
    elements.language.value = settings.language
}


function saveSettings() {
    settings = {
        temperatureUnit: elements.temperatureUnit.value,
        windUnit: elements.windUnit.value,
        theme: elements.theme.value,
        language: elements.language.value
    }

    localStorage.setItem('weatherSettings', JSON.stringify(settings))
    applyTheme()
    if (weatherData) {
        const previousDayIndex = selectedDayIndex

        updateDashboard(weatherData)
        selectForecastDay(previousDayIndex)
    }
}


function applyTheme() {

    let theme = settings.theme

    if (theme === 'system') {
        theme = window.matchMedia('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light'
    }

    document.documentElement.dataset.theme = theme
}




function initSettings() {

    loadSettings()
    applyTheme()

    // Follow operating system theme changes
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')

    systemTheme.addEventListener('change', () => {
        if (settings.theme === 'system') {
            applyTheme()
        }
    })

    elements.settingsButton.addEventListener('click', () => {
        elements.settingsDialog.showModal()
    })

    elements.closeSettings.addEventListener('click', () => {
        elements.settingsDialog.close()
    })

    elements.settingsDialog.addEventListener('click', event => {
        if (event.target === elements.settingsDialog) {
            elements.settingsDialog.close()
        }
    })

    elements.temperatureUnit.addEventListener('change', saveSettings)
    elements.windUnit.addEventListener('change', saveSettings)
    elements.theme.addEventListener('change', saveSettings)
    elements.language.addEventListener('change', saveSettings)
}



// =========================
// INITIALIZATION
// =========================

function init() {
    initSettings()
    setText(elements.currentYear, new Date().getFullYear())

    elements.dailyPrevious.addEventListener('click', () => {
        navigateDailyForecast(-1)
    })

    elements.dailyNext.addEventListener('click', () => {
        navigateDailyForecast(1)
    })

    window.addEventListener('resize', updateDailyNavigation)

    initCitySearch()

    const savedLocation = localStorage.getItem('weatherLocation')

    if (savedLocation) {
        loadWeather(savedLocation)
    } else {
        detectUserLocation()
    }

    elements.locationButton.addEventListener('click', () => {
        // Explicitly requesting current location overrides the saved city.
        localStorage.removeItem('weatherLocation')
        detectUserLocation()
    })
}


init()