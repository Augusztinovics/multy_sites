const sqlite3 = require('sqlite3').verbose()
const path = require('path')

const db = new sqlite3.Database(
    path.join(__dirname, 'analytics.db'),
    sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE,
    (err) => {
        if (err) {
            console.error('Analytics database error:', err.message)
        } else {
            console.log('Analytics database connected.')
        }
    }
)

db.run(`
    CREATE TABLE IF NOT EXISTS page_views (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        site TEXT NOT NULL,
        page TEXT NOT NULL,
        language TEXT NOT NULL DEFAULT '',
        date TEXT NOT NULL,
        views INTEGER NOT NULL DEFAULT 0,
        UNIQUE(site, page, language, date)
    )
`)

function trackPageView({ site, page, language }) {
    const date = new Date().toISOString().slice(0, 10)

    db.run(`
        INSERT INTO page_views (site, page, language, date, views)
        VALUES (?, ?, ?, ?, 1)
        ON CONFLICT(site, page, language, date)
        DO UPDATE SET views = views + 1
    `, [site, page, language || '', date], (err) => {
        if (err) {
            console.error('Analytics tracking error:', err.message)
        }
    })
}

module.exports = {
    trackPageView,
    db
}