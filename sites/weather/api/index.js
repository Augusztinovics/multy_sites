const express = require('express')
const router = express.Router()
const net = require('node:net')

const WEATHER_API_URL = 'https://api.weatherapi.com/v1';

// GET /api/weather/current
router.get('/weather/current', async (req, res) => {

    const apiKey = process.env.WEATHER_API_KEY
    const location = String(req.query.q || '').trim()

    if (!apiKey) {
        return res.status(500).json({
            error: 'Weather API key is not configured'
        })
    }

    if (!location) {
        return res.status(400).json({
            error: 'Location parameter is required'
        })
    }

    try {

        const params = new URLSearchParams({
            key: apiKey,
            q: location,
            aqi: 'no'
        })

        const response = await fetch(
            `${WEATHER_API_URL}/current.json?${params}`
        )

        const data = await response.json()

        if (!response.ok) {
            return res.status(response.status).json({
                error: data.error?.message || 'Weather API request failed',
                code: data.error?.code || null
            })
        }

        res.json(data)

    } catch (error) {

        console.error('Weather API error:', error)

        res.status(502).json({
            error: 'Unable to retrieve weather data'
        })

    }

});

// GET /api/weather/forecast
router.get('/weather/forecast', async (req, res) => {

    const apiKey = process.env.WEATHER_API_KEY
    const location = String(req.query.q || '').trim()

    if (!apiKey) {
        return res.status(500).json({
            error: 'Weather API key is not configured'
        })
    }

    if (!location) {
        return res.status(400).json({
            error: 'Location parameter is required'
        })
    }

    try {

        const requestedLanguage = String(req.query.lang || 'en').toLowerCase()

        const language = ['en', 'sr', 'hu', 'de', 'fr', 'it'].includes(requestedLanguage)
            ? requestedLanguage
            : 'en'

        const params = new URLSearchParams({
            key: apiKey,
            q: location,
            days: '3',
            aqi: 'no',
            alerts: 'yes',
            lang: language
        })

        const response = await fetch(
            `${WEATHER_API_URL}/forecast.json?${params}`
        )

        const data = await response.json()

        if (!response.ok) {
            return res.status(response.status).json({
                error: data.error?.message || 'Weather API request failed',
                code: data.error?.code || null
            })
        }

        res.json(data)

    } catch (error) {

        console.error('Weather forecast API error:', error)

        res.status(502).json({
            error: 'Unable to retrieve weather forecast'
        })

    }

});

// GET /api/weather/alerts
router.get('/weather/alerts', async (req, res) => {

    const apiKey = process.env.WEATHER_API_KEY
    const location = String(req.query.q || '').trim()

    if (!apiKey) {
        return res.status(500).json({
            error: 'Weather API key is not configured'
        })
    }

    if (!location) {
        return res.status(400).json({
            error: 'Location parameter is required'
        })
    }

    try {

        const params = new URLSearchParams({
            key: apiKey,
            q: location,
            days: '1',
            aqi: 'no',
            alerts: 'yes'
        })

        const response = await fetch(
            `${WEATHER_API_URL}/forecast.json?${params}`
        )

        const data = await response.json()

        if (!response.ok) {
            return res.status(response.status).json({
                error: data.error?.message || 'Weather API request failed',
                code: data.error?.code || null
            })
        }

        res.json({
            location: data.location,
            alerts: data.alerts?.alert || []
        })

    } catch (error) {

        console.error('Weather alerts API error:', error)

        res.status(502).json({
            error: 'Unable to retrieve weather alerts'
        })

    }

});

// GET /api/weather/search
router.get('/weather/search', async (req, res) => {

    const apiKey = process.env.WEATHER_API_KEY
    const query = String(req.query.q || '').trim()

    if (!apiKey) {
        return res.status(500).json({
            error: 'Weather API key is not configured'
        })
    }

    if (query.length < 2) {
        return res.status(400).json({
            error: 'Search query must contain at least 2 characters'
        })
    }

    try {

        const params = new URLSearchParams({
            key: apiKey,
            q: query
        })

        const response = await fetch(
            `${WEATHER_API_URL}/search.json?${params}`
        )

        const data = await response.json()

        if (!response.ok) {
            return res.status(response.status).json({
                error: data.error?.message || 'Weather API request failed',
                code: data.error?.code || null
            })
        }

        res.json(data)

    } catch (error) {

        console.error('Weather search API error:', error)

        res.status(502).json({
            error: 'Unable to search locations'
        })

    }

});

// GET /api/weather/detect
router.get('/weather/detect', async (req, res) => {

    const apiKey = process.env.WEATHER_API_KEY

    if (!apiKey) {
        return res.status(500).json({
            error: 'Weather API key is not configured'
        })
    }

    // Get the visitor's IP address.
    let clientIp = req.ip

    // Normalize IPv4-mapped IPv6 addresses.
    if (clientIp?.startsWith('::ffff:')) {
        clientIp = clientIp.substring(7)
    }

    // Validate IP address.
    if (!clientIp || !net.isIP(clientIp)) {
        return res.status(400).json({
            error: 'Unable to detect visitor IP address'
        })
    }

    // Local and private IPv4 addresses cannot identify a public location.
    const privateIPv4 =
        /^(10\.|127\.|192\.168\.|169\.254\.|0\.)/.test(clientIp) ||
        /^172\.(1[6-9]|2[0-9]|3[01])\./.test(clientIp) ||
        /^100\.(6[4-9]|[7-9][0-9]|1[01][0-9]|12[0-7])\./.test(clientIp)

    // Reject local/private IPv6 addresses.
    const privateIPv6 =
        clientIp === '::1' ||
        clientIp === '::' ||
        /^(fc|fd|fe[89ab])/i.test(clientIp)

    if (privateIPv4 || privateIPv6) {
        return res.status(422).json({
            error: 'IP-based location is unavailable for this address'
        })
    }

    try {

        const params = new URLSearchParams({
            key: apiKey,
            q: clientIp,
            aqi: 'no'
        })

        const response = await fetch(
            `${WEATHER_API_URL}/current.json?${params}`
        )

        const data = await response.json()

        if (!response.ok) {
            return res.status(response.status).json({
                error: data.error?.message || 'IP location detection failed',
                code: data.error?.code || null
            })
        }

        res.json({
            location: {
                name: data.location.name,
                region: data.location.region,
                country: data.location.country,
                lat: data.location.lat,
                lon: data.location.lon
            }
        })

    } catch (error) {

        console.error('Weather location detection error:', error)

        res.status(502).json({
            error: 'Unable to detect location'
        })

    }

})

module.exports = router