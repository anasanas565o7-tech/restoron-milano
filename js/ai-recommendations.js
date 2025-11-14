// Advanced AI-Powered Recommendations System
class AIRecommendations {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.mlModel = null;
        this.userPreferences = {};
        this.orderHistory = [];
        this.menuItems = [];
        this.recommendations = [];
        this.isInitialized = false;
        this.init();
    }

    init() {
        this.loadUserData();
        this.loadMenuData();
        this.initializeMLModel();
        this.setupEventListeners();
        this.startPersonalizationEngine();
    }

    async loadUserData() {
        try {
            // Load user preferences
            const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
            this.userPreferences = {
                userId: user.id,
                dietaryRestrictions: user.dietaryRestrictions || [],
                favoriteCategories: user.favoriteCategories || [],
                spiceLevel: user.spiceLevel || 'medium',
                priceRange: user.priceRange || 'medium',
                allergies: user.allergies || [],
                cuisinePreferences: user.cuisinePreferences || ['italian'],
                orderFrequency: user.orderFrequency || 'occasional',
                avgOrderValue: user.avgOrderValue || 100
            };

            // Load order history
            const response = await fetch(`${this.apiUrl}/orders/user/${user.id}`);
            const result = await response.json();
            
            if (result.success) {
                this.orderHistory = result.data;
                this.analyzeOrderHistory();
            }
        } catch (error) {
            console.error('Failed to load user data:', error);
            this.generateMockUserData();
        }
    }

    async loadMenuData() {
        try {
            const response = await fetch(`${this.apiUrl}/menu`);
            const result = await response.json();
            
            if (result.success) {
                this.menuItems = result.data;
                this.preprocessMenuData();
            }
        } catch (error) {
            console.error('Failed to load menu data:', error);
            this.generateMockMenuData();
        }
    }

    initializeMLModel() {
        // Initialize machine learning model for recommendations
        this.mlModel = {
            // Collaborative filtering parameters
            collaborativeWeight: 0.4,
            // Content-based filtering parameters  
            contentWeight: 0.3,
            // Popularity-based parameters
            popularityWeight: 0.2,
            // Context-aware parameters
            contextWeight: 0.1,
            
            // User-item interaction matrix
            userItemMatrix: {},
            
            // Item features matrix
            itemFeatures: {},
            
            // User features
            userFeatures: {},
            
            // Similarity calculations
            cosineSimilarity: this.cosineSimilarity.bind(this),
            pearsonCorrelation: this.pearsonCorrelation.bind(this),
            jaccardSimilarity: this.jaccardSimilarity.bind(this)
        };

        this.isInitialized = true;
    }

    analyzeOrderHistory() {
        // Analyze order patterns
        const orderAnalysis = {
            totalOrders: this.orderHistory.length,
            totalSpent: this.orderHistory.reduce((sum, order) => sum + order.total, 0),
            avgOrderValue: this.orderHistory.reduce((sum, order) => sum + order.total, 0) / this.orderHistory.length,
            mostOrderedCategories: this.getMostOrderedCategories(),
            orderFrequency: this.calculateOrderFrequency(),
            preferredOrderTimes: this.getPreferredOrderTimes(),
            favoriteItems: this.getFavoriteItems(),
            orderPatterns: this.detectOrderPatterns()
        };

        // Update user preferences based on analysis
        this.userPreferences = {
            ...this.userPreferences,
            ...orderAnalysis
        };
    }

    getMostOrderedCategories() {
        const categoryCounts = {};
        
        this.orderHistory.forEach(order => {
            order.items.forEach(item => {
                categoryCounts[item.category] = (categoryCounts[item.category] || 0) + item.quantity;
            });
        });

        return Object.entries(categoryCounts)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 3)
            .map(([category]) => category);
    }

    calculateOrderFrequency() {
        if (this.orderHistory.length === 0) return 'none';
        
        const daysSinceFirstOrder = Math.floor(
            (Date.now() - new Date(this.orderHistory[0].date)) / (1000 * 60 * 60 * 24)
        );
        
        const ordersPerMonth = (this.orderHistory.length / daysSinceFirstOrder) * 30;
        
        if (ordersPerMonth > 8) return 'daily';
        if (ordersPerMonth > 4) return 'weekly';
        if (ordersPerMonth > 1) return 'bi-weekly';
        return 'monthly';
    }

    getPreferredOrderTimes() {
        const hourCounts = {};
        
        this.orderHistory.forEach(order => {
            const hour = new Date(order.date).getHours();
            hourCounts[hour] = (hourCounts[hour] || 0) + 1;
        });

        return Object.entries(hourCounts)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 2)
            .map(([hour]) => parseInt(hour));
    }

    getFavoriteItems() {
        const itemCounts = {};
        
        this.orderHistory.forEach(order => {
            order.items.forEach(item => {
                itemCounts[item.id] = (itemCounts[item.id] || 0) + item.quantity;
            });
        });

        return Object.entries(itemCounts)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 5)
            .map(([itemId]) => parseInt(itemId));
    }

    detectOrderPatterns() {
        const patterns = {
            weekendOrders: 0,
            weekdayOrders: 0,
            lunchOrders: 0,
            dinnerOrders: 0,
            largeOrders: 0,
            smallOrders: 0
        };

        this.orderHistory.forEach(order => {
            const date = new Date(order.date);
            const hour = date.getHours();
            const isWeekend = date.getDay() === 5 || date.getDay() === 6; // Friday/Saturday
            
            if (isWeekend) patterns.weekendOrders++;
            else patterns.weekdayOrders++;
            
            if (hour >= 11 && hour <= 15) patterns.lunchOrders++;
            else if (hour >= 17 && hour <= 22) patterns.dinnerOrders++;
            
            if (order.total > 150) patterns.largeOrders++;
            else patterns.smallOrders++;
        });

        return patterns;
    }

    preprocessMenuData() {
        // Extract features from menu items for ML model
        this.menuItems.forEach(item => {
            this.mlModel.itemFeatures[item.id] = {
                category: this.encodeCategory(item.category),
                price: this.normalizePrice(item.price),
                spiceLevel: this.encodeSpiceLevel(item.spiceLevel || 'medium'),
                dietary: this.encodeDietary(item.dietary || []),
                ingredients: this.extractIngredients(item.description),
                popularity: item.rating || 0,
                preparationTime: item.prepTime || 30,
                complexity: this.calculateComplexity(item)
            };
        });
    }

    encodeCategory(category) {
        const categories = ['appetizers', 'mains', 'desserts', 'beverages', 'salads', 'pasta', 'pizza', 'seafood'];
        return categories.indexOf(category.toLowerCase()) / categories.length;
    }

    normalizePrice(price) {
        // Normalize price to 0-1 range (assuming max price 200)
        return Math.min(price / 200, 1);
    }

    encodeSpiceLevel(level) {
        const levels = { 'mild': 0.25, 'medium': 0.5, 'hot': 0.75, 'very hot': 1 };
        return levels[level] || 0.5;
    }

    encodeDietary(dietary) {
        const dietaryTypes = ['vegetarian', 'vegan', 'gluten-free', 'dairy-free'];
        return dietaryTypes.map(type => dietary.includes(type) ? 1 : 0);
    }

    extractIngredients(description) {
        // Simple keyword extraction from description
        const commonIngredients = [
            'tomato', 'cheese', 'basil', 'olive', 'garlic', 'onion', 'pepper',
            'chicken', 'beef', 'pasta', 'rice', 'bread', 'egg', 'mushroom'
        ];
        
        const ingredients = [];
        const desc = description.toLowerCase();
        
        commonIngredients.forEach(ingredient => {
            if (desc.includes(ingredient)) {
                ingredients.push(ingredient);
            }
        });
        
        return ingredients;
    }

    calculateComplexity(item) {
        // Calculate complexity based on ingredients and preparation time
        const ingredientCount = this.extractIngredients(item.description).length;
        const prepTime = item.prepTime || 30;
        
        return Math.min((ingredientCount / 10 + prepTime / 60) / 2, 1);
    }

    // Similarity calculation methods
    cosineSimilarity(vec1, vec2) {
        if (!vec1 || !vec2 || vec1.length !== vec2.length) return 0;
        
        let dotProduct = 0;
        let magnitude1 = 0;
        let magnitude2 = 0;
        
        for (let i = 0; i < vec1.length; i++) {
            dotProduct += vec1[i] * vec2[i];
            magnitude1 += vec1[i] * vec1[i];
            magnitude2 += vec2[i] * vec2[i];
        }
        
        magnitude1 = Math.sqrt(magnitude1);
        magnitude2 = Math.sqrt(magnitude2);
        
        return magnitude1 && magnitude2 ? dotProduct / (magnitude1 * magnitude2) : 0;
    }

    pearsonCorrelation(vec1, vec2) {
        if (!vec1 || !vec2 || vec1.length !== vec2.length) return 0;
        
        const n = vec1.length;
        const sum1 = vec1.reduce((a, b) => a + b, 0);
        const sum2 = vec2.reduce((a, b) => a + b, 0);
        const sum1Sq = vec1.reduce((a, b) => a + b * b, 0);
        const sum2Sq = vec2.reduce((a, b) => a + b * b, 0);
        const pSum = vec1.reduce((total, val, i) => total + val * vec2[i], 0);
        
        const num = pSum - (sum1 * sum2 / n);
        const den = Math.sqrt((sum1Sq - sum1 * sum1 / n) * (sum2Sq - sum2 * sum2 / n));
        
        return den === 0 ? 0 : num / den;
    }

    jaccardSimilarity(set1, set2) {
        if (!set1 || !set2) return 0;
        
        const intersection = set1.filter(x => set2.includes(x)).length;
        const union = [...new Set([...set1, ...set2])].length;
        
        return union === 0 ? 0 : intersection / union;
    }

    // Main recommendation methods
    async generateRecommendations(context = {}) {
        if (!this.isInitialized) {
            await this.waitForInitialization();
        }

        const recommendations = {
            personalized: await this.getPersonalizedRecommendations(),
            trending: await this.getTrendingRecommendations(),
            contextual: await this.getContextualRecommendations(context),
            similar: await this.getSimilarItemsRecommendations(),
            complementary: await this.getComplementaryRecommendations(),
            seasonal: await this.getSeasonalRecommendations()
        };

        this.recommendations = this.combineRecommendations(recommendations);
        this.displayRecommendations();
        
        return this.recommendations;
    }

    async getPersonalizedRecommendations() {
        const userVector = this.createUserVector();
        const itemScores = [];

        this.menuItems.forEach(item => {
            const itemVector = this.createItemVector(item);
            const similarity = this.cosineSimilarity(userVector, itemVector);
            
            // Apply collaborative filtering
            const collaborativeScore = this.getCollaborativeScore(item.id);
            
            // Apply content-based filtering
            const contentScore = similarity;
            
            // Apply popularity score
            const popularityScore = this.getPopularityScore(item.id);
            
            // Combine scores with weights
            const finalScore = (
                collaborativeScore * this.mlModel.collaborativeWeight +
                contentScore * this.mlModel.contentWeight +
                popularityScore * this.mlModel.popularityWeight
            );

            itemScores.push({
                item: item,
                score: finalScore,
                reasons: this.generateRecommendationReasons(item, similarity, collaborativeScore, popularityScore)
            });
        });

        return itemScores
            .sort((a, b) => b.score - a.score)
            .slice(0, 10);
    }

    createUserVector() {
        return [
            this.encodeCategory(this.userPreferences.favoriteCategories[0] || 'mains'),
            this.normalizePrice(this.userPreferences.avgOrderValue || 100),
            this.encodeSpiceLevel(this.userPreferences.spiceLevel || 'medium'),
            ...this.encodeDietary(this.userPreferences.dietaryRestrictions || []),
            this.getOrderFrequencyScore(),
            this.getTimeOfDayScore()
        ];
    }

    createItemVector(item) {
        const features = this.mlModel.itemFeatures[item.id];
        return [
            features.category,
            features.price,
            features.spiceLevel,
            ...features.dietary,
            features.popularity,
            features.complexity
        ];
    }

    getOrderFrequencyScore() {
        const frequencies = {
            'none': 0,
            'monthly': 0.25,
            'bi-weekly': 0.5,
            'weekly': 0.75,
            'daily': 1
        };
        return frequencies[this.userPreferences.orderFrequency] || 0.5;
    }

    getTimeOfDayScore() {
        const hour = new Date().getHours();
        const preferredTimes = this.userPreferences.preferredOrderTimes || [12, 19];
        
        if (preferredTimes.includes(hour)) return 1;
        if (hour >= 11 && hour <= 15) return 0.8; // Lunch time
        if (hour >= 17 && hour <= 22) return 0.8; // Dinner time
        return 0.3;
    }

    getCollaborativeScore(itemId) {
        // Simplified collaborative filtering
        // In real implementation, this would use user-item matrix
        const similarUsers = this.findSimilarUsers();
        let score = 0;
        let count = 0;

        similarUsers.forEach(user => {
            const userRating = this.getUserRating(user.id, itemId);
            if (userRating > 0) {
                score += userRating;
                count++;
            }
        });

        return count > 0 ? score / count : 0.5;
    }

    findSimilarUsers() {
        // Find users with similar preferences
        // In real implementation, this would use actual user data
        return [
            { id: 'user1', similarity: 0.8 },
            { id: 'user2', similarity: 0.7 },
            { id: 'user3', similarity: 0.6 }
        ];
    }

    getUserRating(userId, itemId) {
        // Get user's rating for an item
        // In real implementation, this would query the database
        return Math.random() * 5; // Mock rating
    }

    getPopularityScore(itemId) {
        const item = this.menuItems.find(i => i.id === itemId);
        return item ? (item.rating || 0) / 5 : 0.5;
    }

    generateRecommendationReasons(item, similarity, collaborativeScore, popularityScore) {
        const reasons = [];

        if (similarity > 0.7) {
            reasons.push('يتماشى مع تفضيلاتك');
        }

        if (collaborativeScore > 0.7) {
            reasons.push('محبوب من عملاء مشابهين');
        }

        if (popularityScore > 0.8) {
            reasons.push('شائع جداً');
        }

        if (item.rating > 4.5) {
            reasons.push('تقييمات عالية');
        }

        if (this.userPreferences.favoriteCategories.includes(item.category)) {
            reasons.push('من فئتك المفضلة');
        }

        return reasons.slice(0, 3);
    }

    async getTrendingRecommendations() {
        // Get currently trending items
        const trending = this.menuItems
            .filter(item => item.isTrending || item.recentOrders > 10)
            .sort((a, b) => (b.recentOrders || 0) - (a.recentOrders || 0))
            .slice(0, 5);

        return trending.map(item => ({
            item: item,
            score: 0.8,
            reasons: ['رائج حالياً']
        }));
    }

    async getContextualRecommendations(context) {
        const contextual = [];
        const currentHour = new Date().getHours();
        const isWeekend = new Date().getDay() === 5 || new Date().getDay() === 6;

        // Time-based recommendations
        if (currentHour >= 11 && currentHour <= 15) {
            contextual.push(...this.getLunchRecommendations());
        } else if (currentHour >= 17 && currentHour <= 22) {
            contextual.push(...this.getDinnerRecommendations());
        }

        // Day-based recommendations
        if (isWeekend) {
            contextual.push(...this.getWeekendRecommendations());
        }

        // Weather-based recommendations (if available)
        if (context.weather) {
            contextual.push(...this.getWeatherRecommendations(context.weather));
        }

        return contextual.slice(0, 5);
    }

    getLunchRecommendations() {
        return this.menuItems
            .filter(item => item.category === 'salads' || item.category === 'appetizers' || item.prepTime < 20)
            .slice(0, 3)
            .map(item => ({
                item: item,
                score: 0.7,
                reasons: ['مناسب للغداء']
            }));
    }

    getDinnerRecommendations() {
        return this.menuItems
            .filter(item => item.category === 'mains' || item.category === 'pasta' || item.category === 'pizza')
            .slice(0, 3)
            .map(item => ({
                item: item,
                score: 0.7,
                reasons: ['مناسب للعشاء']
            }));
    }

    getWeekendRecommendations() {
        return this.menuItems
            .filter(item => item.isSpecial || item.category === 'mains')
            .slice(0, 3)
            .map(item => ({
                item: item,
                score: 0.6,
                reasons: ['مميز لعطلات نهاية الأسبوع']
            }));
    }

    getWeatherRecommendations(weather) {
        if (weather.temperature > 30) {
            return this.menuItems
                .filter(item => item.category === 'salads' || item.category === 'beverages')
                .slice(0, 2)
                .map(item => ({
                    item: item,
                    score: 0.6,
                    reasons: ['مناسب للطقس الحار']
                }));
        } else if (weather.temperature < 15) {
            return this.menuItems
                .filter(item => item.category === 'mains' || item.isHot)
                .slice(0, 2)
                .map(item => ({
                    item: item,
                    score: 0.6,
                    reasons: ['مناسب للطقس البارد']
                }));
        }
        return [];
    }

    async getSimilarItemsRecommendations() {
        const similar = [];
        const favoriteItems = this.userPreferences.favoriteItems || [];

        favoriteItems.forEach(favoriteItemId => {
            const favoriteItem = this.menuItems.find(i => i.id === favoriteItemId);
            if (favoriteItem) {
                const similarItems = this.findSimilarItems(favoriteItem, 3);
                similar.push(...similarItems);
            }
        });

        return similar.slice(0, 5);
    }

    findSimilarItems(targetItem, limit = 3) {
        const similarities = [];

        this.menuItems.forEach(item => {
            if (item.id !== targetItem.id) {
                const similarity = this.calculateItemSimilarity(targetItem, item);
                similarities.push({
                    item: item,
                    score: similarity,
                    reasons: [`مشابه لـ ${targetItem.name}`]
                });
            }
        });

        return similarities
            .sort((a, b) => b.score - a.score)
            .slice(0, limit);
    }

    calculateItemSimilarity(item1, item2) {
        const features1 = this.mlModel.itemFeatures[item1.id];
        const features2 = this.mlModel.itemFeatures[item2.id];

        if (!features1 || !features2) return 0;

        // Category similarity
        const categorySimilarity = features1.category === features2.category ? 1 : 0;

        // Price similarity
        const priceSimilarity = 1 - Math.abs(features1.price - features2.price);

        // Ingredient similarity
        const ingredientSimilarity = this.jaccardSimilarity(features1.ingredients, features2.ingredients);

        // Dietary similarity
        const dietarySimilarity = this.cosineSimilarity(features1.dietary, features2.dietary);

        // Weighted combination
        return (
            categorySimilarity * 0.4 +
            priceSimilarity * 0.2 +
            ingredientSimilarity * 0.3 +
            dietarySimilarity * 0.1
        );
    }

    async getComplementaryRecommendations() {
        // Get items that go well together
        const complementary = [];

        // Pizza and drinks
        const pizzas = this.menuItems.filter(item => item.category === 'pizza');
        const drinks = this.menuItems.filter(item => item.category === 'beverages');

        if (pizzas.length > 0 && drinks.length > 0) {
            complementary.push({
                item: drinks[0],
                score: 0.6,
                reasons: ['يكمل بيتزا بشكل ممتاز']
            });
        }

        // Pasta and salads
        const pastas = this.menuItems.filter(item => item.category === 'pasta');
        const salads = this.menuItems.filter(item => item.category === 'salads');

        if (pastas.length > 0 && salads.length > 0) {
            complementary.push({
                item: salads[0],
                score: 0.6,
                reasons: ['مقبلات مثالية للباستا']
            });
        }

        return complementary;
    }

    async getSeasonalRecommendations() {
        const month = new Date().getMonth();
        const seasonal = [];

        // Summer items (June-August)
        if (month >= 5 && month <= 7) {
            seasonal.push(...this.menuItems
                .filter(item => item.category === 'salads' || item.category === 'beverages' || item.isLight)
                .slice(0, 3)
                .map(item => ({
                    item: item,
                    score: 0.5,
                    reasons: ['مناسب لفصل الصيف']
                })));
        }

        // Winter items (December-February)
        if (month >= 11 || month <= 1) {
            seasonal.push(...this.menuItems
                .filter(item => item.category === 'mains' || item.isHot || item.isHearty)
                .slice(0, 3)
                .map(item => ({
                    item: item,
                    score: 0.5,
                    reasons: ['مناسب لفصل الشتاء']
                })));
        }

        return seasonal;
    }

    combineRecommendations(recommendations) {
        const combined = [];
        const seenItems = new Set();

        // Add personalized recommendations first
        recommendations.personalized.forEach(rec => {
            if (!seenItems.has(rec.item.id)) {
                combined.push(rec);
                seenItems.add(rec.item.id);
            }
        });

        // Add trending items
        recommendations.trending.forEach(rec => {
            if (!seenItems.has(rec.item.id)) {
                combined.push(rec);
                seenItems.add(rec.item.id);
            }
        });

        // Add contextual items
        recommendations.contextual.forEach(rec => {
            if (!seenItems.has(rec.item.id)) {
                combined.push(rec);
                seenItems.add(rec.item.id);
            }
        });

        // Add similar items
        recommendations.similar.forEach(rec => {
            if (!seenItems.has(rec.item.id)) {
                combined.push(rec);
                seenItems.add(rec.item.id);
            }
        });

        // Add complementary items
        recommendations.complementary.forEach(rec => {
            if (!seenItems.has(rec.item.id)) {
                combined.push(rec);
                seenItems.add(rec.item.id);
            }
        });

        // Add seasonal items
        recommendations.seasonal.forEach(rec => {
            if (!seenItems.has(rec.item.id)) {
                combined.push(rec);
                seenItems.add(rec.item.id);
            }
        });

        return combined.slice(0, 12); // Return top 12 recommendations
    }

    displayRecommendations() {
        this.displayPersonalizedRecommendations();
        this.displayTrendingRecommendations();
        this.displayContextualRecommendations();
    }

    displayPersonalizedRecommendations() {
        const container = document.getElementById('personalizedRecommendations');
        if (!container) return;

        const personalized = this.recommendations.slice(0, 6);
        
        container.innerHTML = `
            <h3 class="text-lg font-semibold mb-4 flex items-center">
                <i class="fas fa-magic text-purple-600 ml-2"></i>
                موصى به لك
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                ${personalized.map(rec => this.createRecommendationCard(rec)).join('')}
            </div>
        `;
    }

    displayTrendingRecommendations() {
        const container = document.getElementById('trendingRecommendations');
        if (!container) return;

        const trending = this.recommendations.filter(rec => 
            rec.reasons.includes('رائج حالياً')
        ).slice(0, 4);
        
        container.innerHTML = `
            <h3 class="text-lg font-semibold mb-4 flex items-center">
                <i class="fas fa-fire text-orange-600 ml-2"></i>
                رائج حالياً
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                ${trending.map(rec => this.createRecommendationCard(rec)).join('')}
            </div>
        `;
    }

    displayContextualRecommendations() {
        const container = document.getElementById('contextualRecommendations');
        if (!container) return;

        const contextual = this.recommendations.filter(rec => 
            rec.reasons.some(reason => 
                reason.includes('مناسب') || reason.includes('مشابه')
            )
        ).slice(0, 4);
        
        container.innerHTML = `
            <h3 class="text-lg font-semibold mb-4 flex items-center">
                <i class="fas fa-clock text-blue-600 ml-2"></i>
                قد يعجبك أيضاً
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                ${contextual.map(rec => this.createRecommendationCard(rec)).join('')}
            </div>
        `;
    }

    createRecommendationCard(recommendation) {
        const { item, score, reasons } = recommendation;
        
        return `
            <div class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition cursor-pointer" onclick="aiRecommendations.selectItem(${item.id})">
                <div class="relative">
                    <img src="${item.image || 'https://via.placeholder.com/300x200'}" alt="${item.name}" class="w-full h-48 object-cover">
                    <div class="absolute top-2 left-2 bg-purple-600 text-white px-2 py-1 rounded text-xs">
                        <i class="fas fa-star ml-1"></i>
                        ${(score * 5).toFixed(1)}
                    </div>
                </div>
                <div class="p-4">
                    <h4 class="font-semibold mb-2">${item.name}</h4>
                    <p class="text-gray-600 text-sm mb-2">${item.description}</p>
                    <div class="flex justify-between items-center mb-2">
                        <span class="text-lg font-bold text-purple-600">${item.price} ر.س</span>
                        <span class="text-sm text-gray-500">${item.prepTime || 30} دقيقة</span>
                    </div>
                    <div class="flex flex-wrap gap-1">
                        ${reasons.map(reason => `
                            <span class="bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs">
                                ${reason}
                            </span>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    selectItem(itemId) {
        const item = this.menuItems.find(i => i.id === itemId);
        if (item) {
            this.trackRecommendationClick(itemId);
            this.addToCart(item);
        }
    }

    trackRecommendationClick(itemId) {
        // Track when user clicks on a recommended item
        const clickData = {
            itemId: itemId,
            userId: this.userPreferences.userId,
            timestamp: Date.now(),
            recommendationType: 'personalized'
        };

        // Send to analytics
        fetch(`${this.apiUrl}/analytics/recommendation-click`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(clickData)
        }).catch(error => console.error('Failed to track recommendation click:', error));
    }

    addToCart(item) {
        // Add item to cart
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const existingItem = cart.find(cartItem => cartItem.id === item.id);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                ...item,
                quantity: 1
            });
        }

        localStorage.setItem('cart', JSON.stringify(cart));
        
        // Update cart UI
        this.updateCartUI();
        
        // Show success message
        this.showToast(`تمت إضافة ${item.name} إلى السلة`, 'success');
    }

    updateCartUI() {
        const cartCount = document.getElementById('cartCount');
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        
        if (cartCount) {
            cartCount.textContent = totalItems;
        }
    }

    setupEventListeners() {
        // Listen for user actions to improve recommendations
        document.addEventListener('addToCart', (e) => {
            this.updateUserPreferences(e.detail.item);
        });

        document.addEventListener('orderPlaced', (e) => {
            this.updateOrderHistory(e.detail.order);
            this.retrainModel();
        });

        document.addEventListener('reviewSubmitted', (e) => {
            this.updateItemRating(e.detail.itemId, e.detail.rating);
        });
    }

    updateUserPreferences(item) {
        // Update user preferences based on interactions
        if (!this.userPreferences.favoriteCategories.includes(item.category)) {
            this.userPreferences.favoriteCategories.push(item.category);
        }

        // Update average order value
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const cartTotal = cart.reduce((sum, cartItem) => sum + (cartItem.price * cartItem.quantity), 0);
        this.userPreferences.avgOrderValue = cartTotal;
    }

    updateOrderHistory(order) {
        this.orderHistory.push(order);
        this.analyzeOrderHistory();
    }

    updateItemRating(itemId, rating) {
        const item = this.menuItems.find(i => i.id === itemId);
        if (item) {
            item.rating = rating;
        }
    }

    startPersonalizationEngine() {
        // Start continuous learning and personalization
        setInterval(() => {
            this.updateRecommendations();
        }, 5 * 60 * 1000); // Update every 5 minutes
    }

    async retrainModel() {
        // Retrain ML model with new data
        console.log('Retraining recommendation model...');
        
        // In real implementation, this would trigger model retraining
        setTimeout(() => {
            console.log('Model retrained successfully');
        }, 2000);
    }

    updateRecommendations() {
        // Update recommendations in real-time
        this.generateRecommendations();
    }

    async waitForInitialization() {
        let attempts = 0;
        while (!this.isInitialized && attempts < 10) {
            await new Promise(resolve => setTimeout(resolve, 500));
            attempts++;
        }
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `fixed top-4 left-4 z-50 p-4 rounded-lg shadow-lg text-white ${
            type === 'success' ? 'bg-green-500' :
            type === 'error' ? 'bg-red-500' :
            type === 'warning' ? 'bg-yellow-500' :
            'bg-blue-500'
        }`;
        toast.innerHTML = `
            <div class="flex items-center">
                <i class="fas ${
                    type === 'success' ? 'fa-check-circle' :
                    type === 'error' ? 'fa-exclamation-circle' :
                    type === 'warning' ? 'fa-exclamation-triangle' :
                    'fa-info-circle'
                } ml-2"></i>
                <span>${message}</span>
            </div>
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            if (document.body.contains(toast)) {
                document.body.removeChild(toast);
            }
        }, 3000);
    }

    // Mock data generators for demo purposes
    generateMockUserData() {
        this.userPreferences = {
            userId: 'demo-user',
            dietaryRestrictions: [],
            favoriteCategories: ['pasta', 'pizza'],
            spiceLevel: 'medium',
            priceRange: 'medium',
            allergies: [],
            cuisinePreferences: ['italian'],
            orderFrequency: 'weekly',
            avgOrderValue: 120,
            favoriteItems: [1, 3, 5],
            preferredOrderTimes: [12, 19]
        };
    }

    generateMockMenuData() {
        this.menuItems = [
            {
                id: 1,
                name: 'بيتزا مارغريتا',
                category: 'pizza',
                price: 45,
                description: 'بيتزا كلاسيكية بصوص الطماطم وجبنة الموتزاريلا',
                rating: 4.5,
                prepTime: 25,
                isTrending: true,
                recentOrders: 15
            },
            {
                id: 2,
                name: 'باستا كربونارا',
                category: 'pasta',
                price: 38,
                description: 'باستا بكريمة البيض والجبن ولحم الخنزير',
                rating: 4.3,
                prepTime: 20,
                recentOrders: 12
            },
            {
                id: 3,
                name: 'سلطة قيصر',
                category: 'salads',
                price: 28,
                description: 'سلطة خضراء بالدجاج وصلصة القيصر',
                rating: 4.2,
                prepTime: 15,
                isLight: true
            },
            {
                id: 4,
                name: 'تيروميسو',
                category: 'desserts',
                price: 22,
                description: 'حلوى إيطالية كلاسيكية بالكاكاو والجبن',
                rating: 4.7,
                prepTime: 10
            },
            {
                id: 5,
                name: 'لازانيا',
                category: 'pasta',
                price: 42,
                description: 'لازانيا باللحم البقري والصلصة والجبن',
                rating: 4.4,
                prepTime: 30,
                isHearty: true
            }
        ];

        this.preprocessMenuData();
    }
}

// Initialize AI recommendations when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.aiRecommendations = new AIRecommendations();
});

// Make aiRecommendations globally accessible
window.aiRecommendations = aiRecommendations;
