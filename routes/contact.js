const express = require('express');
const router = express.Router();
const validator = require('validator');

// In-memory storage for contact messages (in production, use a database)
let contactMessages = [];

// POST new contact message
router.post('/', (req, res) => {
    try {
        const { name, email, phone, subject, message } = req.body;

        // Validation
        if (!name || !email || !message) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: name, email, message'
            });
        }

        if (!validator.isLength(name, { min: 2, max: 50 })) {
            return res.status(400).json({
                success: false,
                message: 'Name must be between 2 and 50 characters'
            });
        }

        if (!validator.isEmail(email)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email address'
            });
        }

        if (phone && !validator.isMobilePhone(phone, 'ar-SA')) {
            return res.status(400).json({
                success: false,
                message: 'Invalid Saudi phone number'
            });
        }

        if (!validator.isLength(message, { min: 10, max: 1000 })) {
            return res.status(400).json({
                success: false,
                message: 'Message must be between 10 and 1000 characters'
            });
        }

        const newMessage = {
            id: contactMessages.length + 1,
            name: validator.escape(name),
            email: validator.normalizeEmail(email),
            phone: phone ? validator.escape(phone) : null,
            subject: subject ? validator.escape(subject) : 'General Inquiry',
            message: validator.escape(message),
            date: new Date().toISOString(),
            status: 'unread'
        };

        contactMessages.unshift(newMessage);

        // In a real application, you would send an email notification here
        console.log(`New contact message from ${name}: ${email}`);

        res.status(201).json({
            success: true,
            message: 'Your message has been sent successfully! We will contact you soon.',
            data: {
                id: newMessage.id,
                name: newMessage.name,
                email: newMessage.email,
                date: newMessage.date
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error sending message',
            error: error.message
        });
    }
});

// GET all contact messages (admin only)
router.get('/', (req, res) => {
    try {
        const { status, limit = 20, page = 1 } = req.query;
        let filteredMessages = [...contactMessages];

        // Filter by status
        if (status) {
            filteredMessages = filteredMessages.filter(msg => msg.status === status);
        }

        // Pagination
        const startIndex = (parseInt(page) - 1) * parseInt(limit);
        const endIndex = startIndex + parseInt(limit);
        const paginatedMessages = filteredMessages.slice(startIndex, endIndex);

        res.json({
            success: true,
            data: paginatedMessages,
            pagination: {
                current: parseInt(page),
                limit: parseInt(limit),
                total: filteredMessages.length,
                pages: Math.ceil(filteredMessages.length / parseInt(limit))
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching contact messages',
            error: error.message
        });
    }
});

// GET single contact message by ID (admin only)
router.get('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const message = contactMessages.find(msg => msg.id === parseInt(id));

        if (!message) {
            return res.status(404).json({
                success: false,
                message: 'Message not found'
            });
        }

        res.json({
            success: true,
            data: message
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching message',
            error: error.message
        });
    }
});

// PUT update message status (admin only)
router.put('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const messageIndex = contactMessages.findIndex(msg => msg.id === parseInt(id));

        if (messageIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Message not found'
            });
        }

        // Validate status
        const validStatuses = ['unread', 'read', 'responded', 'archived'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status. Must be one of: ' + validStatuses.join(', ')
            });
        }

        contactMessages[messageIndex].status = status;

        res.json({
            success: true,
            message: 'Message status updated successfully',
            data: contactMessages[messageIndex]
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating message status',
            error: error.message
        });
    }
});

// DELETE contact message (admin only)
router.delete('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const messageIndex = contactMessages.findIndex(msg => msg.id === parseInt(id));

        if (messageIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Message not found'
            });
        }

        const deletedMessage = contactMessages.splice(messageIndex, 1)[0];

        res.json({
            success: true,
            message: 'Message deleted successfully',
            data: deletedMessage
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting message',
            error: error.message
        });
    }
});

// GET contact statistics (admin only)
router.get('/stats/summary', (req, res) => {
    try {
        const total = contactMessages.length;
        const unread = contactMessages.filter(msg => msg.status === 'unread').length;
        const read = contactMessages.filter(msg => msg.status === 'read').length;
        const responded = contactMessages.filter(msg => msg.status === 'responded').length;
        const archived = contactMessages.filter(msg => msg.status === 'archived').length;

        res.json({
            success: true,
            data: {
                total,
                unread,
                read,
                responded,
                archived
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching contact statistics',
            error: error.message
        });
    }
});

module.exports = router;
