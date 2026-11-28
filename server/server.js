
require('dotenv').config()
const express = require('express')
const path = require('path')
const fs = require('fs')

const app = express()
const PORT = Number(process.env.PORT) || 3000

const sitesDirectory = path.join(__dirname, '..', 'sites')

// Store all website applications
const siteApps = new Map()

// Create an independent Express application for each website
function loadSite(siteName) {

    const sitePath = path.join(sitesDirectory, siteName)
    const publicPath = path.join(sitePath, 'public')
    const configPath = path.join(sitePath, 'config.json')

    if (!fs.existsSync(publicPath) || !fs.existsSync(configPath)) {
        console.log(`Skipping ${siteName}: missing public folder or config`)
        return
    }

    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'))

    const siteApp = express()

    // Enable JSON request bodies
    siteApp.use(express.json())

    // Load API if enabled
    if (config.api === true) {

        const apiPath = path.join(sitePath, 'api', 'index.js')

        if (!fs.existsSync(apiPath)) {
            throw new Error(`API enabled but index.js missing: ${siteName}`)
        }

        const apiRouter = require(apiPath)

        siteApp.use('/api', apiRouter)

    }

    // Handle unknown API routes
    siteApp.use('/api', (req, res) => {
        res.status(404).json({
            error: 'API endpoint not found',
            path: req.originalUrl
        })
    })

    // Serve website files
    siteApp.use(express.static(publicPath))

    // Custom HTML 404 page
    siteApp.use((req, res) => {

        const errorPage = path.join(publicPath, '404.html')

        if (fs.existsSync(errorPage)) {
            return res.status(404).sendFile(errorPage)
        }

        res.status(404).send('404 - Page not found')

    })

    siteApps.set(siteName, siteApp)

    console.log(`Loaded: ${config.name}`)
    console.log(`API enabled: ${config.api === true}`)
}

// Load all website folders
function loadAllSites() {

    const folders = fs.readdirSync(sitesDirectory, {
        withFileTypes: true
    })

    folders.forEach(folder => {

        if (folder.isDirectory() && /^[a-z0-9-]+$/.test(folder.name)) {
            loadSite(folder.name)
        }

    })

    if (!siteApps.has('main')) {
        throw new Error('Main website is missing or could not be loaded')
    }
}

// Load websites at startup
loadAllSites()

// Identify requested website
app.use((req, res, next) => {

    const hostname = req.hostname.toLowerCase()

    let siteName = 'main'

    if (hostname !== 'localhost' && hostname !== 'main.localhost') {

        if (!hostname.endsWith('.localhost')) {
            return res.status(404).send('Website not found')
        }

        siteName = hostname.slice(0, -'.localhost'.length)

        if (!/^[a-z0-9-]+$/.test(siteName)) {
            return res.status(404).send('Website not found')
        }
    }

    let siteApp = siteApps.get(siteName)

    // Unknown subdomain falls back to main website
    if (!siteApp) {
        siteApp = siteApps.get('main')
    }

    // Handle request with the selected website application
    siteApp(req, res, next)

})

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`)
})
