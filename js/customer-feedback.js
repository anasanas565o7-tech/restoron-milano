// Advanced Customer Feedback and Survey System
class CustomerFeedbackSystem {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/feedback';
        this.feedback = [];
        this.surveys = [];
        this.currentFilter = 'all';
        this.currentSort = 'date';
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
            const response = await fetch(`${this.apiUrl}/customer-feedback`);
            const result = await response.json();
            
            if (result.success) {
                this.feedback = result.data.feedback;
                this.surveys = result.data.surveys;
            } else {
                this.generateMockData();
            }
            
            this.renderFeedback();
            this.renderSurveys();
            this.updateStats();
            this.updateCharts();
            this.generateKeywords();
        } catch (error) {
            console.error('Failed to load initial data:', error);
            this.generateMockData();
            this.renderFeedback();
            this.renderSurveys();
            this.updateStats();
            this.updateCharts();
            this.generateKeywords();
        }
    }

    generateMockData() {
        // Generate mock feedback
        this.feedback = [
            {
                id: 1,
                customerName: 'محمد أحمد',
                customerEmail: 'mohammed@email.com',
                rating: 5,
                comment: 'تجربة رائعة جداً! الطعام كان لذيذاً والخدمة ممتازة. سأعود بالتأكيد.',
                sentiment: 'positive',
                date: new Date('2024-01-15'),
                orderId: 101,
                items: ['باستا ألبفريدو', 'سلطة كيزر'],
                helpful: 12,
                response: null,
                tags: ['طعام', 'خدمة', 'تجربة ممتازة'],
                verified: true
            },
            {
                id: 2,
                customerName: 'فاطمة علي',
                customerEmail: 'fatima@email.com',
                rating: 4,
                comment: 'البيتزا كانت جيدة ولكن وقت الانتظار كان طويلاً قليلاً.',
                sentiment: 'neutral',
                date: new Date('2024-01-14'),
                orderId: 102,
                items: ['بيتزا مارغريتا'],
                helpful: 8,
                response: 'نشكرك على رأيك وسنحسن من سرعة الخدمة.',
                tags: ['بيتزا', 'وقت انتظار'],
                verified: true
            },
            {
                id: 3,
                customerName: 'عبدالله سالم',
                customerEmail: 'abdullah@email.com',
                rating: 2,
                comment: 'اللازانيا كانت باردة والجودة لم تكن كما توقعت. محبط جداً.',
                sentiment: 'negative',
                date: new Date('2024-01-13'),
                orderId: 103,
                items: ['لازانيا'],
                helpful: 5,
                response: 'نعتذر بشدة عن تجربتك السيئة. نود أن نقدم لك خصم 20% على طلبك القادم.',
                tags: ['لازانيا', 'جودة', 'باردة'],
                verified: false
            },
            {
                id: 4,
                customerName: 'نورا أحمد',
                customerEmail: 'nora@email.com',
                rating: 5,
                comment: 'تيشيز كيك كان رائعاً! أفضل حلويات جربتها في المطعم.',
                sentiment: 'positive',
                date: new Date('2024-01-12'),
                orderId: 104,
                items: ['تيشيز كيك', 'عصير برتقال'],
                helpful: 15,
                response: null,
                tags: ['حلويات', 'تيشيز كيك', 'رائع'],
                verified: true
            },
            {
                id: 5,
                customerName: 'خالد عمر',
                customerEmail: 'khalid@email.com',
                rating: 4,
                comment: 'سلطة كيزر كانت منعشة و صحية. الخدمة كانت جيدة.',
                sentiment: 'positive',
                date: new Date('2024-01-11'),
                orderId: 105,
                items: ['سلطة كيزر'],
                helpful: 10,
                response: null,
                tags: ['سلطة', 'صحي', 'منعش'],
                verified: true
            },
            {
                id: 6,
                customerName: 'سارة محمود',
                customerEmail: 'sara@email.com',
                rating: 3,
                comment: 'العصير كان جيداً ولكن الأسعار مرتفعة قليلاً.',
                sentiment: 'neutral',
                date: new Date('2024-01-10'),
                orderId: 106,
                items: ['عصير برتقال'],
                helpful: 6,
                response: 'نشكرك على رأيك. أسعارنا تعكس جودة المكونات الطازجة.',
                tags: ['عصير', 'أسعار', 'جودة'],
                verified: true
            }
        ];

        // Generate mock surveys
        this.surveys = [
            {
                id: 1,
                title: 'استبيان رضا العملاء',
                description: 'ساعدنا في تحسين خدماتنا من خلال مشاركتك رأيك',
                status: 'active',
                startDate: new Date('2024-01-01'),
                endDate: new Date('2024-01-31'),
                questions: [
                    {
                        id: 1,
                        type: 'rating',
                        question: 'كيف تقيم جودة الطعام؟',
                        required: true
                    },
                    {
                        id: 2,
                        type: 'multiple',
                        question: 'ما هي أكثر الأصناف التي أعجبتك؟',
                        options: ['مقبلات', 'أطباق رئيسية', 'حلويات', 'مشروبات'],
                        required: true
                    },
                    {
                        id: 3,
                        type: 'text',
                        question: 'ما هي اقتراحاتك للتحسين؟',
                        required: false
                    }
                ],
                responses: 45,
                targetAudience: 'all',
                createdDate: new Date('2024-01-01')
            },
            {
                id: 2,
                title: 'استبيان القائمة الجديدة',
                description: 'رأيك في الأصناف الجديدة يهمنا جداً',
                status: 'draft',
                startDate: new Date('2024-01-20'),
                endDate: new Date('2024-02-20'),
                questions: [
                    {
                        id: 1,
                        type: 'rating',
                        question: 'كيف تقيم الأصناف الجديدة؟',
                        required: true
                    },
                    {
                        id: 2,
                        type: 'checkbox',
                        question: 'ما هي الأصناف التي تود إضافتها؟',
                        options: ['أطباق بحرية', 'أطباق نباتية', 'حلويات جديدة', 'مشروبات خاصة'],
                        required: false
                    }
                ],
                responses: 0,
                targetAudience: 'regular',
                createdDate: new Date('2024-01-15')
            },
            {
                id: 3,
                title: 'استبيان تجربة التوصيل',
                description: 'نود معرفة رأيك في خدمة التوصيل',
                status: 'completed',
                startDate: new Date('2023-12-01'),
                endDate: new Date('2023-12-31'),
                questions: [
                    {
                        id: 1,
                        type: 'rating',
                        question: 'كيف تقيم سرعة التوصيل؟',
                        required: true
                    },
                    {
                        id: 2,
                        type: 'rating',
                        question: 'كيف تقيم جودة التغليف؟',
                        required: true
                    }
                ],
                responses: 120,
                targetAudience: 'delivery',
                createdDate: new Date('2023-12-01')
            }
        ];
    }

    renderFeedback() {
        const container = document.getElementById('feedbackList');
        if (!container) return;
        
        let filteredFeedback = this.getFilteredFeedback();
        
        if (filteredFeedback.length === 0) {
            container.innerHTML = '<div class="text-center py-8 text-gray-500">لا توجد آراء مطابقة</div>';
            return;
        }
        
        container.innerHTML = filteredFeedback.map(feedback => this.createFeedbackCard(feedback)).join('');
    }

    createFeedbackCard(feedback) {
        const stars = this.generateStars(feedback.rating);
        const sentimentClass = feedback.sentiment;
        const sentimentText = this.getSentimentText(feedback.sentiment);
        
        return `
            <div class="feedback-card" onclick="feedbackSystem.showFeedbackDetails(${feedback.id})">
                <div class="flex justify-between items-start mb-3">
                    <div>
                        <div class="flex items-center gap-2 mb-1">
                            <h4 class="font-bold">${feedback.customerName}</h4>
                            ${feedback.verified ? '<i class="fas fa-check-circle text-blue-500" title="موثق"></i>' : ''}
                        </div>
                        <div class="text-sm text-gray-600">
                            ${feedback.customerEmail} • ${this.formatDate(feedback.date)}
                        </div>
                    </div>
                    <div class="flex items-center gap-2">
                        <span class="sentiment-badge ${sentimentClass}">${sentimentText}</span>
                        <span class="text-sm text-gray-600">طلب #${feedback.orderId}</span>
                    </div>
                </div>
                
                <div class="rating-stars mb-3">
                    ${stars}
                </div>
                
                <p class="text-gray-700 mb-3">${feedback.comment}</p>
                
                <div class="flex flex-wrap gap-1 mb-3">
                    ${feedback.tags.map(tag => `
                        <span class="tag blue">${tag}</span>
                    `).join('')}
                </div>
                
                <div class="flex justify-between items-center">
                    <div class="flex items-center gap-4 text-sm text-gray-600">
                        <span>
                            <i class="fas fa-thumbs-up ml-1"></i>
                            مفيد (${feedback.helpful})
                        </span>
                        <span>
                            <i class="fas fa-utensils ml-1"></i>
                            ${feedback.items.join(', ')}
                        </span>
                    </div>
                    <div class="flex gap-2">
                        <button onclick="event.stopPropagation(); feedbackSystem.respondToFeedback(${feedback.id})" class="text-sm bg-blue-600 text-white px-2 py-1 rounded">
                            رد
                        </button>
                        <button onclick="event.stopPropagation(); feedbackSystem.markHelpful(${feedback.id})" class="text-sm bg-green-600 text-white px-2 py-1 rounded">
                            مفيد
                        </button>
                    </div>
                </div>
                
                ${feedback.response ? `
                    <div class="mt-3 p-3 bg-blue-50 rounded-lg">
                        <div class="text-sm font-bold text-blue-800 mb-1">رد المطعم:</div>
                        <div class="text-sm text-blue-700">${feedback.response}</div>
                    </div>
                ` : ''}
            </div>
        `;
    }

    renderSurveys() {
        const container = document.getElementById('surveysList');
        if (!container) return;
        
        if (this.surveys.length === 0) {
            container.innerHTML = '<div class="col-span-full text-center py-8 text-gray-500">لا توجد استبيانات</div>';
            return;
        }
        
        container.innerHTML = this.surveys.map(survey => this.createSurveyCard(survey)).join('');
    }

    createSurveyCard(survey) {
        const statusClass = survey.status;
        const statusText = this.getSurveyStatusText(survey.status);
        const progress = this.calculateSurveyProgress(survey);
        
        return `
            <div class="survey-card" onclick="feedbackSystem.showSurveyDetails(${survey.id})">
                <div class="flex justify-between items-start mb-3">
                    <h4 class="font-bold">${survey.title}</h4>
                    <span class="survey-status ${statusClass}">${statusText}</span>
                </div>
                
                <p class="text-gray-600 text-sm mb-3">${survey.description}</p>
                
                <div class="space-y-2 mb-3">
                    <div class="text-sm text-gray-600">
                        <i class="fas fa-calendar ml-1"></i>
                        ${this.formatDate(survey.startDate)} - ${this.formatDate(survey.endDate)}
                    </div>
                    <div class="text-sm text-gray-600">
                        <i class="fas fa-users ml-1"></i>
                        ${survey.responses} استجابة
                    </div>
                    <div class="text-sm text-gray-600">
                        <i class="fas fa-question-circle ml-1"></i>
                        ${survey.questions.length} سؤال
                    </div>
                </div>
                
                <div class="mb-3">
                    <div class="flex justify-between text-sm mb-1">
                        <span>التقدم</span>
                        <span>${progress}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progress}%"></div>
                    </div>
                </div>
                
                <div class="flex gap-2">
                    ${survey.status === 'active' ? `
                        <button onclick="event.stopPropagation(); feedbackSystem.shareSurvey(${survey.id})" class="flex-1 action-btn text-sm">
                            <i class="fas fa-share ml-1"></i>
                            مشاركة
                        </button>
                        <button onclick="event.stopPropagation(); feedbackSystem.pauseSurvey(${survey.id})" class="flex-1 secondary-btn text-sm">
                            <i class="fas fa-pause ml-1"></i>
                            إيقاف
                        </button>
                    ` : survey.status === 'draft' ? `
                        <button onclick="event.stopPropagation(); feedbackSystem.publishSurvey(${survey.id})" class="flex-1 action-btn text-sm">
                            <i class="fas fa-rocket ml-1"></i>
                            نشر
                        </button>
                        <button onclick="event.stopPropagation(); feedbackSystem.editSurvey(${survey.id})" class="flex-1 secondary-btn text-sm">
                            <i class="fas fa-edit ml-1"></i>
                            تعديل
                        </button>
                    ` : `
                        <button onclick="event.stopPropagation(); feedbackSystem.viewResults(${survey.id})" class="flex-1 action-btn text-sm">
                            <i class="fas fa-chart-bar ml-1"></i>
                            النتائج
                        </button>
                        <button onclick="event.stopPropagation(); feedbackSystem.duplicateSurvey(${survey.id})" class="flex-1 secondary-btn text-sm">
                            <i class="fas fa-copy ml-1"></i>
                            نسخ
                        </button>
                    `}
                    <button onclick="event.stopPropagation(); feedbackSystem.deleteSurvey(${survey.id})" class="danger-btn text-sm">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }

    updateStats() {
        const stats = {
            total: this.feedback.length,
            avgRating: this.feedback.reduce((sum, f) => sum + f.rating, 0) / this.feedback.length,
            positive: this.feedback.filter(f => f.sentiment === 'positive').length,
            activeSurveys: this.surveys.filter(s => s.status === 'active').length,
            responseRate: this.calculateResponseRate()
        };
        
        document.getElementById('totalFeedback').textContent = stats.total;
        document.getElementById('avgRating').textContent = stats.avgRating.toFixed(1);
        document.getElementById('positiveFeedback').textContent = Math.round((stats.positive / stats.total) * 100) + '%';
        document.getElementById('activeSurveys').textContent = stats.activeSurveys;
        document.getElementById('responseRate').textContent = stats.responseRate + '%';
    }

    initializeCharts() {
        this.initializeRatingDistributionChart();
        this.initializeFeedbackTrendChart();
        this.initializeItemRatingChart();
    }

    initializeRatingDistributionChart() {
        const ctx = document.getElementById('ratingDistributionChart');
        if (!ctx) return;
        
        const ratingCounts = this.calculateRatingDistribution();
        
        this.charts.ratingDistribution = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['5 نجوم', '4 نجوم', '3 نجوم', '2 نجوم', '1 نجمة'],
                datasets: [{
                    label: 'عدد الآراء',
                    data: Object.values(ratingCounts),
                    backgroundColor: [
                        '#10b981',
                        '#3b82f6',
                        '#f59e0b',
                        '#f97316',
                        '#ef4444'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    initializeFeedbackTrendChart() {
        const ctx = document.getElementById('feedbackTrendChart');
        if (!ctx) return;
        
        const trendData = this.calculateFeedbackTrend();
        
        this.charts.feedbackTrend = new Chart(ctx, {
            type: 'line',
            data: {
                labels: trendData.labels,
                datasets: [{
                    label: 'الآراء الإيجابية',
                    data: trendData.positive,
                    borderColor: '#10b981',
                    backgroundColor: '#10b98120',
                    tension: 0.4
                }, {
                    label: 'الآراء السلبية',
                    data: trendData.negative,
                    borderColor: '#ef4444',
                    backgroundColor: '#ef444420',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    initializeItemRatingChart() {
        const ctx = document.getElementById('itemRatingChart');
        if (!ctx) return;
        
        const itemRatings = this.calculateItemRatings();
        
        this.charts.itemRating = new Chart(ctx, {
            type: 'horizontalBar',
            data: {
                labels: Object.keys(itemRatings),
                datasets: [{
                    label: 'متوسط التقييم',
                    data: Object.values(itemRatings),
                    backgroundColor: '#7c3aed'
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
                        beginAtZero: true,
                        max: 5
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

    generateKeywords() {
        const container = document.getElementById('keywordsCloud');
        if (!container) return;
        
        const keywords = this.extractKeywords();
        
        container.innerHTML = keywords.map(keyword => `
            <span class="tag ${keyword.size === 'large' ? 'green' : keyword.size === 'medium' ? 'blue' : 'red'}" style="font-size: ${keyword.fontSize}px">
                ${keyword.word} (${keyword.count})
            </span>
        `).join('');
    }

    // Filter and search methods
    getFilteredFeedback() {
        let filtered = this.feedback;
        
        if (this.currentFilter !== 'all') {
            filtered = filtered.filter(feedback => feedback.sentiment === this.currentFilter);
        }
        
        if (this.searchTerm) {
            filtered = filtered.filter(feedback => 
                feedback.comment.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                feedback.customerName.toLowerCase().includes(this.searchTerm.toLowerCase())
            );
        }
        
        return this.sortFeedback(filtered);
    }

    sortFeedback(feedback) {
        switch (this.currentSort) {
            case 'date':
                return feedback.sort((a, b) => b.date - a.date);
            case 'rating':
                return feedback.sort((a, b) => b.rating - a.rating);
            case 'helpful':
                return feedback.sort((a, b) => b.helpful - a.helpful);
            default:
                return feedback;
        }
    }

    filterFeedback(sentiment) {
        this.currentFilter = sentiment;
        
        // Update filter UI
        document.querySelectorAll('.filter-chip').forEach(chip => {
            chip.classList.remove('active');
        });
        event.target.classList.add('active');
        
        this.renderFeedback();
    }

    searchFeedback(term) {
        this.searchTerm = term;
        this.renderFeedback();
    }

    sortFeedback(sortBy) {
        this.currentSort = sortBy;
        this.renderFeedback();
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

    // Modal methods
    showFeedbackDetails(feedbackId) {
        const feedback = this.feedback.find(f => f.id === feedbackId);
        if (!feedback) return;
        
        const modal = document.getElementById('feedbackDetailsModal');
        const content = document.getElementById('feedbackDetailsContent');
        
        content.innerHTML = `
            <div class="space-y-4">
                <div class="flex justify-between items-start">
                    <div>
                        <h3 class="text-xl font-bold">${feedback.customerName}</h3>
                        <p class="text-gray-600">${feedback.customerEmail}</p>
                    </div>
                    <div class="text-left">
                        <div class="text-sm text-gray-600">${this.formatDate(feedback.date)}</div>
                        <div class="text-sm text-gray-600">طلب #${feedback.orderId}</div>
                    </div>
                </div>
                
                <div class="rating-stars">
                    ${this.generateStars(feedback.rating)}
                </div>
                
                <div>
                    <h4 class="font-bold mb-2">التعليق:</h4>
                    <p class="text-gray-700">${feedback.comment}</p>
                </div>
                
                <div>
                    <h4 class="font-bold mb-2">الأصناف:</h4>
                    <div class="flex flex-wrap gap-2">
                        ${feedback.items.map(item => `
                            <span class="tag blue">${item}</span>
                        `).join('')}
                    </div>
                </div>
                
                <div>
                    <h4 class="font-bold mb-2">الكلمات المفتاحية:</h4>
                    <div class="flex flex-wrap gap-2">
                        ${feedback.tags.map(tag => `
                            <span class="tag green">${tag}</span>
                        `).join('')}
                    </div>
                </div>
                
                <div class="flex justify-between items-center">
                    <div class="text-sm text-gray-600">
                        <i class="fas fa-thumbs-up ml-1"></i>
                        ${feedback.helpful} شخص وجد هذا الرأي مفيداً
                    </div>
                    <span class="sentiment-badge ${feedback.sentiment}">${this.getSentimentText(feedback.sentiment)}</span>
                </div>
                
                ${feedback.response ? `
                    <div class="p-4 bg-blue-50 rounded-lg">
                        <h4 class="font-bold text-blue-800 mb-2">رد المطعم:</h4>
                        <p class="text-blue-700">${feedback.response}</p>
                    </div>
                ` : ''}
                
                <div class="flex gap-3">
                    ${!feedback.response ? `
                        <button onclick="feedbackSystem.respondToFeedback(${feedback.id}); feedbackSystem.closeModal('feedbackDetailsModal')" class="flex-1 action-btn">
                            إضافة رد
                        </button>
                    ` : ''}
                    <button onclick="feedbackSystem.markHelpful(${feedback.id})" class="flex-1 secondary-btn">
                        <i class="fas fa-thumbs-up ml-2"></i>
                        مفيد
                    </button>
                    <button onclick="feedbackSystem.closeModal('feedbackDetailsModal')" class="flex-1 secondary-btn">
                        إغلاق
                    </button>
                </div>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    showCreateSurveyModal() {
        document.getElementById('createSurveyModal').classList.remove('hidden');
        this.addQuestion(); // Add first question
    }

    showFeedbackModal() {
        document.getElementById('feedbackRequestModal').classList.remove('hidden');
        this.populateCustomerOptions();
    }

    closeModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }

    // Survey methods
    addQuestion() {
        const container = document.getElementById('questionsList');
        const questionNumber = container.children.length + 1;
        
        const question = document.createElement('div');
        question.className = 'question-item';
        
        question.innerHTML = `
            <div class="flex justify-between items-center mb-2">
                <h4 class="font-bold">سؤال ${questionNumber}</h4>
                <button type="button" onclick="this.parentElement.parentElement.remove()" class="danger-btn text-sm">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            
            <div class="space-y-2">
                <input type="text" class="form-input" name="questionText" placeholder="نص السؤال" required>
                
                <select class="form-select" name="questionType" onchange="feedbackSystem.updateQuestionOptions(this)" required>
                    <option value="">اختر نوع السؤال</option>
                    <option value="rating">تقييم (1-5)</option>
                    <option value="multiple">اختيار واحد</option>
                    <option value="checkbox">اختيار متعدد</option>
                    <option value="text">نص</option>
                </select>
                
                <div class="question-options hidden">
                    <input type="text" class="form-input mb-1" name="option1" placeholder="الخيار الأول">
                    <input type="text" class="form-input mb-1" name="option2" placeholder="الخيار الثاني">
                    <button type="button" onclick="feedbackSystem.addOption(this)" class="secondary-btn text-sm">
                        <i class="fas fa-plus ml-1"></i>
                        إضافة خيار
                    </button>
                </div>
                
                <label class="flex items-center">
                    <input type="checkbox" name="required" class="ml-2">
                    إجباري
                </label>
            </div>
        `;
        
        container.appendChild(question);
    }

    updateQuestionOptions(select) {
        const optionsContainer = select.parentElement.querySelector('.question-options');
        if (select.value === 'multiple' || select.value === 'checkbox') {
            optionsContainer.classList.remove('hidden');
        } else {
            optionsContainer.classList.add('hidden');
        }
    }

    addOption(button) {
        const optionsContainer = button.parentElement;
        const optionCount = optionsContainer.querySelectorAll('input[type="text"]').length;
        
        const option = document.createElement('input');
        option.type = 'text';
        option.className = 'form-input mb-1';
        option.name = `option${optionCount + 1}`;
        option.placeholder = `الخيار ${optionCount + 1}`;
        
        optionsContainer.insertBefore(option, button);
    }

    // Action methods
    async respondToFeedback(feedbackId) {
        const feedback = this.feedback.find(f => f.id === feedbackId);
        if (!feedback) return;
        
        const response = prompt('اكتب رد المطعم:');
        if (!response) return;
        
        feedback.response = response;
        this.renderFeedback();
        this.showNotification('تم إضافة الرد بنجاح', 'success');
    }

    async markHelpful(feedbackId) {
        const feedback = this.feedback.find(f => f.id === feedbackId);
        if (!feedback) return;
        
        feedback.helpful++;
        this.renderFeedback();
        this.showNotification('تم تسجيل الرأي كمفيد', 'success');
    }

    async publishSurvey(surveyId) {
        const survey = this.surveys.find(s => s.id === surveyId);
        if (!survey) return;
        
        survey.status = 'active';
        this.renderSurveys();
        this.updateStats();
        this.showNotification('تم نشر الاستبيان بنجاح', 'success');
    }

    async pauseSurvey(surveyId) {
        const survey = this.surveys.find(s => s.id === surveyId);
        if (!survey) return;
        
        survey.status = 'draft';
        this.renderSurveys();
        this.updateStats();
        this.showNotification('تم إيقاف الاستبيان', 'info');
    }

    async editSurvey(surveyId) {
        this.showNotification('فتح تعديل الاستبيان', 'info');
    }

    async shareSurvey(surveyId) {
        const survey = this.surveys.find(s => s.id === surveyId);
        if (!survey) return;
        
        const shareUrl = `https://restaurant.com/survey/${surveyId}`;
        navigator.clipboard.writeText(shareUrl);
        this.showNotification('تم نسخ رابط المشاركة', 'success');
    }

    async viewResults(surveyId) {
        this.showNotification('عرض نتائج الاستبيان', 'info');
    }

    async duplicateSurvey(surveyId) {
        const survey = this.surveys.find(s => s.id === surveyId);
        if (!survey) return;
        
        const newSurvey = {
            ...survey,
            id: this.surveys.length + 1,
            title: survey.title + ' (نسخة)',
            status: 'draft',
            responses: 0
        };
        
        this.surveys.push(newSurvey);
        this.renderSurveys();
        this.showNotification('تم نسخ الاستبيان بنجاح', 'success');
    }

    async deleteSurvey(surveyId) {
        if (!confirm('هل أنت متأكد من حذف هذا الاستبيان؟')) return;
        
        this.surveys = this.surveys.filter(s => s.id !== surveyId);
        this.renderSurveys();
        this.updateStats();
        this.showNotification('تم حذف الاستبيان بنجاح', 'success');
    }

    exportReports() {
        this.showNotification('جاري تصدير التقارير...', 'info');
        // Implementation would export to Excel/CSV
    }

    refreshData() {
        this.loadInitialData();
        this.showNotification('تم تحديث البيانات', 'success');
    }

    // Utility methods
    generateStars(rating) {
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            stars += `<i class="fas fa-star star ${i <= rating ? '' : 'empty'}"></i>`;
        }
        return stars;
    }

    getSentimentText(sentiment) {
        const sentiments = {
            'positive': 'إيجابي',
            'neutral': 'محايد',
            'negative': 'سلبي'
        };
        return sentiments[sentiment] || sentiment;
    }

    getSurveyStatusText(status) {
        const statuses = {
            'active': 'نشط',
            'draft': 'مسودة',
            'completed': 'مكتمل'
        };
        return statuses[status] || status;
    }

    formatDate(date) {
        return new Intl.DateTimeFormat('ar-SA', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        }).format(date);
    }

    calculateRatingDistribution() {
        const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        
        this.feedback.forEach(feedback => {
            distribution[feedback.rating]++;
        });
        
        return distribution;
    }

    calculateFeedbackTrend() {
        const last7Days = [];
        const positive = [];
        const negative = [];
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            
            const dayFeedback = this.feedback.filter(f => 
                f.date.toDateString() === date.toDateString()
            );
            
            last7Days.push(this.formatDate(date));
            positive.push(dayFeedback.filter(f => f.sentiment === 'positive').length);
            negative.push(dayFeedback.filter(f => f.sentiment === 'negative').length);
        }
        
        return { labels: last7Days, positive, negative };
    }

    calculateItemRatings() {
        const itemRatings = {};
        
        this.feedback.forEach(feedback => {
            feedback.items.forEach(item => {
                if (!itemRatings[item]) {
                    itemRatings[item] = { total: 0, count: 0 };
                }
                itemRatings[item].total += feedback.rating;
                itemRatings[item].count++;
            });
        });
        
        // Calculate averages
        Object.keys(itemRatings).forEach(item => {
            itemRatings[item] = (itemRatings[item].total / itemRatings[item].count).toFixed(1);
        });
        
        return itemRatings;
    }

    calculateSurveyProgress(survey) {
        const daysTotal = Math.ceil((survey.endDate - survey.startDate) / (1000 * 60 * 60 * 24));
        const daysPassed = Math.ceil((new Date() - survey.startDate) / (1000 * 60 * 60 * 24));
        return Math.min(Math.round((daysPassed / daysTotal) * 100), 100);
    }

    calculateResponseRate() {
        const totalOrders = 500; // Mock total orders
        const totalFeedback = this.feedback.length;
        return Math.round((totalFeedback / totalOrders) * 100);
    }

    extractKeywords() {
        const keywords = {};
        
        this.feedback.forEach(feedback => {
            feedback.tags.forEach(tag => {
                keywords[tag] = (keywords[tag] || 0) + 1;
            });
        });
        
        // Sort and categorize by frequency
        const sortedKeywords = Object.entries(keywords)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([word, count], index) => {
                const size = index < 3 ? 'large' : index < 6 ? 'medium' : 'small';
                const fontSize = index < 3 ? 18 : index < 6 ? 14 : 12;
                return { word, count, size, fontSize };
            });
        
        return sortedKeywords;
    }

    populateCustomerOptions() {
        const select = document.querySelector('select[name="customerId"]');
        if (!select) return;
        
        // Mock customer data
        const customers = [
            { id: 1, name: 'محمد أحمد', email: 'mohammed@email.com' },
            { id: 2, name: 'فاطمة علي', email: 'fatima@email.com' },
            { id: 3, name: 'عبدالله سالم', email: 'abdullah@email.com' }
        ];
        
        select.innerHTML = '<option value="">اختر العميل</option>' +
            customers.map(customer => `
                <option value="${customer.id}">${customer.name} (${customer.email})</option>
            `).join('');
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
        // Create survey form submission
        const createSurveyForm = document.getElementById('createSurveyForm');
        if (createSurveyForm) {
            createSurveyForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.createNewSurvey(new FormData(createSurveyForm));
            });
        }
        
        // Feedback request form submission
        const feedbackRequestForm = document.getElementById('feedbackRequestForm');
        if (feedbackRequestForm) {
            feedbackRequestForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.sendFeedbackRequest(new FormData(feedbackRequestForm));
            });
        }
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
            if (e.ctrlKey && e.key === 's') {
                e.preventDefault();
                this.showCreateSurveyModal();
            }
        });
    }

    closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.add('hidden');
        });
    }

    async createNewSurvey(formData) {
        try {
            const data = Object.fromEntries(formData);
            
            // Process questions
            const questions = [];
            const questionElements = document.querySelectorAll('#questionsList .question-item');
            
            questionElements.forEach((element, index) => {
                const questionText = element.querySelector('input[name="questionText"]').value;
                const questionType = element.querySelector('select[name="questionType"]').value;
                const required = element.querySelector('input[name="required"]').checked;
                
                if (questionText && questionType) {
                    const question = {
                        id: index + 1,
                        type: questionType,
                        question: questionText,
                        required
                    };
                    
                    if (questionType === 'multiple' || questionType === 'checkbox') {
                        const options = [];
                        element.querySelectorAll('input[name^="option"]').forEach(input => {
                            if (input.value) {
                                options.push(input.value);
                            }
                        });
                        question.options = options;
                    }
                    
                    questions.push(question);
                }
            });
            
            const newSurvey = {
                id: this.surveys.length + 1,
                title: data.title,
                description: data.description,
                status: 'draft',
                startDate: new Date(data.startDate),
                endDate: new Date(data.endDate),
                questions,
                responses: 0,
                targetAudience: 'all',
                createdDate: new Date()
            };
            
            this.surveys.push(newSurvey);
            this.renderSurveys();
            this.updateStats();
            this.closeModal('createSurveyModal');
            this.showNotification('تم إنشاء الاستبيان بنجاح', 'success');
        } catch (error) {
            console.error('Create survey error:', error);
            this.showNotification('حدث خطأ أثناء إنشاء الاستبيان', 'error');
        }
    }

    async sendFeedbackRequest(formData) {
        try {
            const data = Object.fromEntries(formData);
            
            // Implementation would send feedback request via email/SMS/app
            console.log('Sending feedback request:', data);
            
            this.closeModal('feedbackRequestModal');
            this.showNotification('تم إرسال طلب الرأي بنجاح', 'success');
        } catch (error) {
            console.error('Send feedback request error:', error);
            this.showNotification('حدث خطأ أثناء إرسال طلب الرأي', 'error');
        }
    }

    // WebSocket methods
    connectWebSocket() {
        try {
            this.wsConnection = new WebSocket(this.wsUrl);
            
            this.wsConnection.onopen = () => {
                console.log('Feedback WebSocket connected');
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('Feedback WebSocket error:', error);
            };
            
            this.wsConnection.onclose = () => {
                console.log('Feedback WebSocket disconnected');
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect feedback WebSocket:', error);
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'new_feedback':
                this.handleNewFeedback(data.feedback);
                break;
            case 'survey_response':
                this.handleSurveyResponse(data.response);
                break;
        }
    }

    handleNewFeedback(feedback) {
        this.feedback.unshift(feedback);
        this.renderFeedback();
        this.updateStats();
        this.updateCharts();
        this.generateKeywords();
        this.showNotification('تم استلام رأي جديد', 'info');
    }

    handleSurveyResponse(response) {
        const survey = this.surveys.find(s => s.id === response.surveyId);
        if (survey) {
            survey.responses++;
            this.renderSurveys();
            this.updateStats();
        }
    }
}

// Initialize feedback system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.feedbackSystem = new CustomerFeedbackSystem();
});

// Make feedbackSystem globally accessible
window.feedbackSystem = feedbackSystem;
