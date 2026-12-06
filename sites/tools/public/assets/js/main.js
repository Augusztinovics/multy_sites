
// =========================
// TOOL CATALOGUE
// =========================

let toolCatalogue = {
    categories: [],
    tools: []
}


// =========================
// DOM ELEMENTS
// =========================

const searchInput = document.querySelector('#tool-search-input')
const searchForm = document.querySelector('#tool-search-form')
const searchResultsMessage = document.querySelector('#search-results-message')

const popularToolsGrid = document.querySelector('#popular-tools-grid')
const categoryGrid = document.querySelector('#category-grid')


// =========================
// LOAD CATALOGUE
// =========================

async function loadCatalogue() {

    try {

        const response = await fetch('/assets/data/tools.json')

        if (!response.ok) {
            throw new Error(`Failed to load catalogue: ${response.status}`)
        }

        toolCatalogue = await response.json()

        renderCategories()
        renderPopularTools()

    } catch (error) {

        console.error('Catalogue loading error:', error)

        popularToolsGrid.textContent = 'Unable to load tools.'
        categoryGrid.textContent = 'Unable to load categories.'

    }

}


// =========================
// RENDER CATEGORIES
// =========================

function renderCategories() {

    categoryGrid.innerHTML = ''

    toolCatalogue.categories.forEach(category => {

        const categoryCard = document.createElement('article')
        categoryCard.className = 'category-card'

        const title = document.createElement('h3')
        title.textContent = category.name

        const description = document.createElement('p')
        description.textContent = `Browse ${category.name.toLowerCase()}.`

        const link = document.createElement('a')
        link.href = category.url
        link.textContent = 'Explore category'

        categoryCard.append(title, description, link)

        categoryGrid.appendChild(categoryCard)

    })

}


// =========================
// RENDER POPULAR TOOLS
// =========================

function renderPopularTools() {

    popularToolsGrid.innerHTML = ''

    const popularTools = toolCatalogue.tools.filter(tool => {

        return tool.popular === true && tool.status === 'available'

    })

    popularTools.forEach(tool => {

        const toolCard = document.createElement('article')
        toolCard.className = 'tool-card'

        const title = document.createElement('h3')
        title.textContent = tool.name

        const description = document.createElement('p')
        description.textContent = tool.description

        const link = document.createElement('a')
        link.href = tool.url
        link.textContent = 'Open tool'

        toolCard.append(title, description, link)

        popularToolsGrid.appendChild(toolCard)

    })

    if (popularTools.length === 0) {

        popularToolsGrid.textContent = 'Tools will be available soon.'

    }

}


// =========================
// TOOL SEARCH
// =========================

function searchTools() {

    const searchTerm = searchInput.value.trim().toLowerCase()

    const searchableCards = document.querySelectorAll(
        '#popular-tools-grid .tool-card, #category-grid .category-card'
    )

    let visibleCount = 0

    searchableCards.forEach(card => {

        const cardText = card.textContent.toLowerCase()

        const matches = cardText.includes(searchTerm)

        card.hidden = !matches

        if (matches) {
            visibleCount++
        }

    })


    if (searchTerm === '') {

        searchResultsMessage.hidden = true

    } else {

        searchResultsMessage.hidden = false

        if (visibleCount === 0) {

            searchResultsMessage.textContent =
                'No matching tools or categories found.'

        } else {

            searchResultsMessage.textContent =
                `${visibleCount} matching result${visibleCount === 1 ? '' : 's'} found.`

        }

    }

}

// =========================
// FOOTER
// =========================

const currentYear = document.querySelector('#current-year')

if (currentYear) {
    currentYear.textContent = new Date().getFullYear()
}


// =========================
// SEARCH EVENTS
// =========================

searchInput.addEventListener('input', searchTools)

// =========================
// INITIALIZE
// =========================

loadCatalogue()
