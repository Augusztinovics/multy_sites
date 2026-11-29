
// =========================
// DOM ELEMENTS
// =========================

const searchInput = document.querySelector('#search-input')
const resultsHeading = document.querySelector('#results-heading')
const resultsMessage = document.querySelector('#results-message')
const resultsContainer = document.querySelector('#search-results')


// =========================
// LOAD CATALOGUE
// =========================

async function loadCatalogue() {

    try {

        const response = await fetch('/assets/data/tools.json')

        if (!response.ok) {
            throw new Error(`Failed to load catalogue: ${response.status}`)
        }

        const catalogue = await response.json()

        searchCatalogue(catalogue)

    } catch (error) {

        console.error('Search loading error:', error)

        resultsMessage.textContent =
            'Unable to load search results. Please try again later.'

    }

}


// =========================
// SEARCH CATALOGUE
// =========================

function searchCatalogue(catalogue) {

    const params = new URLSearchParams(window.location.search)

    const searchTerm = (params.get('q') || '').trim().toLowerCase()

    searchInput.value = searchTerm

    if (!searchTerm) {

        resultsHeading.textContent = 'Search Results'
        resultsMessage.textContent = 'Enter a search term to find a tool.'

        return

    }

    const matchingTools = catalogue.tools.filter(tool => {

        const category = catalogue.categories.find(
            item => item.id === tool.category
        )

        const searchableContent = [
            tool.name,
            tool.description,
            ...(tool.keywords || []),
            category ? category.name : ''
        ]

        return searchableContent.some(value =>
            value.toLowerCase().includes(searchTerm)
        )

    })

    renderResults(matchingTools, searchTerm)

}


// =========================
// RENDER RESULTS
// =========================

function renderResults(tools, searchTerm) {

    resultsContainer.innerHTML = ''

    resultsHeading.textContent = `Results for "${searchTerm}"`

    resultsMessage.textContent =
        `${tools.length} matching tool${tools.length === 1 ? '' : 's'} found.`

    if (tools.length === 0) {

        resultsMessage.textContent =
            'No matching tools found. Try a different search term.'

        return

    }

    tools.forEach(tool => {

        const card = document.createElement('article')
        card.className = 'tool-card'

        const title = document.createElement('h3')
        title.textContent = tool.name

        const description = document.createElement('p')
        description.textContent = tool.description

        card.append(title, description)

        if (tool.status === 'available') {

            const link = document.createElement('a')
            link.href = tool.url
            link.textContent = 'Open tool'

            card.appendChild(link)

        } else {

            const status = document.createElement('p')
            status.textContent = 'Coming soon'

            card.appendChild(status)

        }

        resultsContainer.appendChild(card)

    })

}


// =========================
// FOOTER
// =========================

document.querySelector('#current-year').textContent =
    new Date().getFullYear()


// =========================
// INITIALIZE
// =========================

loadCatalogue()
