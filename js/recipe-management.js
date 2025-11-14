// Advanced Recipe Management and Costing System
class RecipeManagementSystem {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/recipes';
        this.recipes = [];
        this.ingredients = [];
        this.currentFilter = 'all';
        this.currentSort = 'name';
        this.searchTerm = '';
        this.charts = {};
        this.wsConnection = null;
        this.init();
    }

    init() {
        this.loadInitialData();
        this.setupEventListeners();
        this.connectWebSocket();
        this.initializeCharts();
    }

    async loadInitialData() {
        try {
            const response = await fetch(`${this.apiUrl}/recipe-management`);
            const result = await response.json();
            
            if (result.success) {
                this.recipes = result.data.recipes;
                this.ingredients = result.data.ingredients;
            } else {
                this.generateMockData();
            }
            
            this.renderRecipes();
            this.renderIngredients();
            this.updateStats();
            this.updateCharts();
        } catch (error) {
            console.error('Failed to load initial data:', error);
            this.generateMockData();
            this.renderRecipes();
            this.renderIngredients();
            this.updateStats();
            this.updateCharts();
        }
    }

    generateMockData() {
        // Generate mock recipes
        this.recipes = [
            {
                id: 1,
                name: 'باستا ألبفريدو',
                category: 'mains',
                description: 'باستا كريمية مع صلصة الجبن والكريمة',
                sellingPrice: 45,
                prepTime: 25,
                servings: 2,
                ingredients: [
                    { name: 'باستا', quantity: 200, unit: 'g', cost: 8 },
                    { name: 'كريمة طبخ', quantity: 100, unit: 'ml', cost: 6 },
                    { name: 'جبن بارميزان', quantity: 50, unit: 'g', cost: 12 },
                    { name: 'زبدة', quantity: 30, unit: 'g', cost: 4 },
                    { name: 'ثوم', quantity: 2, unit: 'piece', cost: 2 }
                ],
                totalCost: 32,
                profitMargin: 28.9,
                nutrition: {
                    calories: 520,
                    protein: 18,
                    carbs: 65,
                    fat: 22
                },
                allergens: ['dairy', 'gluten'],
                prepSteps: [
                    'سلق الباستا في ماء مالح لمدة 10 دقائق',
                    'تحمير الثوم في الزبدة',
                    'إضافة الكريمة والجبن والتقليب',
                    'خلط الباستا مع الصلصة والتقديم'
                ],
                popularity: 95,
                image: 'pasta.jpg'
            },
            {
                id: 2,
                name: 'بيتزا مارغريتا',
                category: 'mains',
                description: 'بيتزا إيطالية كلاسيكية مع صلصة الطماطم والجبن',
                sellingPrice: 38,
                prepTime: 20,
                servings: 2,
                ingredients: [
                    { name: 'عجينة بيتزا', quantity: 1, unit: 'piece', cost: 8 },
                    { name: 'صلصة طماطم', quantity: 100, unit: 'ml', cost: 4 },
                    { name: 'جبن موزاريلا', quantity: 150, unit: 'g', cost: 15 },
                    { name: 'ريحان', quantity: 10, unit: 'g', cost: 3 },
                    { name: 'زيت زيتون', quantity: 20, unit: 'ml', cost: 5 }
                ],
                totalCost: 35,
                profitMargin: 7.9,
                nutrition: {
                    calories: 280,
                    protein: 12,
                    carbs: 35,
                    fat: 10
                },
                allergens: ['gluten', 'dairy'],
                prepSteps: [
                    'تسخين الفرن إلى 220 درجة',
                    'فرد العجينة ووضع الصلصة',
                    'إضافة الجبن والريحان',
                    'خبز في الفرن لمدة 15 دقيقة'
                ],
                popularity: 88,
                image: 'pizza.jpg'
            },
            {
                id: 3,
                name: 'لازانيا',
                category: 'mains',
                description: 'لازانيا إيطالية مع اللحم المفروم والصلصة والجبن',
                sellingPrice: 42,
                prepTime: 45,
                servings: 4,
                ingredients: [
                    { name: 'رقائق لازانيا', quantity: 12, unit: 'piece', cost: 10 },
                    { name: 'لحم مفروم', quantity: 300, unit: 'g', cost: 18 },
                    { name: 'صلصة طماطم', quantity: 200, unit: 'ml', cost: 8 },
                    { name: 'جبن ريكوتا', quantity: 200, unit: 'g', cost: 12 },
                    { name: 'جبن موزاريلا', quantity: 100, unit: 'g', cost: 10 }
                ],
                totalCost: 58,
                profitMargin: -38.1,
                nutrition: {
                    calories: 380,
                    protein: 22,
                    carbs: 40,
                    fat: 15
                },
                allergens: ['gluten', 'dairy'],
                prepSteps: [
                    'سلق رقائق اللازانيا',
                    'تحضير الصلصة باللحم',
                    'ترتيب الطبقات في صينية',
                    'خبز في الفرن لمدة 30 دقيقة'
                ],
                popularity: 76,
                image: 'lasagna.jpg'
            },
            {
                id: 4,
                name: 'سلطة كيزر',
                category: 'appetizers',
                description: 'سلطة خضراء مع الدجاج والخضروات الطازجة',
                sellingPrice: 22,
                prepTime: 15,
                servings: 1,
                ingredients: [
                    { name: 'خس', quantity: 100, unit: 'g', cost: 3 },
                    { name: 'دجاج مشوي', quantity: 100, unit: 'g', cost: 8 },
                    { name: 'طماطم', quantity: 50, unit: 'g', cost: 2 },
                    { name: 'خيار', quantity: 50, unit: 'g', cost: 2 },
                    { name: 'صلصة كيزر', quantity: 30, unit: 'ml', cost: 4 }
                ],
                totalCost: 19,
                profitMargin: 13.6,
                nutrition: {
                    calories: 180,
                    protein: 15,
                    carbs: 8,
                    fat: 10
                },
                allergens: [],
                prepSteps: [
                    'تقطيع الخضروات الطازجة',
                    'تقطيع الدجاج المشوي',
                    'خلط المكونات مع الصلصة',
                    'التقديم في طبق التقديم'
                ],
                popularity: 65,
                image: 'salad.jpg'
            },
            {
                id: 5,
                name: 'تيشيز كيك',
                category: 'desserts',
                description: 'كيك الجبن الكريمي مع التوت البري',
                sellingPrice: 18,
                prepTime: 30,
                servings: 1,
                ingredients: [
                    { name: 'جبن كريمي', quantity: 150, unit: 'g', cost: 8 },
                    { name: 'سكريات', quantity: 50, unit: 'g', cost: 2 },
                    { name: 'بيض', quantity: 1, unit: 'piece', cost: 2 },
                    { name: 'توت بري', quantity: 30, unit: 'g', cost: 3 },
                    { name: 'بسكويت', quantity: 30, unit: 'g', cost: 2 }
                ],
                totalCost: 17,
                profitMargin: 5.6,
                nutrition: {
                    calories: 320,
                    protein: 6,
                    carbs: 28,
                    fat: 20
                },
                allergens: ['dairy', 'eggs'],
                prepSteps: [
                    'خلط الجبن مع السكريات والبيض',
                    'تحضير قاعدة البسكويت',
                    'خبز في الفرن لمدة 25 دقيقة',
                    'التبريد وإضافة التوت'
                ],
                popularity: 82,
                image: 'cheesecake.jpg'
            },
            {
                id: 6,
                name: 'عصير برتقال طازج',
                category: 'drinks',
                description: 'عصير برتقال طازج 100%',
                sellingPrice: 10,
                prepTime: 5,
                servings: 1,
                ingredients: [
                    { name: 'برتقال', quantity: 3, unit: 'piece', cost: 6 },
                    { name: 'سكر', quantity: 10, unit: 'g', cost: 1 },
                    { name: 'ماء', quantity: 50, unit: 'ml', cost: 0.5 }
                ],
                totalCost: 7.5,
                profitMargin: 25,
                nutrition: {
                    calories: 110,
                    protein: 1,
                    carbs: 25,
                    fat: 0
                },
                allergens: [],
                prepSteps: [
                    'عصر البرتقال',
                    'إضافة السكر والماء',
                    'الخلط والتقديم بالثلج'
                ],
                popularity: 70,
                image: 'juice.jpg'
            }
        ];

        // Generate mock ingredients
        this.ingredients = [
            { id: 1, name: 'باستا', category: 'grains', unit: 'g', price: 0.04, supplier: 'مورد الأغذية', stock: 5000 },
            { id: 2, name: 'كريمة طبخ', category: 'dairy', unit: 'ml', price: 0.06, supplier: 'الألبان الطازجة', stock: 10000 },
            { id: 3, name: 'جبن بارميزان', category: 'dairy', unit: 'g', price: 0.24, supplier: 'الألبان الطازجة', stock: 2000 },
            { id: 4, name: 'زبدة', category: 'dairy', unit: 'g', price: 0.13, supplier: 'الألبان الطازجة', stock: 3000 },
            { id: 5, name: 'ثوم', category: 'vegetables', unit: 'piece', price: 1, supplier: 'الخضروات الطازجة', stock: 500 },
            { id: 6, name: 'عجينة بيتزا', category: 'grains', unit: 'piece', price: 8, supplier: 'مخبوزات إيطالية', stock: 100 },
            { id: 7, name: 'صلصة طماطم', category: 'vegetables', unit: 'ml', price: 0.04, supplier: 'صلصات إيطالية', stock: 15000 },
            { id: 8, name: 'جبن موزاريلا', category: 'dairy', unit: 'g', price: 0.10, supplier: 'الألبان الطازجة', stock: 4000 },
            { id: 9, name: 'ريحان', category: 'vegetables', unit: 'g', price: 0.30, supplier: 'الأعشاب العطرية', stock: 500 },
            { id: 10, name: 'زيت زيتون', category: 'other', unit: 'ml', price: 0.25, supplier: 'زيوت طبيعية', stock: 5000 },
            { id: 11, name: 'رقائق لازانيا', category: 'grains', unit: 'piece', price: 0.83, supplier: 'مخبوزات إيطالية', stock: 200 },
            { id: 12, name: 'لحم مفروم', category: 'meat', unit: 'g', price: 0.06, supplier: 'اللحوم الطازجة', stock: 8000 },
            { id: 13, name: 'جبن ريكوتا', category: 'dairy', unit: 'g', price: 0.06, supplier: 'الألبان الطازجة', stock: 3000 },
            { id: 14, name: 'خس', category: 'vegetables', unit: 'g', price: 0.03, supplier: 'الخضروات الطازجة', stock: 2000 },
            { id: 15, name: 'دجاج مشوي', category: 'meat', unit: 'g', price: 0.08, supplier: 'الدواجن الطازجة', stock: 5000 },
            { id: 16, name: 'صلصة كيزر', category: 'other', unit: 'ml', price: 0.13, supplier: 'صلصات عالمية', stock: 3000 },
            { id: 17, name: 'جبن كريمي', category: 'dairy', unit: 'g', price: 0.05, supplier: 'الألبان الطازجة', stock: 4000 },
            { id: 18, name: 'سكريات', category: 'other', unit: 'g', price: 0.04, supplier: 'مواد السكر', stock: 10000 },
            { id: 19, name: 'بيض', category: 'other', unit: 'piece', price: 2, supplier: 'منتجات البيض', stock: 300 },
            { id: 20, name: 'توت بري', category: 'vegetables', unit: 'g', price: 0.10, supplier: 'الفواكه الطازجة', stock: 1000 },
            { id: 21, name: 'بسكويت', category: 'grains', unit: 'g', price: 0.07, supplier: 'مخبوزات حلوة', stock: 2000 },
            { id: 22, name: 'برتقال', category: 'vegetables', unit: 'piece', price: 2, supplier: 'الفواكه الطازجة', stock: 200 }
        ];
    }

    renderRecipes() {
        const container = document.getElementById('recipesGrid');
        if (!container) return;
        
        let filteredRecipes = this.getFilteredRecipes();
        
        if (filteredRecipes.length === 0) {
            container.innerHTML = '<div class="col-span-full text-center py-8 text-gray-500">لا توجد وصفات مطابقة</div>';
            return;
        }
        
        container.innerHTML = filteredRecipes.map(recipe => this.createRecipeCard(recipe)).join('');
    }

    createRecipeCard(recipe) {
        const profitClass = recipe.profitMargin >= 20 ? 'high' :
                           recipe.profitMargin >= 10 ? 'medium' : 'low';
        
        const profitIcon = recipe.profitMargin >= 20 ? 'fa-arrow-up' :
                          recipe.profitMargin >= 10 ? 'fa-minus' : 'fa-arrow-down';
        
        return `
            <div class="recipe-card" onclick="recipeManagement.showRecipeDetails(${recipe.id})">
                <div class="recipe-image">
                    <i class="fas fa-utensils text-6xl text-gray-400 flex items-center justify-center h-full"></i>
                </div>
                
                <div class="recipe-header">
                    <h3 class="text-lg font-bold">${recipe.name}</h3>
                    <p class="text-sm opacity-90">${this.getCategoryText(recipe.category)}</p>
                </div>
                
                <div class="recipe-content">
                    <div class="flex justify-between items-center mb-3">
                        <span class="text-2xl font-bold text-purple-600">${recipe.sellingPrice} ر.س</span>
                        <span class="profit-indicator ${profitClass}">
                            <i class="fas ${profitIcon} ml-1"></i>
                            ${Math.abs(recipe.profitMargin)}%
                        </span>
                    </div>
                    
                    <div class="grid grid-cols-2 gap-2 text-sm text-gray-600 mb-3">
                        <div>
                            <i class="fas fa-clock ml-1"></i>
                            ${recipe.prepTime} دقيقة
                        </div>
                        <div>
                            <i class="fas fa-users ml-1"></i>
                            ${recipe.servings} شخص
                        </div>
                    </div>
                    
                    <div class="cost-breakdown">
                        <div class="cost-item">
                            <span>تكلفة المكونات:</span>
                            <span>${recipe.totalCost} ر.س</span>
                        </div>
                        <div class="cost-item">
                            <span>سعر البيع:</span>
                            <span>${recipe.sellingPrice} ر.س</span>
                        </div>
                        <div class="cost-item">
                            <span>صافي الربح:</span>
                            <span>${(recipe.sellingPrice - recipe.totalCost).toFixed(2)} ر.س</span>
                        </div>
                    </div>
                    
                    <div class="flex gap-2 mt-3">
                        <span class="nutrition-badge calories">
                            <i class="fas fa-fire ml-1"></i>
                            ${recipe.nutrition.calories}
                        </span>
                        <span class="nutrition-badge protein">
                            <i class="fas fa-drumstick-bite ml-1"></i>
                            ${recipe.nutrition.protein}g
                        </span>
                        <span class="nutrition-badge carbs">
                            <i class="fas fa-bread-slice ml-1"></i>
                            ${recipe.nutrition.carbs}g
                        </span>
                    </div>
                    
                    <div class="flex gap-2 mt-3">
                        <button onclick="event.stopPropagation(); recipeManagement.editRecipe(${recipe.id})" class="flex-1 action-btn text-sm">
                            <i class="fas fa-edit ml-1"></i>
                            تعديل
                        </button>
                        <button onclick="event.stopPropagation(); recipeManagement.duplicateRecipe(${recipe.id})" class="flex-1 secondary-btn text-sm">
                            <i class="fas fa-copy ml-1"></i>
                            نسخ
                        </button>
                        <button onclick="event.stopPropagation(); recipeManagement.deleteRecipe(${recipe.id})" class="danger-btn text-sm">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    renderIngredients() {
        const container = document.getElementById('ingredientsList');
        if (!container) return;
        
        if (this.ingredients.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-4">لا توجد مكونات</p>';
            return;
        }
        
        container.innerHTML = this.ingredients.map(ingredient => this.createIngredientItem(ingredient)).join('');
    }

    createIngredientItem(ingredient) {
        const stockStatus = ingredient.stock < 100 ? 'text-red-600' :
                           ingredient.stock < 500 ? 'text-yellow-600' : 'text-green-600';
        
        return `
            <div class="ingredient-item">
                <div>
                    <div class="font-bold">${ingredient.name}</div>
                    <div class="text-sm text-gray-600">
                        ${this.getIngredientCategoryText(ingredient.category)} • 
                        ${ingredient.supplier}
                    </div>
                </div>
                <div class="text-left">
                    <div class="font-bold">${ingredient.price} ر.س/${ingredient.unit}</div>
                    <div class="text-sm ${stockStatus}">
                        المخزون: ${ingredient.stock} ${ingredient.unit}
                    </div>
                </div>
                <div class="flex gap-2">
                    <button onclick="recipeManagement.editIngredient(${ingredient.id})" class="text-sm bg-blue-600 text-white px-2 py-1 rounded">
                        تعديل
                    </button>
                    <button onclick="recipeManagement.deleteIngredient(${ingredient.id})" class="text-sm bg-red-600 text-white px-2 py-1 rounded">
                        حذف
                    </button>
                </div>
            </div>
        `;
    }

    updateStats() {
        const stats = {
            total: this.recipes.length,
            avgCost: this.recipes.reduce((sum, r) => sum + r.totalCost, 0) / this.recipes.length,
            avgProfit: this.recipes.reduce((sum, r) => sum + r.profitMargin, 0) / this.recipes.length,
            avgCalories: this.recipes.reduce((sum, r) => sum + r.nutrition.calories, 0) / this.recipes.length
        };
        
        document.getElementById('totalRecipes').textContent = stats.total;
        document.getElementById('avgCost').textContent = stats.avgCost.toFixed(1);
        document.getElementById('avgProfit').textContent = stats.avgProfit.toFixed(1) + '%';
        document.getElementById('avgCalories').textContent = Math.round(stats.avgCalories);
    }

    initializeCharts() {
        this.initializeCostByCategoryChart();
        this.initializeProfitChart();
    }

    initializeCostByCategoryChart() {
        const ctx = document.getElementById('costByCategoryChart');
        if (!ctx) return;
        
        const categoryCosts = this.calculateCategoryCosts();
        
        this.charts.costByCategory = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(categoryCosts),
                datasets: [{
                    data: Object.values(categoryCosts),
                    backgroundColor: [
                        '#7c3aed',
                        '#10b981',
                        '#f59e0b',
                        '#ef4444'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    initializeProfitChart() {
        const ctx = document.getElementById('profitChart');
        if (!ctx) return;
        
        const topProfitRecipes = this.recipes
            .sort((a, b) => b.profitMargin - a.profitMargin)
            .slice(0, 5);
        
        this.charts.profit = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: topProfitRecipes.map(r => r.name),
                datasets: [{
                    label: 'هامش الربح (%)',
                    data: topProfitRecipes.map(r => r.profitMargin),
                    backgroundColor: topProfitRecipes.map(r => 
                        r.profitMargin >= 20 ? '#10b981' :
                        r.profitMargin >= 10 ? '#f59e0b' : '#ef4444'
                    )
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    updateCharts() {
        Object.keys(this.charts).forEach(chartKey => {
            if (this.charts[chartKey]) {
                this.charts[chartKey].update();
            }
        });
    }

    calculateCategoryCosts() {
        const costs = {};
        
        this.recipes.forEach(recipe => {
            if (!costs[recipe.category]) {
                costs[recipe.category] = 0;
            }
            costs[recipe.category] += recipe.totalCost;
        });
        
        return costs;
    }

    // Filter and search methods
    getFilteredRecipes() {
        let filtered = this.recipes;
        
        if (this.currentFilter !== 'all') {
            filtered = filtered.filter(recipe => recipe.category === this.currentFilter);
        }
        
        if (this.searchTerm) {
            filtered = filtered.filter(recipe => 
                recipe.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                recipe.description.toLowerCase().includes(this.searchTerm.toLowerCase())
            );
        }
        
        return this.sortRecipes(filtered);
    }

    sortRecipes(recipes) {
        switch (this.currentSort) {
            case 'name':
                return recipes.sort((a, b) => a.name.localeCompare(b.name));
            case 'cost':
                return recipes.sort((a, b) => a.totalCost - b.totalCost);
            case 'profit':
                return recipes.sort((a, b) => b.profitMargin - a.profitMargin);
            case 'popularity':
                return recipes.sort((a, b) => b.popularity - a.popularity);
            default:
                return recipes;
        }
    }

    filterRecipes(category) {
        this.currentFilter = category;
        
        // Update filter UI
        document.querySelectorAll('.filter-chip').forEach(chip => {
            chip.classList.remove('active');
        });
        event.target.classList.add('active');
        
        this.renderRecipes();
    }

    searchRecipes(term) {
        this.searchTerm = term;
        this.renderRecipes();
    }

    sortRecipes(sortBy) {
        this.currentSort = sortBy;
        this.renderRecipes();
    }

    // Recipe management methods
    showRecipeDetails(recipeId) {
        const recipe = this.recipes.find(r => r.id === recipeId);
        if (!recipe) return;
        
        const modal = document.getElementById('recipeDetailsModal');
        const content = document.getElementById('recipeDetailsContent');
        
        content.innerHTML = `
            <div class="space-y-6">
                <div class="text-center">
                    <h2 class="text-2xl font-bold mb-2">${recipe.name}</h2>
                    <p class="text-gray-600">${recipe.description}</p>
                </div>
                
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div class="text-center">
                        <div class="text-2xl font-bold text-purple-600">${recipe.sellingPrice} ر.س</div>
                        <div class="text-sm text-gray-600">سعر البيع</div>
                    </div>
                    <div class="text-center">
                        <div class="text-2xl font-bold text-green-600">${recipe.totalCost} ر.س</div>
                        <div class="text-sm text-gray-600">التكلفة</div>
                    </div>
                    <div class="text-center">
                        <div class="text-2xl font-bold text-blue-600">${recipe.profitMargin}%</div>
                        <div class="text-sm text-gray-600">هامش الربح</div>
                    </div>
                    <div class="text-center">
                        <div class="text-2xl font-bold text-orange-600">${recipe.popularity}%</div>
                        <div class="text-sm text-gray-600">الشعبية</div>
                    </div>
                </div>
                
                <div>
                    <h3 class="font-bold text-lg mb-3">المكونات</h3>
                    <div class="space-y-2">
                        ${recipe.ingredients.map(ingredient => `
                            <div class="flex justify-between items-center p-3 bg-gray-50 rounded">
                                <span>${ingredient.name}</span>
                                <span>${ingredient.quantity} ${ingredient.unit} - ${ingredient.cost} ر.س</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div>
                    <h3 class="font-bold text-lg mb-3">خطوات التحضير</h3>
                    <div class="space-y-2">
                        ${recipe.prepSteps.map((step, index) => `
                            <div class="prep-step">
                                <div class="step-number">${index + 1}</div>
                                <div class="step-content">${step}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div>
                    <h3 class="font-bold text-lg mb-3">القيم الغذائية (لكل حصة)</h3>
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div class="text-center">
                            <div class="text-xl font-bold text-orange-600">${recipe.nutrition.calories}</div>
                            <div class="text-sm text-gray-600">سعرة حرارية</div>
                        </div>
                        <div class="text-center">
                            <div class="text-xl font-bold text-blue-600">${recipe.nutrition.protein}g</div>
                            <div class="text-sm text-gray-600">بروتين</div>
                        </div>
                        <div class="text-center">
                            <div class="text-xl font-bold text-green-600">${recipe.nutrition.carbs}g</div>
                            <div class="text-sm text-gray-600">كربوهيدرات</div>
                        </div>
                        <div class="text-center">
                            <div class="text-xl font-bold text-pink-600">${recipe.nutrition.fat}g</div>
                            <div class="text-sm text-gray-600">دهون</div>
                        </div>
                    </div>
                </div>
                
                ${recipe.allergens.length > 0 ? `
                    <div>
                        <h3 class="font-bold text-lg mb-3">مسببات الحساسية</h3>
                        <div class="flex flex-wrap gap-2">
                            ${recipe.allergens.map(allergen => `
                                <span class="allergen-badge ${allergen === 'nuts' || allergen === 'seafood' ? 'danger' : 'warning'}">
                                    ${this.getAllergenText(allergen)}
                                </span>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
                
                <div class="flex gap-3">
                    <button onclick="recipeManagement.editRecipe(${recipe.id}); recipeManagement.closeModal('recipeDetailsModal')" class="flex-1 action-btn">
                        تعديل الوصفة
                    </button>
                    <button onclick="recipeManagement.duplicateRecipe(${recipe.id}); recipeManagement.closeModal('recipeDetailsModal')" class="flex-1 secondary-btn">
                        نسخ الوصفة
                    </button>
                    <button onclick="recipeManagement.closeModal('recipeDetailsModal')" class="flex-1 secondary-btn">
                        إغلاق
                    </button>
                </div>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    showAddRecipeModal() {
        document.getElementById('addRecipeModal').classList.remove('hidden');
        this.addIngredientRow(); // Add first ingredient row
        this.addPrepStep(); // Add first preparation step
    }

    showCostAnalysis() {
        const modal = document.getElementById('costAnalysisModal');
        const content = document.getElementById('costAnalysisContent');
        
        const analysis = this.generateCostAnalysis();
        
        content.innerHTML = `
            <div class="space-y-6">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div class="bg-gray-50 p-4 rounded-lg">
                        <h3 class="font-bold mb-3">ملخص التكاليف</h3>
                        <div class="space-y-2">
                            <div class="flex justify-between">
                                <span>إجمالي تكاليف الوصفات:</span>
                                <span class="font-bold">${analysis.totalCost} ر.س</span>
                            </div>
                            <div class="flex justify-between">
                                <span>متوسط التكلفة:</span>
                                <span class="font-bold">${analysis.avgCost} ر.س</span>
                            </div>
                            <div class="flex justify-between">
                                <span>أعلى تكلفة:</span>
                                <span class="font-bold">${analysis.highestCostRecipe.name} (${analysis.highestCostRecipe.cost} ر.س)</span>
                            </div>
                            <div class="flex justify-between">
                                <span>أقل تكلفة:</span>
                                <span class="font-bold">${analysis.lowestCostRecipe.name} (${analysis.lowestCostRecipe.cost} ر.س)</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="bg-gray-50 p-4 rounded-lg">
                        <h3 class="font-bold mb-3">تحليل الربحية</h3>
                        <div class="space-y-2">
                            <div class="flex justify-between">
                                <span>متوسط هامش الربح:</span>
                                <span class="font-bold">${analysis.avgProfitMargin}%</span>
                            </div>
                            <div class="flex justify-between">
                                <span>أعلى ربحية:</span>
                                <span class="font-bold">${analysis.highestProfitRecipe.name} (${analysis.highestProfitRecipe.margin}%)</span>
                            </div>
                            <div class="flex justify-between">
                                <span>أقل ربحية:</span>
                                <span class="font-bold">${analysis.lowestProfitRecipe.name} (${analysis.lowestProfitRecipe.margin}%)</span>
                            </div>
                            <div class="flex justify-between">
                                <span>وصفات غير مربحة:</span>
                                <span class="font-bold text-red-600">${analysis.unprofitableCount}</span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div>
                    <h3 class="font-bold mb-3">توصيات لتحسين التكاليف</h3>
                    <div class="space-y-2">
                        ${analysis.recommendations.map(rec => `
                            <div class="flex items-start p-3 bg-yellow-50 rounded-lg">
                                <i class="fas fa-lightbulb text-yellow-600 ml-2 mt-1"></i>
                                <span>${rec}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="flex gap-3">
                    <button onclick="recipeManagement.exportCostAnalysis()" class="flex-1 action-btn">
                        <i class="fas fa-download ml-2"></i>
                        تصدير التحليل
                    </button>
                    <button onclick="recipeManagement.closeModal('costAnalysisModal')" class="flex-1 secondary-btn">
                        إغلاق
                    </button>
                </div>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    generateCostAnalysis() {
        const totalCost = this.recipes.reduce((sum, r) => sum + r.totalCost, 0);
        const avgCost = totalCost / this.recipes.length;
        const avgProfitMargin = this.recipes.reduce((sum, r) => sum + r.profitMargin, 0) / this.recipes.length;
        
        const highestCostRecipe = this.recipes.reduce((max, r) => r.totalCost > max.cost ? { name: r.name, cost: r.totalCost } : max, { name: '', cost: 0 });
        const lowestCostRecipe = this.recipes.reduce((min, r) => r.totalCost < min.cost ? { name: r.name, cost: r.totalCost } : min, { name: '', cost: Infinity });
        
        const highestProfitRecipe = this.recipes.reduce((max, r) => r.profitMargin > max.margin ? { name: r.name, margin: r.profitMargin } : max, { name: '', margin: 0 });
        const lowestProfitRecipe = this.recipes.reduce((min, r) => r.profitMargin < min.margin ? { name: r.name, margin: r.profitMargin } : min, { name: '', margin: 100 });
        
        const unprofitableCount = this.recipes.filter(r => r.profitMargin < 0).length;
        
        const recommendations = [
            'فكر في زيادة سعر الوصفات ذات هامش الربح المنخفض',
            'ابحث عن موردين بأسعار أفضل للمكونات باهظة الثمن',
            'قلل من هدر المكونات من خلال تحسين طرق التحضير',
            'استبدل المكونات الغالية ببدائل أقل تكلفة',
            'زيادة حجم الشراء للحصول على خصومات أفضل'
        ];
        
        return {
            totalCost: totalCost.toFixed(2),
            avgCost: avgCost.toFixed(2),
            avgProfitMargin: avgProfitMargin.toFixed(1),
            highestCostRecipe,
            lowestCostRecipe,
            highestProfitRecipe,
            lowestProfitRecipe,
            unprofitableCount,
            recommendations
        };
    }

    // Tab management
    switchTab(tabName) {
        // Hide all tabs
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });
        
        // Show selected tab
        document.getElementById(tabName + 'Tab').classList.add('active');
        
        // Update tab buttons
        document.querySelectorAll('.tab-button').forEach(btn => {
            btn.classList.remove('active');
        });
        event.target.classList.add('active');
    }

    // Form methods
    addIngredientRow() {
        const container = document.getElementById('ingredientsList');
        const row = document.createElement('div');
        row.className = 'ingredient-row';
        
        row.innerHTML = `
            <select class="form-select" name="ingredientName">
                <option value="">اختر المكون</option>
                ${this.ingredients.map(ing => `
                    <option value="${ing.name}">${ing.name} (${ing.price} ر.س/${ing.unit})</option>
                `).join('')}
            </select>
            <input type="number" class="form-input" name="ingredientQuantity" placeholder="الكمية" step="0.01">
            <select class="form-select" name="ingredientUnit">
                <option value="g">جرام</option>
                <option value="kg">كيلوجرام</option>
                <option value="ml">مليلتر</option>
                <option value="l">لتر</option>
                <option value="piece">قطعة</option>
            </select>
            <input type="number" class="form-input" name="ingredientCost" placeholder="التكلفة" step="0.01" readonly>
            <button type="button" onclick="this.parentElement.remove()" class="danger-btn">
                <i class="fas fa-trash"></i>
            </button>
        `;
        
        container.appendChild(row);
        
        // Add auto-calculation
        const quantityInput = row.querySelector('input[name="ingredientQuantity"]');
        const costInput = row.querySelector('input[name="ingredientCost"]');
        const nameSelect = row.querySelector('select[name="ingredientName"]');
        
        const calculateCost = () => {
            const ingredient = this.ingredients.find(ing => ing.name === nameSelect.value);
            if (ingredient && quantityInput.value) {
                const cost = (ingredient.price * quantityInput.value).toFixed(2);
                costInput.value = cost;
            }
        };
        
        nameSelect.addEventListener('change', calculateCost);
        quantityInput.addEventListener('input', calculateCost);
    }

    addPrepStep() {
        const container = document.getElementById('prepSteps');
        const stepNumber = container.children.length + 1;
        
        const step = document.createElement('div');
        step.className = 'flex items-center gap-2';
        
        step.innerHTML = `
            <div class="step-number">${stepNumber}</div>
            <input type="text" class="form-input flex-1" name="prepStep" placeholder="اكتب خطوة التحضير">
            <button type="button" onclick="this.parentElement.remove(); recipeManagement.renumberSteps()" class="danger-btn">
                <i class="fas fa-trash"></i>
            </button>
        `;
        
        container.appendChild(step);
    }

    renumberSteps() {
        const container = document.getElementById('prepSteps');
        const steps = container.querySelectorAll('.step-number');
        steps.forEach((step, index) => {
            step.textContent = index + 1;
        });
    }

    // Modal methods
    closeModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }

    showAddIngredientModal() {
        document.getElementById('addIngredientModal').classList.remove('hidden');
    }

    // Action methods
    async editRecipe(recipeId) {
        const recipe = this.recipes.find(r => r.id === recipeId);
        if (!recipe) return;
        
        // Fill form with recipe data
        document.getElementById('addRecipeModal').classList.remove('hidden');
        // Implementation would populate form fields
    }

    async duplicateRecipe(recipeId) {
        const recipe = this.recipes.find(r => r.id === recipeId);
        if (!recipe) return;
        
        const newRecipe = {
            ...recipe,
            id: this.recipes.length + 1,
            name: recipe.name + ' (نسخة)'
        };
        
        this.recipes.push(newRecipe);
        this.renderRecipes();
        this.updateStats();
        this.updateCharts();
        this.showNotification('تم نسخ الوصفة بنجاح', 'success');
    }

    async deleteRecipe(recipeId) {
        if (!confirm('هل أنت متأكد من حذف هذه الوصفة؟')) return;
        
        this.recipes = this.recipes.filter(r => r.id !== recipeId);
        this.renderRecipes();
        this.updateStats();
        this.updateCharts();
        this.showNotification('تم حذف الوصفة بنجاح', 'success');
    }

    async editIngredient(ingredientId) {
        const ingredient = this.ingredients.find(i => i.id === ingredientId);
        if (!ingredient) return;
        
        // Implementation would show edit modal
        this.showNotification('فتح تعديل المكون', 'info');
    }

    async deleteIngredient(ingredientId) {
        if (!confirm('هل أنت متأكد من حذف هذا المكون؟')) return;
        
        this.ingredients = this.ingredients.filter(i => i.id !== ingredientId);
        this.renderIngredients();
        this.showNotification('تم حذف المكون بنجاح', 'success');
    }

    exportRecipes() {
        this.showNotification('جاري تصدير الوصفات...', 'info');
        // Implementation would export to Excel/CSV
    }

    exportCostAnalysis() {
        this.showNotification('جاري تصدير تحليل التكاليف...', 'info');
        // Implementation would export analysis
    }

    refreshData() {
        this.loadInitialData();
        this.showNotification('تم تحديث البيانات', 'success');
    }

    // Utility methods
    getCategoryText(category) {
        const categories = {
            'appetizers': 'مقبلات',
            'mains': 'أطباق رئيسية',
            'desserts': 'حلويات',
            'drinks': 'مشروبات'
        };
        return categories[category] || category;
    }

    getIngredientCategoryText(category) {
        const categories = {
            'vegetables': 'خضروات',
            'meat': 'لحوم',
            'dairy': 'ألبان',
            'grains': 'حبوب',
            'spices': 'بهارات',
            'other': 'أخرى'
        };
        return categories[category] || category;
    }

    getAllergenText(allergen) {
        const allergens = {
            'gluten': 'قمح',
            'dairy': 'ألبان',
            'nuts': 'مكسرات',
            'seafood': 'مأكولات بحرية',
            'eggs': 'بيض'
        };
        return allergens[allergen] || allergen;
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `fixed top-4 left-1/2 transform -translate-x-1/2 z-50 p-4 rounded-lg shadow-lg text-white ${
            type === 'success' ? 'bg-green-500' :
            type === 'error' ? 'bg-red-500' :
            type === 'warning' ? 'bg-yellow-500' :
            'bg-blue-500'
        }`;
        notification.innerHTML = `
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
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 3000);
    }

    setupEventListeners() {
        // Add recipe form submission
        const addRecipeForm = document.getElementById('addRecipeForm');
        if (addRecipeForm) {
            addRecipeForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addNewRecipe(new FormData(addRecipeForm));
            });
        }
        
        // Add ingredient form submission
        const addIngredientForm = document.getElementById('addIngredientForm');
        if (addIngredientForm) {
            addIngredientForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addNewIngredient(new FormData(addIngredientForm));
            });
        }
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
            if (e.ctrlKey && e.key === 'n') {
                e.preventDefault();
                this.showAddRecipeModal();
            }
        });
    }

    closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.add('hidden');
        });
    }

    async addNewRecipe(formData) {
        try {
            const data = Object.fromEntries(formData);
            
            // Process ingredients
            const ingredients = [];
            const ingredientRows = document.querySelectorAll('#ingredientsList .ingredient-row');
            ingredientRows.forEach(row => {
                const name = row.querySelector('select[name="ingredientName"]').value;
                const quantity = row.querySelector('input[name="ingredientQuantity"]').value;
                const unit = row.querySelector('select[name="ingredientUnit"]').value;
                const cost = row.querySelector('input[name="ingredientCost"]').value;
                
                if (name && quantity) {
                    ingredients.push({
                        name,
                        quantity: parseFloat(quantity),
                        unit,
                        cost: parseFloat(cost)
                    });
                }
            });
            
            // Process preparation steps
            const prepSteps = [];
            const stepInputs = document.querySelectorAll('#prepSteps input[name="prepStep"]');
            stepInputs.forEach(input => {
                if (input.value.trim()) {
                    prepSteps.push(input.value.trim());
                }
            });
            
            // Process nutrition
            const nutrition = {
                calories: parseInt(data.calories) || 0,
                protein: parseFloat(data.protein) || 0,
                carbs: parseFloat(data.carbs) || 0,
                fat: parseFloat(data.fat) || 0
            };
            
            // Process allergens
            const allergens = [];
            document.querySelectorAll('input[name="allergens"]:checked').forEach(checkbox => {
                allergens.push(checkbox.value);
            });
            
            const totalCost = ingredients.reduce((sum, ing) => sum + ing.cost, 0);
            const profitMargin = ((data.sellingPrice - totalCost) / data.sellingPrice * 100).toFixed(1);
            
            const newRecipe = {
                id: this.recipes.length + 1,
                name: data.name,
                category: data.category,
                description: data.description,
                sellingPrice: parseFloat(data.sellingPrice),
                prepTime: parseInt(data.prepTime),
                servings: parseInt(data.servings),
                ingredients,
                totalCost,
                profitMargin: parseFloat(profitMargin),
                nutrition,
                allergens,
                prepSteps,
                popularity: 0,
                image: null
            };
            
            this.recipes.push(newRecipe);
            this.renderRecipes();
            this.updateStats();
            this.updateCharts();
            this.closeModal('addRecipeModal');
            this.showNotification('تم إضافة الوصفة بنجاح', 'success');
        } catch (error) {
            console.error('Add recipe error:', error);
            this.showNotification('حدث خطأ أثناء إضافة الوصفة', 'error');
        }
    }

    async addNewIngredient(formData) {
        try {
            const data = Object.fromEntries(formData);
            
            const newIngredient = {
                id: this.ingredients.length + 1,
                name: data.name,
                category: data.category,
                unit: data.unit,
                price: parseFloat(data.price),
                supplier: data.supplier,
                stock: 0
            };
            
            this.ingredients.push(newIngredient);
            this.renderIngredients();
            this.closeModal('addIngredientModal');
            this.showNotification('تم إضافة المكون بنجاح', 'success');
        } catch (error) {
            console.error('Add ingredient error:', error);
            this.showNotification('حدث خطأ أثناء إضافة المكون', 'error');
        }
    }

    // WebSocket methods
    connectWebSocket() {
        try {
            this.wsConnection = new WebSocket(this.wsUrl);
            
            this.wsConnection.onopen = () => {
                console.log('Recipe WebSocket connected');
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('Recipe WebSocket error:', error);
            };
            
            this.wsConnection.onclose = () => {
                console.log('Recipe WebSocket disconnected');
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect recipe WebSocket:', error);
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'recipe_update':
                this.handleRecipeUpdate(data.recipe);
                break;
            case 'ingredient_update':
                this.handleIngredientUpdate(data.ingredient);
                break;
        }
    }

    handleRecipeUpdate(recipe) {
        const index = this.recipes.findIndex(r => r.id === recipe.id);
        if (index !== -1) {
            this.recipes[index] = { ...this.recipes[index], ...recipe };
            this.renderRecipes();
            this.updateStats();
            this.updateCharts();
        }
    }

    handleIngredientUpdate(ingredient) {
        const index = this.ingredients.findIndex(i => i.id === ingredient.id);
        if (index !== -1) {
            this.ingredients[index] = { ...this.ingredients[index], ...ingredient };
            this.renderIngredients();
        }
    }
}

// Initialize recipe management when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.recipeManagement = new RecipeManagementSystem();
});

// Make recipeManagement globally accessible
window.recipeManagement = recipeManagement;
