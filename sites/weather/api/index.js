const express = require('express')
const router = express.Router()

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

        const params = new URLSearchParams({
            key: apiKey,
            q: location,
            days: '3',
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
router.get('/weather/detect', (req, res) => {

    res.json([]);

});

module.exports = router