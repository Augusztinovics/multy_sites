const express = require('express')
const router = express.Router()

// GET /api/products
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
        },
        {
            id: 3,
            name: 'Headphones',
            price: 79
        }
    ]

    res.json(products)

})

module.exports = router