# Multi-Site Hosting Platform

A Node.js and Express-based multi-site hosting platform that serves multiple independent websites through subdomains.

The project is designed to host multiple static websites with optional, site-specific API backends, using a single central server.

## Current Features

- Multiple websites hosted by one Express server.
- Automatic website selection based on the requested hostname.
- Independent configuration for each website.
- Static website hosting.
- Optional API backend for each website.
- Independent API routes per website.
- Custom 404 pages for each website.
- Fallback to the main website for unknown subdomains.
- Environment variable configuration using dotenv.

## Technology Stack

- **Node.js** – JavaScript runtime.
- **Express.js** – Web server and API routing.
- **dotenv** – Environment variable management.
- **CommonJS** – Node.js module system.

## Project Structure

```text
multi-site/
│
├── server/
│   └── server.js
│
├── sites/
│   ├── main/
│   │   ├── public/
│   │   │   ├── index.html
│   │   │   └── 404.html
│   │   └── config.json
│   │
│   ├── site1/
│   │   ├── public/
│   │   │   ├── index.html
│   │   │   └── 404.html
│   │   ├── api/
│   │   │   └── index.js
│   │   └── config.json
│   │
│   └── site2/
│       ├── public/
│       │   ├── index.html
│       │   └── 404.html
│       └── config.json
│
├── .env
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Installation

Install dependencies:

```bash
npm install
```

Required packages:

```bash
npm install express dotenv
```

## Configuration

### Environment variables

The central server uses a `.env` file located in the project root.

Example:

```env
PORT=3000
```

The `.env` file is excluded from Git to prevent private credentials and secrets from being committed.

The `.env.example` file provides a template for required environment variables.

### Website configuration

Every website has its own `config.json` file.

Example:

```json
{
    "name": "Site 1",
    "api": true
}
```

Configuration properties:

| Property | Description |
|---|---|
| `name` | Website display name |
| `api` | Enables or disables the website API |

If `api` is set to `true`, the website must contain an `api/index.js` file.

If `api` is set to `false`, API requests return a JSON 404 response.

## Running the Server

Start the server:

```bash
npm start
```

Start in development mode with automatic server restarts:

```bash
npm run dev
```

The default local address is:

```text
http://localhost:3000
```

## Local Website Routing

Websites are identified through their hostnames.

| URL | Website |
|---|---|
| `localhost:3000` | Main |
| `main.localhost:3000` | Main |
| `site1.localhost:3000` | Site 1 |
| `site2.localhost:3000` | Site 2 |
| `unknown.localhost:3000` | Main fallback |

Unknown subdomains fall back to the main website.

## API Routing

Each website can have its own independent API.

Example API structure:

```text
sites/
└── site1/
    └── api/
        └── index.js
```

Example API router:

```javascript
const express = require('express')
const router = express.Router()

router.get('/products', (req, res) => {

    const products = [
        {
            id: 1,
            name: 'Laptop',
            price: 899
        },
        {
            id: 2,
            name: 'Smartphone',
            price: 499
        }
    ]

    res.json(products)

})

module.exports = router
```

The central server mounts the router under `/api`.

The resulting endpoint is:

```text
http://site1.localhost:3000/api/products
```

Each website's API is isolated from the others.

Websites without an enabled API do not expose API endpoints.

Unknown API endpoints return JSON with HTTP status `404`.

## Error Handling

### Website 404

Each website can provide its own custom error page:

```text
public/404.html
```

Examples:

- `site1.localhost:3000/nonexisting` → Site 1's 404 page.
- `site2.localhost:3000/nonexisting` → Site 2's 404 page.

If a custom 404 page is missing, a default text response is returned.

### API 404

Unknown API endpoints return a JSON response:

```json
{
    "error": "API endpoint not found",
    "path": "/api/unknown"
}
```

The HTTP response status is `404`.

## Adding a New Website

1. Create a new folder inside `sites/`.
2. Create its `public/` folder.
3. Add an `index.html` file.
4. Add a `404.html` file.
5. Create a `config.json` file.
6. If required, create an `api/` folder and an `index.js` router.
7. Restart the server.

Example:

```text
sites/
└── newsite/
    ├── public/
    │   ├── index.html
    │   └── 404.html
    ├── api/
    │   └── index.js
    └── config.json
```

The website will become available at:

```text
http://newsite.localhost:3000
```

Website folders are discovered automatically when the server starts. Adding a new website therefore requires a server restart.

## Git Configuration

The `.gitignore` file should exclude:

```gitignore
node_modules/
.env
```

The `.env.example` file and project source code should be committed to Git.

## Current Development Status

**Implemented:**
- [x] Initial Express server.
- [x] Multiple local websites.
- [x] Automatic hostname detection.
- [x] Independent website configurations.
- [x] Optional website APIs.
- [x] Independent Express applications per website.
- [x] API routing under `/api`.
- [x] Custom website 404 pages.
- [x] Main website fallback for unknown subdomains.
- [x] Environment variable support.
- [x] Git configuration.

**Planned:**
- [ ] Improve website configuration and validation.
- [ ] Organize API routes into separate files.
- [ ] Add site-specific backend controllers and services.
- [ ] Database integration.
- [ ] User authentication and sessions.
- [ ] Production deployment on a Linux VPS.
- [ ] Domain and wildcard subdomain configuration.
- [ ] HTTPS support through a reverse proxy.
- [ ] Logging and error handling improvements.

---

*Project status: Early development / Local environment.*

*The current implementation is intended for local development. Additional security, validation, and production configuration will be required before public deployment.*