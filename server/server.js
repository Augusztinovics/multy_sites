

require('dotenv').config()

const express = require('express')
const path = require('path')
const fs = require('fs')

const app = express()
const PORT = Number(process.env.PORT) || 3000

const sitesDirectory = path.join(__dirname, '..', 'sites')

const { trackPageView } = require('../analytics/tracker')

// Store all website applications
const siteApps = new Map()


// =========================
// HTML ESCAPING
// =========================

function escapeHtml(value) {

    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')

}


// =========================
// SEO METADATA
// =========================

function createSeoMetadata(config, language) {

    const baseUrl = String(config.url || '').replace(/\/+$/, '')

    const defaultLanguage = config.languages?.default || 'en'

    const supportedLanguages =
        config.languages?.supported || [defaultLanguage]

    const locales = config.seo?.locales || {}

    const page = locales[language]

    if (!baseUrl || !page) {
        return null
    }

    const canonicalUrl = `${baseUrl}/${language}/`

    // Generate language alternatives
    const alternateLinks = supportedLanguages
        .filter(lang => locales[lang])
        .map(lang => {

            const locale = locales[lang]

            const hreflang =
                locale.hreflang ||
                locale.htmlLang ||
                lang

            return `<link rel="alternate" hreflang="${escapeHtml(hreflang)}" href="${escapeHtml(baseUrl + '/' + lang + '/')}">`

        })
        .join('\n    ')

    // Default language alternative
    const defaultUrl = `${baseUrl}/${defaultLanguage}/`

    const metadata = `
    <title>${escapeHtml(page.title)}</title>

    <meta name="description" content="${escapeHtml(page.description)}">

    <link rel="canonical" href="${escapeHtml(canonicalUrl)}">

    ${alternateLinks}

    <link rel="alternate" hreflang="x-default" href="${escapeHtml(defaultUrl)}">

    <meta property="og:type" content="website">
    <meta property="og:title" content="${escapeHtml(page.title)}">
    <meta property="og:description" content="${escapeHtml(page.description)}">
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
    <meta property="og:site_name" content="${escapeHtml(config.name)}">
    <meta property="og:locale" content="${escapeHtml(page.ogLocale || (page.htmlLang || language).replace(/-/g, '_'))}">
    `.trim()

    // Generate structured data when enabled
    let structuredData = ''

    if (config.structuredData?.enabled === true) {

        const schema = {
            '@context': 'https://schema.org',
            '@type': config.structuredData.type || 'WebApplication',
            name: config.name,
            url: baseUrl,
            description: page.description,
            applicationCategory:
                config.structuredData.applicationCategory || 'WebApplication',
            operatingSystem:
                config.structuredData.operatingSystem || 'Any',
            inLanguage: supportedLanguages.map(lang =>
                locales[lang]?.htmlLang || lang
            )
        }

        if (Array.isArray(config.structuredData.features)) {
            schema.featureList = config.structuredData.features
        }

        // Prevent HTML/script injection through JSON values
        const json = JSON.stringify(schema, null, 4)
            .replace(/</g, '\\u003c')

        structuredData = `
    <script type="application/ld+json">
    ${json}
    </script>
        `.trim()

    }

    return {
        metadata: metadata + (structuredData ? '\n\n' + structuredData : ''),
        htmlLang: page.htmlLang || language
    }

}


// =========================
// LOAD WEBSITE
// =========================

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


    // =========================
    // API
    // =========================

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


    // =========================
    // LANGUAGE ROUTING
    // =========================

    if (config.languages?.enabled === true) {

        const defaultLanguage = config.languages.default || 'en'

        const supportedLanguages =
            config.languages.supported || [defaultLanguage]

        siteApp.use((req, res, next) => {

            // Ignore API requests
            if (req.path.startsWith('/api/')) {
                return next()
            }

            // Extract language from URL
            const match = req.path.match(/^\/([a-z]{2})(\/.*)?$/)

            if (match && supportedLanguages.includes(match[1])) {

                req.language = match[1]

                // Remove language prefix before serving files
                const queryIndex = req.url.indexOf('?')

                const queryString = queryIndex >= 0
                    ? req.url.slice(queryIndex)
                    : ''

                req.url = (match[2] || '/') + queryString

                return next()

            }

            next()

        })

    }

    // =========================
    // ANALYTICS
    // =========================

    siteApp.use((req, res, next) => {
        if (req.method !== 'GET' || req.path.startsWith('/api/')) {
            return next()
        }

        const page = new URL(req.originalUrl, 'http://localhost').pathname

        // Ignore requests for files such as CSS, JS, images and fonts.
        const isPageRequest =
            page.endsWith('/') ||
            page.endsWith('.html') ||
            !/\.[^/]+$/.test(page)

        if (!isPageRequest) {
            return next()
        }

        const language =
            req.language ||
            (config.languages?.enabled
                ? config.languages.default || 'en'
                : '')

        res.on('finish', () => {
            const contentType = res.getHeader('content-type') || ''

            const isHtmlResponse =
                res.statusCode === 304 ||
                (
                    res.statusCode === 200 &&
                    contentType.toString().includes('text/html')
                )

            if (!isHtmlResponse) return

            trackPageView({
                site: siteName,
                page,
                language
            })

            console.log('[Analytics] Page view:', siteName, page, res.statusCode)
        })

        next()
    })


    // =========================
    // SEO METADATA
    // =========================

    if (config.seo?.enabled === true) {

        const indexPath = path.join(publicPath, 'index.html')

        siteApp.use((req, res, next) => {

            // Only process homepage requests
            if (req.method !== 'GET' || req.path !== '/') {
                return next()
            }

            // Use URL language or configured default
            const language =
                req.language || config.languages?.default || 'en'

            const seo = createSeoMetadata(config, language)

            if (!seo) {
                return next()
            }

            fs.readFile(indexPath, 'utf8', (error, html) => {

                if (error) {
                    return next(error)
                }

                // Insert SEO metadata
                html = html.replace(
                    '<!-- SEO_METADATA -->',
                    seo.metadata
                )

                // Set correct HTML language
                html = html.replace(
                    /<html\s+lang="[^"]*"/i,
                    `<html lang="${escapeHtml(seo.htmlLang)}"`
                )

                res.type('html').send(html)

            })

        })

    }


    // =========================
    // STATIC WEBSITE FILES
    // =========================

    siteApp.use(express.static(publicPath))


    // =========================
    // CUSTOM 404 PAGE
    // =========================

    siteApp.use((req, res) => {

        const errorPage = path.join(publicPath, '404.html')

        if (fs.existsSync(errorPage)) {
            return res.status(404).sendFile(errorPage)
        }

        res.status(404).send('404 - Page not found')

    })


    // Save website application
    siteApps.set(siteName, siteApp)

    console.log(`Loaded: ${config.name}`)
    console.log(`API enabled: ${config.api === true}`)
    console.log(`SEO enabled: ${config.seo?.enabled === true}`)

}


// =========================
// LOAD ALL WEBSITES
// =========================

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


// =========================
// INITIALIZE WEBSITES
// =========================

loadAllSites()


// =========================
// IDENTIFY REQUESTED WEBSITE
// =========================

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

    // Handle request with selected website application
    siteApp(req, res, next)

})


// =========================
// START SERVER
// =========================

app.listen(PORT, () => {

    console.log(`Server running at http://localhost:${PORT}`)

})
