const express = require('express');
const router = express.Router();
const validator = require('validator');

// In-memory storage for reviews (in production, use a database)
let reviews = [
    {
        id: 1,
        name: "أحمد محمد",
        email: "ahmed@example.com",
        rating: 5,
        date: "2024-01-15",
        comment: "تجربة رائعة! الطعام لذيذ جداً والخدمة ممتازة. أنصح الجميع بزيارة المطعم.",
        avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80",
        approved: true
    },
    {
        id: 2,
        name: "فاطمة العلي",
        email: "fatima@example.com",
        rating: 5,
        date: "2024-01-10",
        comment: "أفضل مطعم إيطالي في الرياض! البيتزا رائعة والباستا لذيذة. سأعود مرة أخرى بالتأكيد.",
        avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80",
        approved: true
    },
    {
        id: 3,
        name: "عبدالله سالم",
        email: "abdullah@example.com",
        rating: 4,
        date: "2024-01-05",
        comment: "الطعام جيد جداً والأسعار معقولة. الخدمة كانت سريعة وممتازة.",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80",
        approved: true
    },
    {
        id: 4,
        name: "نورة أحمد",
        email: "nora@example.com",
        rating: 5,
        date: "2023-12-28",
        comment: "ديكور جميل وأجواء مريحة. الطعام طازج وشهي. التيراميسو كان ممتاز!",
        avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80",
        approved: true
    },
    {
        id: 5,
        name: "خالد العتيبي",
        email: "khalid@example.com",
        rating: 4,
        date: "2023-12-20",
        comment: "مطعم رائع بكل معنى الكلمة. أنصح بتجرية البيتزا الخاصة بالمطعم.",
        avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80",
        approved: true
    },
    {
        id: 6,
        name: "مريم سعيد",
        email: "mariam@example.com",
        rating: 5,
        date: "2023-12-15",
        comment: "خدمة عملاء ممتازة والطعام لذيذ. المكان نظيف ومرتب. سأزورهم مرة أخرى قريباً.",
        avatar: "https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80",
        approved: true
    }
];

// GET all reviews
router.get('/', (req, res) => {
    try {
        const { rating, approved, limit = 10, page = 1 } = req.query;
        let filteredReviews = [...reviews];

        // Filter by rating
        if (rating && rating !== 'all') {
            filteredReviews = filteredReviews.filter(review => review.rating === parseInt(rating));
        }

        // Filter by approval status (default to approved reviews for public view)
        if (approved !== undefined) {
            filteredReviews = filteredReviews.filter(review => review.approved === (approved === 'true'));
        } else {
            filteredReviews = filteredReviews.filter(review => review.approved === true);
        }

        // Pagination
        const startIndex = (parseInt(page) - 1) * parseInt(limit);
        const endIndex = startIndex + parseInt(limit);
        const paginatedReviews = filteredReviews.slice(startIndex, endIndex);

        res.json({
            success: true,
            data: paginatedReviews,
            pagination: {
                current: parseInt(page),
                limit: parseInt(limit),
                total: filteredReviews.length,
                pages: Math.ceil(filteredReviews.length / parseInt(limit))
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching reviews',
            error: error.message
        });
    }
});

// GET single review by ID
router.get('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const review = reviews.find(review => review.id === parseInt(id));

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Review not found'
            });
        }

        res.json({
            success: true,
            data: review
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching review',
            error: error.message
        });
    }
});

// POST new review
router.post('/', (req, res) => {
    try {
        const { name, email, rating, comment } = req.body;

        // Validation
        if (!name || !email || !rating || !comment) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: name, email, rating, comment'
            });
        }

        if (!validator.isEmail(email)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email address'
            });
        }

        if (!validator.isInt(rating.toString(), { min: 1, max: 5 })) {
            return res.status(400).json({
                success: false,
                message: 'Rating must be between 1 and 5'
            });
        }

        if (comment.length < 10 || comment.length > 500) {
            return res.status(400).json({
                success: false,
                message: 'Comment must be between 10 and 500 characters'
            });
        }

        const newReview = {
            id: Math.max(...reviews.map(review => review.id)) + 1,
            name: validator.escape(name),
            email: validator.normalizeEmail(email),
            rating: parseInt(rating),
            date: new Date().toISOString().split('T')[0],
            comment: validator.escape(comment),
            avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=dc2626&color=fff`,
            approved: false // Reviews need admin approval
        };

        reviews.unshift(newReview);

        res.status(201).json({
            success: true,
            message: 'Review submitted successfully! It will be visible after admin approval.',
            data: newReview
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error submitting review',
            error: error.message
        });
    }
});

// PUT update review (admin only)
router.put('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, rating, comment, approved } = req.body;

        const reviewIndex = reviews.findIndex(review => review.id === parseInt(id));

        if (reviewIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Review not found'
            });
        }

        // Update review
        const updatedReview = { ...reviews[reviewIndex] };
        if (name) updatedReview.name = validator.escape(name);
        if (email) {
            if (!validator.isEmail(email)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid email address'
                });
            }
            updatedReview.email = validator.normalizeEmail(email);
        }
        if (rating) {
            if (!validator.isInt(rating.toString(), { min: 1, max: 5 })) {
                return res.status(400).json({
                    success: false,
                    message: 'Rating must be between 1 and 5'
                });
            }
            updatedReview.rating = parseInt(rating);
        }
        if (comment) {
            if (comment.length < 10 || comment.length > 500) {
                return res.status(400).json({
                    success: false,
                    message: 'Comment must be between 10 and 500 characters'
                });
            }
            updatedReview.comment = validator.escape(comment);
        }
        if (approved !== undefined) updatedReview.approved = Boolean(approved);

        reviews[reviewIndex] = updatedReview;

        res.json({
            success: true,
            message: 'Review updated successfully',
            data: updatedReview
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating review',
            error: error.message
        });
    }
});

// DELETE review (admin only)
router.delete('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const reviewIndex = reviews.findIndex(review => review.id === parseInt(id));

        if (reviewIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Review not found'
            });
        }

        const deletedReview = reviews.splice(reviewIndex, 1)[0];

        res.json({
            success: true,
            message: 'Review deleted successfully',
            data: deletedReview
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting review',
            error: error.message
        });
    }
});

// GET review statistics
router.get('/stats/summary', (req, res) => {
    try {
        const approvedReviews = reviews.filter(review => review.approved === true);
        const totalReviews = approvedReviews.length;
        
        if (totalReviews === 0) {
            return res.json({
                success: true,
                data: {
                    total: 0,
                    averageRating: 0,
                    ratingDistribution: {
                        5: 0,
                        4: 0,
                        3: 0,
                        2: 0,
                        1: 0
                    }
                }
            });
        }

        const ratingSum = approvedReviews.reduce((sum, review) => sum + review.rating, 0);
        const averageRating = (ratingSum / totalReviews).toFixed(1);

        const ratingDistribution = {
            5: approvedReviews.filter(review => review.rating === 5).length,
            4: approvedReviews.filter(review => review.rating === 4).length,
            3: approvedReviews.filter(review => review.rating === 3).length,
            2: approvedReviews.filter(review => review.rating === 2).length,
            1: approvedReviews.filter(review => review.rating === 1).length
        };

        res.json({
            success: true,
            data: {
                total: totalReviews,
                averageRating: parseFloat(averageRating),
                ratingDistribution
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching review statistics',
            error: error.message
        });
    }
});

module.exports = router;
