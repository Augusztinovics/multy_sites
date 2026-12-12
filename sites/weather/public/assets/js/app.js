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
// WEATHER MAP
// =========================

let weatherMap = null
let weatherMapMarker = null
let weatherMapOverlay = null

let weatherMapTime = null
let weatherMapStartTime = null
let weatherMapEndTime = null
let weatherMapPlayInterval = null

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

    return date.toLocaleDateString(window.getWeatherLocale(), {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    })
}

function formatLocalDateTime(dateTimeString) {
    const date = new Date(String(dateTimeString).replace(' ', 'T'))

    return date.toLocaleString(window.getWeatherLocale(), {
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

    return date.toLocaleTimeString(window.getWeatherLocale(), {
        hour: '2-digit',
        minute: '2-digit'
    })
}

function formatForecastDay(dateString, index) {
    if (index === 0) return window.t('today')
    if (index === 1) return window.t('tomorrow')

    const date = new Date(`${dateString}T12:00:00`)

    return date.toLocaleDateString(window.getWeatherLocale(), {
        weekday: 'long'
    })
}

function getUvDescription(value) {
    if (value <= 2) return window.t('uvLow')
    if (value <= 5) return window.t('uvModerate')
    if (value <= 7) return window.t('uvHigh')
    if (value <= 10) return window.t('uvVeryHigh')

    return window.t('uvExtreme')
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

function toSerbianLatin(text) {
    const cyrillic = {
        'А': 'A', 'Б': 'B', 'В': 'V', 'Г': 'G', 'Д': 'D',
        'Ђ': 'Đ', 'Е': 'E', 'Ж': 'Ž', 'З': 'Z', 'И': 'I',
        'Ј': 'J', 'К': 'K', 'Л': 'L', 'Љ': 'Lj', 'М': 'M',
        'Н': 'N', 'Њ': 'Nj', 'О': 'O', 'П': 'P', 'Р': 'R',
        'С': 'S', 'Т': 'T', 'Ћ': 'Ć', 'У': 'U', 'Ф': 'F',
        'Х': 'H', 'Ц': 'C', 'Ч': 'Č', 'Џ': 'Dž', 'Ш': 'Š',

        'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd',
        'ђ': 'đ', 'е': 'e', 'ж': 'ž', 'з': 'z', 'и': 'i',
        'ј': 'j', 'к': 'k', 'л': 'l', 'љ': 'lj', 'м': 'm',
        'н': 'n', 'њ': 'nj', 'о': 'o', 'п': 'p', 'р': 'r',
        'с': 's', 'т': 't', 'ћ': 'ć', 'у': 'u', 'ф': 'f',
        'х': 'h', 'ц': 'c', 'ч': 'č', 'џ': 'dž', 'ш': 'š'
    };

    return String(text).replace(/[А-Яа-яЂђЈјЉљЊњЋћЏџ]/g, char => {
        return cyrillic[char] || char;
    });
}

function formatCondition(text) {
    return settings.language === 'sr'
        ? toSerbianLatin(text)
        : text;
}


const WEATHER_CACHE_TTL = 15 * 60 * 1000; // 15 minutes
const WEATHER_CACHE_MAX_AGE = 24 * 60 * 60 * 1000; // 24 hours
const WEATHER_CACHE_PREFIX = 'weatherCache:'
const WEATHER_CACHE_LIMIT = 12


function getWeatherCacheKey(location) {
    return WEATHER_CACHE_PREFIX +
        window.getWeatherLanguage() + ':' +
        encodeURIComponent(String(location).trim().toLowerCase())
}


function getCachedWeather(location) {
    const key = getWeatherCacheKey(location)

    try {
        const cached = JSON.parse(localStorage.getItem(key))

        if (!cached || !cached.data || !cached.timestamp) {
            return null
        }

        const age = Date.now() - cached.timestamp

        if (age > WEATHER_CACHE_MAX_AGE) {
            localStorage.removeItem(key)
            return null
        }

        return {
            data: cached.data,
            age,
            fresh: age < WEATHER_CACHE_TTL
        }

    } catch (error) {
        return null
    }
}


function saveWeatherCache(location, data) {
    const key = getWeatherCacheKey(location)

    try {
        localStorage.setItem(key, JSON.stringify({
            timestamp: Date.now(),
            data
        }))

        // Keep the cache limited to the most recently used 12 entries.
        const cacheKeys = Object.keys(localStorage)
            .filter(key => key.startsWith(WEATHER_CACHE_PREFIX))
            .map(key => ({
                key,
                timestamp: JSON.parse(localStorage.getItem(key))?.timestamp || 0
            }))
            .sort((a, b) => b.timestamp - a.timestamp)

        cacheKeys.slice(WEATHER_CACHE_LIMIT).forEach(item => {
            localStorage.removeItem(item.key)
        })

    } catch (error) {
        console.warn('Unable to save weather cache:', error)
    }
}


// =========================
// LOAD WEATHER DATA
// =========================


async function loadWeather(location = DEFAULT_LOCATION, saveSelection = false) {

    const cached = getCachedWeather(location)

    // Display cached data immediately.
    if (cached) {
        updateDashboard(cached.data)

        if (saveSelection) {
            localStorage.setItem('weatherLocation', location)
        }

        hideMessage()

        // Fresh cache: no API request needed.
        if (cached.fresh) {
            console.log('Weather loaded from fresh cache.')
            return true
        }

        console.log('Weather cache expired. Updating data...')
    } else {
        showMessage(window.t('loadingWeather'))
    }

    try {
        const params = new URLSearchParams({
            q: location,
            lang: window.getWeatherLanguage()
        })

        const response = await fetch(`/api/weather/forecast?${params}`)

        const data = await response.json()

        if (!response.ok) {
            throw new Error(window.t('weatherLoadError'))
        }

        console.log(data);
        if (
            !data.location ||
            !data.current ||
            !Array.isArray(data.forecast?.forecastday) ||
            data.forecast.forecastday.length === 0
        ) {
            throw new Error(window.t('weatherResponseIncomplete'))
        }

        // Save the fresh response.
        saveWeatherCache(location, data)

        updateDashboard(data)

        if (saveSelection) {
            localStorage.setItem('weatherLocation', location)
        }

        hideMessage()
        return true

    } catch (error) {
        console.error('Weather loading error:', error)

        if (cached) {
            // Keep displaying cached data if the request fails.
            showMessage(window.t('weatherLoadError'))
            return true
        }

        showMessage(
            error.message === window.t('weatherResponseIncomplete')
                ? error.message
                : window.t('weatherLoadError')
        )

        return false
    }
}


// =========================
// WEATHER MAP
// =========================

function initWeatherMap() {
    const mapElement = document.getElementById('weather-map')

    if (!mapElement || typeof L === 'undefined') {
        console.warn('Leaflet or map container is unavailable.')
        return
    }

    // Prevent initializing the map more than once.
    if (weatherMap) {
        return
    }

    // Create the map.
    weatherMap = L.map('weather-map', {
        zoomControl: true,
        scrollWheelZoom: false
    }).setView([46.1, 19.6667], 10)

    // Add OpenStreetMap tiles.
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
    }).addTo(weatherMap)

    initWeatherMapTimeline()
    const layerSelect = document.getElementById('weather-map-layer')

    if (layerSelect) {
        layerSelect.addEventListener('change', () => {
            updateWeatherMapOverlay(layerSelect.value)
        })

        // Start with precipitation.
        layerSelect.value = 'precip'
        updateWeatherMapOverlay('precip')
    }

    setTimeout(() => {
        weatherMap.invalidateSize()
    }, 100)
}


// Update map position when the selected city changes.
function updateWeatherMap(location) {
    if (!weatherMap || !location) {
        return
    }

    const latitude = Number(location.lat)
    const longitude = Number(location.lon)

    if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude)
    ) {
        return
    }

    const coordinates = [latitude, longitude]

    // Move the map to the selected city.
    weatherMap.setView(coordinates, 10)

    // Update existing marker or create a new one.
    if (weatherMapMarker) {
        weatherMapMarker.setLatLng(coordinates)
    } else {
        weatherMapMarker = L.marker(coordinates).addTo(weatherMap)
    }

    weatherMapMarker.bindPopup(
        `<strong>${escapeHtml(location.name)}</strong><br>${escapeHtml(
            [location.region, location.country].filter(Boolean).join(', ')
        )}`
    )
}

function updateWeatherMapOverlay(layerType) {
    if (!weatherMap) {
        return
    }

    updateWeatherMapLegend(layerType)

    // Remove the previous weather overlay.
    if (weatherMapOverlay) {
        weatherMap.removeLayer(weatherMapOverlay)
        weatherMapOverlay = null
    }

    // "None" means the regular map without a weather overlay.
    if (layerType === 'none') {
        return
    }

    if (!weatherMapTime) return

    const year = weatherMapTime.getUTCFullYear()
    const month = String(weatherMapTime.getUTCMonth() + 1).padStart(2, '0')
    const day = String(weatherMapTime.getUTCDate()).padStart(2, '0')
    const hour = String(weatherMapTime.getUTCHours()).padStart(2, '0')

    const dateHour = `${year}${month}${day}${hour}`

    const tileUrl =
        `https://weathermaps.weatherapi.com/${layerType}/tiles/${dateHour}/{z}/{x}/{y}.png`

    weatherMapOverlay = L.tileLayer(tileUrl, {
        opacity: 0.65,
        minZoom: 0,
        maxZoom: 19,
        maxNativeZoom: 6,
        attribution: 'Weather maps &copy; WeatherAPI.com'
    })

    weatherMapOverlay.addTo(weatherMap)
}

function updateWeatherMapLegend(layerType) {
    const legend = document.getElementById('weather-map-legend')
    const legendImage = document.getElementById('weather-map-legend-image')

    if (!legend || !legendImage) {
        return
    }

    const legends = {
        tmp2m: {
            src: 'https://weathermaps.weatherapi.com/img/legend_temp_gradient.png',
            alt: 'Temperature legend in degrees Celsius'
        },
        precip: {
            src: 'https://weathermaps.weatherapi.com/img/legend_precip_gradient.png',
            alt: 'Precipitation legend in millimeters per hour'
        },
        pressure: {
            src: 'https://weathermaps.weatherapi.com/img/legend_pressure_gradient.png',
            alt: 'Atmospheric pressure legend in hectopascals'
        },
        wind: {
            src: 'https://weathermaps.weatherapi.com/img/legend_wind_ms_gradient.png',
            alt: 'Wind speed legend in meters per second'
        }
    }

    const selectedLegend = legends[layerType]

    if (!selectedLegend) {
        legend.hidden = true
        legendImage.removeAttribute('src')
        return
    }

    legendImage.src = selectedLegend.src
    legendImage.alt = selectedLegend.alt

    legend.hidden = false
}

function initializeWeatherMapTime() {
    weatherMapStartTime = new Date()
    weatherMapStartTime.setUTCMinutes(0, 0, 0)

    weatherMapTime = new Date(weatherMapStartTime)

    weatherMapEndTime = new Date(weatherMapStartTime)
    weatherMapEndTime.setUTCHours(
        weatherMapEndTime.getUTCHours() + 72
    )

    updateWeatherMapTimeDisplay()
}

function updateWeatherMapTimeDisplay() {
    const timeDisplay = document.getElementById('weather-map-time')
    const previousButton = document.getElementById('weather-map-previous')
    const nextButton = document.getElementById('weather-map-next')

    if (!weatherMapTime) return

    const timezone = weatherData?.location?.tz_id

    const options = {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: timezone || undefined
    }

    if (timeDisplay) {
        timeDisplay.textContent = new Intl.DateTimeFormat(
            undefined,
            options
        ).format(weatherMapTime)
    }

    if (previousButton) {
        previousButton.disabled =
            weatherMapTime <= weatherMapStartTime
    }

    if (nextButton) {
        nextButton.disabled =
            weatherMapTime >= weatherMapEndTime
    }
}

function stopWeatherMapPlayback() {
    if (weatherMapPlayInterval) {
        clearInterval(weatherMapPlayInterval)
        weatherMapPlayInterval = null
    }

    const playButton = document.getElementById('weather-map-play')

    if (playButton) {
        playButton.innerHTML = '&#9654;'
        playButton.setAttribute('aria-label', 'Play')
        playButton.title = 'Play'
    }
}

function setWeatherMapTime(date) {
    if (!date || !weatherMap) return

    weatherMapTime = new Date(date)

    updateWeatherMapTimeDisplay()

    const layerSelect = document.getElementById('weather-map-layer')

    if (layerSelect) {
        updateWeatherMapOverlay(layerSelect.value)
    }
}

function changeWeatherMapTime(hours) {
    if (!weatherMapTime) return

    const nextTime = new Date(weatherMapTime)
    nextTime.setUTCHours(nextTime.getUTCHours() + hours)

    if (nextTime < weatherMapStartTime ||
        nextTime > weatherMapEndTime) {
        return
    }

    setWeatherMapTime(nextTime)
}

function toggleWeatherMapPlayback() {
    if (weatherMapPlayInterval) {
        stopWeatherMapPlayback()
        return
    }

    if (weatherMapTime >= weatherMapEndTime) {
        setWeatherMapTime(weatherMapStartTime)
    }

    const playButton = document.getElementById('weather-map-play')

    if (playButton) {
        playButton.innerHTML = '&#10074;&#10074;'
        playButton.setAttribute('aria-label', 'Pause')
        playButton.title = 'Pause'
    }

    weatherMapPlayInterval = setInterval(() => {
        if (weatherMapTime >= weatherMapEndTime) {
            stopWeatherMapPlayback()
            return
        }

        changeWeatherMapTime(1)
    }, 500)
}

function initWeatherMapTimeline() {
    initializeWeatherMapTime()

    document.getElementById('weather-map-previous')
        ?.addEventListener('click', () => {
            stopWeatherMapPlayback()
            changeWeatherMapTime(-1)
        })

    document.getElementById('weather-map-next')
        ?.addEventListener('click', () => {
            stopWeatherMapPlayback()
            changeWeatherMapTime(1)
        })

    document.getElementById('weather-map-play')
        ?.addEventListener('click', toggleWeatherMapPlayback)
}

// =========================
// UPDATE DASHBOARD
// =========================

function updateDashboard(data) {
    weatherData = data
    selectedDayIndex = 0
    updateWeatherMapTimeDisplay()
    updateWeatherMap(data.location)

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

    setText(
        elements.currentTemperature,
        formatTemperature(current.temp_c, current.temp_f)
    )

    setText(elements.currentCondition, formatCondition( current.condition.text));

    setText(
        elements.feelsLike,
        formatTemperature(current.feelslike_c, current.feelslike_f)
    )

    elements.currentWeatherImage.src = `https:${current.condition.icon}`
    elements.currentWeatherImage.alt = formatCondition(current.condition.text)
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
                alt="${escapeHtml(formatCondition(day.condition.text))}"
            >

            <p class="daily-condition">
                ${escapeHtml(formatCondition(day.condition.text))}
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
                ${window.t('average')}: ${formatTemperature(day.avgtemp_c, day.avgtemp_f)}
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

    setText(
        hourlyDescription,
        window.t('hourlyForecastForDate', { date: selectedDate })
    )

    setText(
        detailsDescription,
        window.t('weatherDetailsForDate', { date: selectedDate })
    )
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
        emptyMessage.textContent = window.t('noHourlyData')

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
                <span>${escapeHtml(formatCondition(hour.condition.text))}</span>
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

    setText(elements.windDirection, window.t('maximumWind'))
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
let citySearchRequestId = 0

const SAVED_CITIES_KEY = 'weatherSavedCities'
const SAVED_CITIES_LIMIT = 20


// =========================
// SAVED CITIES
// =========================

function getSavedCities() {
    try {
        const cities = JSON.parse(
            localStorage.getItem(SAVED_CITIES_KEY)
        )

        return Array.isArray(cities) ? cities : []

    } catch (error) {
        return []
    }
}


function saveSelectedCity(city) {
    if (
        !city ||
        !city.name ||
        !Number.isFinite(Number(city.lat)) ||
        !Number.isFinite(Number(city.lon))
    ) {
        return
    }

    const savedCities = getSavedCities()

    // Remove an existing entry for the same location.
    const filteredCities = savedCities.filter(saved => {
        return !(
            Number(saved.lat) === Number(city.lat) &&
            Number(saved.lon) === Number(city.lon)
        )
    })

    // Add the newly selected city at the beginning.
    filteredCities.unshift(city)

    // Keep only the 20 most recently selected cities.
    const updatedCities = filteredCities.slice(0, SAVED_CITIES_LIMIT)

    try {
        localStorage.setItem(
            SAVED_CITIES_KEY,
            JSON.stringify(updatedCities)
        )
    } catch (error) {
        console.warn('Unable to save selected city:', error)
    }
}


// =========================
// SEARCH SAVED CITIES
// =========================

function findSavedCities(query) {
    const normalizedQuery = query
        .trim()
        .toLowerCase()

    const savedCities = getSavedCities()

    const cityMatches = []
    const locationMatches = []

    savedCities.forEach(city => {
        const name = String(city.name || '').toLowerCase()
        const region = String(city.region || '').toLowerCase()
        const country = String(city.country || '').toLowerCase()

        // Give city-name matches priority.
        if (name.startsWith(normalizedQuery)) {
            cityMatches.push(city)
        } else if (
            region.startsWith(normalizedQuery) ||
            country.startsWith(normalizedQuery)
        ) {
            locationMatches.push(city)
        }
    })

    return [...cityMatches, ...locationMatches]
}


function showRecentCities() {
    const savedCities = getSavedCities()

    // Show the five most recently selected cities.
    const recentCities = savedCities.slice(0, 5)

    if (recentCities.length > 0) {
        displaySearchResults(recentCities)
    } else {
        elements.searchResults.innerHTML = ''
        elements.searchResults.hidden = true
    }
}



// =========================
// SEARCH API
// =========================

async function searchCities(query, requestId) {
    try {
        const response = await fetch(
            `/api/weather/search?q=${encodeURIComponent(query)}`
        )

        const cities = await response.json()

        if (!response.ok) {
            throw new Error(cities.error || window.t('citySearchFailed'))
        }

        if (!Array.isArray(cities)) {
            throw new Error(window.t('citySearchFailed'))
        }

        // Ignore results from an older search.
        if (requestId !== citySearchRequestId) {
            return
        }

        displaySearchResults(cities)

    } catch (error) {
        console.error('City search error:', error)

        if (requestId === citySearchRequestId) {
            elements.searchResults.innerHTML = ''
            elements.searchResults.hidden = true
        }
    }
}


// =========================
// DISPLAY SEARCH RESULTS
// =========================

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


// =========================
// SELECT CITY
// =========================

function selectSearchResult(city) {
    clearTimeout(searchTimeout)
    citySearchRequestId++

    // Remember every city selected by the user.
    saveSelectedCity(city)

    const location = `${city.lat},${city.lon}`

    elements.citySearch.value = ''
    elements.searchResults.innerHTML = ''
    elements.searchResults.hidden = true

    loadWeather(location, true)
}


// =========================
// SEARCH INPUT
// =========================

function handleSearchInput() {
    const query = elements.citySearch.value.trim()

    clearTimeout(searchTimeout)

    const requestId = ++citySearchRequestId

    if (query.length < 2) {
        elements.searchResults.innerHTML = ''
        elements.searchResults.hidden = true
        return
    }

    // First, search previously selected cities.
    const savedMatches = findSavedCities(query)

    if (savedMatches.length > 0) {
        displaySearchResults(savedMatches)
        return
    }

    // No saved matches: search WeatherAPI.
    elements.searchResults.innerHTML = ''
    elements.searchResults.hidden = true

    searchTimeout = setTimeout(() => {
        searchCities(query, requestId)
    }, 350)
}


// =========================
// CLEAR SEARCH
// =========================

function clearCitySearch() {
    clearTimeout(searchTimeout)
    citySearchRequestId++

    elements.citySearch.value = ''
    elements.searchResults.innerHTML = ''
    elements.searchResults.hidden = true

    elements.citySearch.focus()
}

// =========================
// INITIALIZE SEARCH
// =========================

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

    elements.citySearch.addEventListener('focus', () => {
        if (!elements.citySearch.value.trim()) {
            showRecentCities()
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
        if (!elements.searchForm.contains(event.target)) {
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
        throw new Error(window.t('ipLocationFailed'))
    }

    const data = await response.json()

    if (!data.location?.lat || !data.location?.lon) {
        throw new Error(window.t('invalidIpLocation'))
    }

    return `${data.location.lat},${data.location.lon}`
}

function detectLocationByBrowser() {
    return new Promise((resolve, reject) => {

        if (!navigator.geolocation) {
            reject(new Error(window.t('browserGeolocationUnavailable')))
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
    showMessage(window.t('locationDetecting'))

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

        showMessage(window.t('locationFallback'))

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

            language: ['en', 'sr', 'hu', 'de', 'fr', 'it'].includes(savedSettings.language)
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
    elements.language.value = settings.language
}

async function saveSettings() {

    const previousLanguage = settings.language

    settings = {
        temperatureUnit: elements.temperatureUnit.value,
        windUnit: elements.windUnit.value,
        theme: elements.theme.value,
        language: elements.language.value
    }

    localStorage.setItem('weatherSettings', JSON.stringify(settings))

    applyTheme()

    // Language changed: navigate to the corresponding URL
    if (previousLanguage !== settings.language) {

        const currentPath = window.location.pathname
        const languagePath = currentPath.match(/^\/([a-z]{2})(\/.*)?$/)

        const remainingPath = languagePath
            ? (languagePath[2] || '/')
            : '/'

        window.location.href = `/${settings.language}${remainingPath}`

        return
    }

    // Unit or theme changes only
    document.documentElement.lang = window.getWeatherLocale()
    window.applyTranslations()

    if (!weatherData) return

    updateDashboard(weatherData)

    selectForecastDay(Math.min(
        selectedDayIndex,
        weatherData.forecast.forecastday.length - 1
    ))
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

    document.documentElement.lang = window.getWeatherLocale()
    window.applyTranslations()

    // Follow operating system theme changes.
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
// SECTION NAVIGATION
// =========================

function initSectionNavigation() {
    const links = document.querySelectorAll('.section-nav-link')

    const sections = Array.from(links)
        .map(link => document.getElementById(link.dataset.section))
        .filter(Boolean)

    if (!links.length || !sections.length) {
        return
    }

    // Smooth scrolling when clicking navigation links.
    links.forEach(link => {
        link.addEventListener('click', event => {
            event.preventDefault()

            const target = document.getElementById(
                link.dataset.section
            )

            if (!target) {
                return
            }

            target.scrollIntoView({
                behavior: window.matchMedia(
                    '(prefers-reduced-motion: reduce)'
                ).matches ? 'auto' : 'smooth',
                block: 'start'
            })
        })
    })

    // Highlight the section currently visible on screen.
    const observer = new IntersectionObserver(entries => {
        const visibleSections = entries
            .filter(entry => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)

        if (visibleSections.length === 0) {
            return
        }

        const activeId = visibleSections[0].target.id

        links.forEach(link => {
            const isActive = link.dataset.section === activeId

            link.classList.toggle('active', isActive)

            if (isActive) {
                link.setAttribute('aria-current', 'location')
            } else {
                link.removeAttribute('aria-current')
            }
        })
    }, {
        rootMargin: '-15% 0px -70% 0px',
        threshold: [0, 0.1, 0.25, 0.5]
    })

    sections.forEach(section => observer.observe(section))
}


// =========================
// INITIALIZATION
// =========================

function init() {
    initSettings()
    initSectionNavigation()
    initWeatherMap()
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