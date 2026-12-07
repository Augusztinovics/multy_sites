const express = require('express')
const router = express.Router()

// GET /api/weather/current
router.get('/weather/current', (req, res) => {

    res.json([]);

});

// GET /api/weather/forecast
router.get('/weather/forecast', (req, res) => {

    res.json([]);

});

// GET /api/weather/alerts
router.get('/weather/alerts', (req, res) => {

    res.json([]);

});

// GET /api/weather/search
router.get('/weather/search', (req, res) => {

    res.json([]);

});

// GET /api/weather/detect
router.get('/weather/detect', (req, res) => {

    res.json([]);

});

module.exports = router