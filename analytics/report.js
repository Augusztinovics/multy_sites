const sqlite3 = require('sqlite3').verbose()
const path = require('path')

const db = new sqlite3.Database(
    path.join(__dirname, 'analytics.db'),
    sqlite3.OPEN_READONLY,
    (err) => {
        if (err) {
            console.error('Database connection error:', err.message)
            return
        }

        console.log('\n========== AJNET ANALYTICS ==========\n')

        db.all(`
            SELECT
                site,
                page,
                language,
                SUM(views) AS views
            FROM page_views
            GROUP BY site, page, language
            ORDER BY views DESC
        `, (err, rows) => {
            if (err) {
                console.error('Report error:', err.message)
            } else if (rows.length === 0) {
                console.log('No page views recorded yet.')
            } else {
                console.table(rows)
            }

            db.close()
        })
    }
)