
// =========================
// DOM ELEMENTS
// =========================

const categoryToolsGrid = document.querySelector('#category-tools-grid')


// =========================
// CATEGORY CONFIGURATION
// =========================

const currentCategory = document.querySelector('main').dataset.category


// =========================
// LOAD CATALOGUE
// =========================

async function loadCategoryTools() {

    try {

        const response = await fetch('/assets/data/tools.json')

        if (!response.ok) {
            throw new Error(`Failed to load catalogue: ${response.status}`)
        }

        const catalogue = await response.json()

        renderCategoryTools(catalogue)

    } catch (error) {

        console.error('Category loading error:', error)

        categoryToolsGrid.textContent =
            'Unable to load tools. Please try again later.'

    }

}


// =========================
// RENDER CATEGORY TOOLS
// =========================

function renderCategoryTools(catalogue) {

    categoryToolsGrid.innerHTML = ''

    const categoryTools = catalogue.tools.filter(tool =>
        tool.category === currentCategory
    )

    if (categoryTools.length === 0) {

        categoryToolsGrid.textContent =
            'No tools are available in this category yet.'

        return

    }

    categoryTools.forEach(tool => {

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

        categoryToolsGrid.appendChild(card)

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

loadCategoryTools()
