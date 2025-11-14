const express = require('express');
const router = express.Router();
const validator = require('validator');

// In-memory storage for orders (in production, use a database)
let orders = [];
let orderIdCounter = 1;

// GET all orders (admin only)
router.get('/', (req, res) => {
    try {
        const { status } = req.query;
        let filteredOrders = [...orders];

        if (status && status !== 'all') {
            filteredOrders = filteredOrders.filter(order => order.status === status);
        }

        // Sort by creation date (newest first)
        filteredOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        res.json({
            success: true,
            data: filteredOrders,
            total: filteredOrders.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching orders',
            error: error.message
        });
    }
});

// GET single order by ID
router.get('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const order = orders.find(o => o.id === parseInt(id));

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        res.json({
            success: true,
            data: order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching order',
            error: error.message
        });
    }
});

// POST new order
router.post('/', (req, res) => {
    try {
        const { customerName, customerPhone, customerAddress, items, totalAmount, notes } = req.body;

        // Validation
        if (!customerName || !customerPhone || !items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: customerName, customerPhone, items'
            });
        }

        if (!validator.isMobilePhone(customerPhone, 'any')) {
            return res.status(400).json({
                success: false,
                message: 'Invalid phone number'
            });
        }

        if (!totalAmount || parseFloat(totalAmount) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Total amount must be greater than 0'
            });
        }

        // Validate items
        for (const item of items) {
            if (!item.id || !item.name || !item.price || !item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: 'Each item must have id, name, price, and quantity'
                });
            }
        }

        const newOrder = {
            id: orderIdCounter++,
            customerName: validator.escape(customerName),
            customerPhone: validator.escape(customerPhone),
            customerAddress: customerAddress ? validator.escape(customerAddress) : '',
            notes: notes ? validator.escape(notes) : '',
            items: items.map(item => ({
                id: parseInt(item.id),
                name: validator.escape(item.name),
                price: parseFloat(item.price),
                quantity: parseInt(item.quantity),
                subtotal: parseFloat(item.price) * parseInt(item.quantity)
            })),
            totalAmount: parseFloat(totalAmount),
            status: 'pending', // pending, confirmed, preparing, ready, delivered, cancelled
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        orders.push(newOrder);

        res.status(201).json({
            success: true,
            message: 'Order created successfully',
            data: newOrder
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating order',
            error: error.message
        });
    }
});

// PUT update order status (admin only)
router.put('/:id/status', (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status. Must be one of: ' + validStatuses.join(', ')
            });
        }

        const orderIndex = orders.findIndex(order => order.id === parseInt(id));

        if (orderIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        orders[orderIndex].status = status;
        orders[orderIndex].updatedAt = new Date().toISOString();

        res.json({
            success: true,
            message: 'Order status updated successfully',
            data: orders[orderIndex]
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating order status',
            error: error.message
        });
    }
});

// DELETE order (admin only)
router.delete('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const orderIndex = orders.findIndex(order => order.id === parseInt(id));

        if (orderIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        const deletedOrder = orders.splice(orderIndex, 1)[0];

        res.json({
            success: true,
            message: 'Order deleted successfully',
            data: deletedOrder
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting order',
            error: error.message
        });
    }
});

// GET order statistics (admin only)
router.get('/stats/summary', (req, res) => {
    try {
        const totalOrders = orders.length;
        const pendingOrders = orders.filter(o => o.status === 'pending').length;
        const confirmedOrders = orders.filter(o => o.status === 'confirmed').length;
        const preparingOrders = orders.filter(o => o.status === 'preparing').length;
        const readyOrders = orders.filter(o => o.status === 'ready').length;
        const deliveredOrders = orders.filter(o => o.status === 'delivered').length;
        const cancelledOrders = orders.filter(o => o.status === 'cancelled').length;

        const totalRevenue = orders
            .filter(o => o.status === 'delivered')
            .reduce((sum, order) => sum + order.totalAmount, 0);

        const todayOrders = orders.filter(order => {
            const orderDate = new Date(order.createdAt).toDateString();
            const today = new Date().toDateString();
            return orderDate === today;
        }).length;

        res.json({
            success: true,
            data: {
                totalOrders,
                pendingOrders,
                confirmedOrders,
                preparingOrders,
                readyOrders,
                deliveredOrders,
                cancelledOrders,
                totalRevenue,
                todayOrders
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching order statistics',
            error: error.message
        });
    }
});

module.exports = router;
