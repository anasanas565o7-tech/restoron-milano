const express = require('express');
const router = express.Router();
const validator = require('validator');
const upload = require('../middleware/upload');

// In-memory storage for menu items (in production, use a database)
let menuItems = [
    {
        id: 1,
        name: "Bruschetta Classica",
        description: "Toast with tomatoes, garlic, and basil",
        price: 25,
        category: "appetizers",
        image: "https://images.unsplash.com/photo-1572695157368-4eaae5736cf3?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
        available: true
    },
    {
        id: 2,
        name: "Caprese Salad",
        description: "Fresh mozzarella, tomatoes, and basil",
        price: 30,
        category: "appetizers",
        image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
        available: true
    },
    {
        id: 3,
        name: "Spaghetti Carbonara",
        description: "Pasta with eggs, bacon, and parmesan",
        price: 45,
        category: "pasta",
        image: "https://images.unsplash.com/photo-1612874742237-65262208888d?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
        available: true
    },
    {
        id: 4,
        name: "Margherita Pizza",
        description: "Classic pizza with tomato, mozzarella, and basil",
        price: 40,
        category: "pizza",
        image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
        available: true
    },
    {
        id: 5,
        name: "Chicken Parmesan",
        description: "Breaded chicken with marinara and cheese",
        price: 65,
        category: "mains",
        image: "https://images.unsplash.com/photo-1621996346565-e3dbc353d2e5?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
        available: true
    },
    {
        id: 6,
        name: "Tiramisu",
        description: "Coffee-flavored Italian dessert",
        price: 25,
        category: "desserts",
        image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
        available: true
    }
];

// GET all menu items
router.get('/', (req, res) => {
    try {
        const { category, available } = req.query;
        let filteredItems = [...menuItems];

        if (category && category !== 'all') {
            filteredItems = filteredItems.filter(item => item.category === category);
        }

        if (available !== undefined) {
            filteredItems = filteredItems.filter(item => item.available === (available === 'true'));
        }

        res.json({
            success: true,
            data: filteredItems,
            total: filteredItems.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching menu items',
            error: error.message
        });
    }
});

// GET single menu item by ID
router.get('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const item = menuItems.find(item => item.id === parseInt(id));

        if (!item) {
            return res.status(404).json({
                success: false,
                message: 'Menu item not found'
            });
        }

        res.json({
            success: true,
            data: item
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching menu item',
            error: error.message
        });
    }
});

// POST new menu item (admin only)
router.post('/', upload.single('image'), (req, res) => {
    try {
        const { name, description, price, category, available = true } = req.body;

        // Validation
        if (!name || !description || !price || !category) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: name, description, price, category'
            });
        }

        if (!validator.isFloat(price.toString(), { min: 0 })) {
            return res.status(400).json({
                success: false,
                message: 'Price must be a positive number'
            });
        }

        // Handle image - use uploaded file or fallback to URL
        let imageUrl = 'https://via.placeholder.com/400x300/cccccc/666666?text=No+Image';
        if (req.file) {
            // Use uploaded file
            imageUrl = `/uploads/${req.file.filename}`;
        } else if (req.body.image) {
            // Use provided URL
            imageUrl = validator.escape(req.body.image);
        }

        const newItem = {
            id: Math.max(...menuItems.map(item => item.id)) + 1,
            name: validator.escape(name),
            description: validator.escape(description),
            price: parseFloat(price),
            category: validator.escape(category),
            image: imageUrl,
            available: Boolean(available)
        };

        menuItems.push(newItem);

        res.status(201).json({
            success: true,
            message: 'Menu item created successfully',
            data: newItem
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating menu item',
            error: error.message
        });
    }
});

// PUT update menu item (admin only)
router.put('/:id', upload.single('image'), (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, price, category, available } = req.body;

        const itemIndex = menuItems.findIndex(item => item.id === parseInt(id));

        if (itemIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Menu item not found'
            });
        }

        // Update item
        const updatedItem = { ...menuItems[itemIndex] };
        if (name) updatedItem.name = validator.escape(name);
        if (description) updatedItem.description = validator.escape(description);
        if (price) {
            if (!validator.isFloat(price.toString(), { min: 0 })) {
                return res.status(400).json({
                    success: false,
                    message: 'Price must be a positive number'
                });
            }
            updatedItem.price = parseFloat(price);
        }
        if (category) updatedItem.category = validator.escape(category);
        if (available !== undefined) updatedItem.available = Boolean(available);

        // Handle image update
        if (req.file) {
            // Use uploaded file
            updatedItem.image = `/uploads/${req.file.filename}`;
        } else if (req.body.image && req.body.image !== updatedItem.image) {
            // Use provided URL if it's different
            updatedItem.image = validator.escape(req.body.image);
        }

        menuItems[itemIndex] = updatedItem;

        res.json({
            success: true,
            message: 'Menu item updated successfully',
            data: updatedItem
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating menu item',
            error: error.message
        });
    }
});

// DELETE menu item (admin only)
router.delete('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const itemIndex = menuItems.findIndex(item => item.id === parseInt(id));

        if (itemIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Menu item not found'
            });
        }

        const deletedItem = menuItems.splice(itemIndex, 1)[0];

        res.json({
            success: true,
            message: 'Menu item deleted successfully',
            data: deletedItem
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting menu item',
            error: error.message
        });
    }
});

// GET menu categories
router.get('/categories/list', (req, res) => {
    try {
        const categories = [...new Set(menuItems.map(item => item.category))];
        
        res.json({
            success: true,
            data: categories
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching categories',
            error: error.message
        });
    }
});

module.exports = router;
