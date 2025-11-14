// Advanced Voice Search and Ordering System
class VoiceSearchSystem {
    constructor(options = {}) {
        this.apiKey = options.apiKey || null;
        this.language = options.language || 'ar-SA';
        this.isListening = false;
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.currentCommand = '';
        this.commands = [];
        this.confidenceThreshold = 0.7;
        this.init();
    }

    init() {
        this.initializeSpeechRecognition();
        this.setupVoiceCommands();
        this.createVoiceUI();
        this.setupEventListeners();
        this.loadUserPreferences();
    }

    initializeSpeechRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            
            this.recognition.continuous = false;
            this.recognition.interimResults = true;
            this.recognition.lang = this.language;
            this.recognition.maxAlternatives = 3;

            this.recognition.onstart = () => {
                this.isListening = true;
                this.updateUIState('listening');
                this.showListeningIndicator();
            };

            this.recognition.onresult = (event) => {
                let transcript = '';
                let confidence = 0;

                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const result = event.results[i];
                    if (result.isFinal) {
                        transcript = result[0].transcript;
                        confidence = result[0].confidence;
                        this.processSpeechCommand(transcript, confidence);
                    } else {
                        transcript = result[0].transcript;
                        this.updateTranscript(transcript);
                    }
                }
            };

            this.recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                this.handleError(event.error);
                this.updateUIState('error');
            };

            this.recognition.onend = () => {
                this.isListening = false;
                this.updateUIState('idle');
                this.hideListeningIndicator();
            };
        } else {
            console.warn('Speech recognition not supported');
            this.showUnsupportedMessage();
        }
    }

    setupVoiceCommands() {
        this.commands = {
            // Navigation commands
            'اذهب إلى الصفحة الرئيسية': () => this.navigateTo('/'),
            'اذهب إلى القائمة': () => this.navigateTo('/menu.html'),
            'اذهب إلى الحجز': () => this.navigateTo('/reservation.html'),
            'اذهب إلى الاتصال': () => this.navigateTo('/contact.html'),
            'اذهب إلى العروض': () => this.navigateTo('/offers.html'),
            'اذهب إلى الآراء': () => this.navigateTo('/opinions.html'),

            // Search commands
            'ابحث عن': (query) => this.searchMenu(query),
            'أظهر لي': (query) => this.searchMenu(query),
            'ابحث عن طعام': (query) => this.searchMenu(query),
            'ابحث عن مطعم': (query) => this.searchMenu(query),

            // Order commands
            'أضف إلى السلة': (item) => this.addToCart(item),
            'اطلب': (item) => this.addToCart(item),
            'أريد': (item) => this.addToCart(item),
            'احجز طاولة': (details) => this.bookTable(details),
            'احجز ل': (details) => this.bookTable(details),

            // Cart commands
            'أظهر السلة': () => this.showCart(),
            'تفقد السلة': () => this.showCart(),
            'مجموع السلة': () => this.getCartTotal(),
            'مبلغ السلة': () => this.getCartTotal(),
            'أكمل الطلب': () => this.checkout(),
            'تأكيد الطلب': () => this.checkout(),

            // Information commands
            'ما هو': (item) => this.getItemInfo(item),
            'أخبرني عن': (item) => this.getItemInfo(item),
            'كم سعر': (item) => this.getItemPrice(item),
            'سعر': (item) => this.getItemPrice(item),
            'ما هي المكونات': (item) => this.getItemIngredients(item),
            'مكونات': (item) => this.getItemIngredients(item),

            // Filter commands
            'أظهر النباتي': () => this.filterMenu('vegetarian'),
            'أظهر الحار': () => this.filterMenu('spicy'),
            'أظهر الخالي من الجلوتين': () => this.filterMenu('gluten-free'),
            'رخص': () => this.filterByPrice('low'),
            'غالي': () => this.filterByPrice('high'),

            // Help commands
            'ساعدني': () => this.showHelp(),
            'ماذا يمكنني قوله': () => this.showHelp(),
            'الأوامر': () => this.showHelp(),
            'مساعدة': () => this.showHelp(),

            // System commands
            'إيقاف': () => this.stopListening(),
            'توقف': () => this.stopListening(),
            'إلغاء': () => this.cancelAction(),
            'رجوع': () => this.goBack(),
            'تحديث': () => this.refreshPage()
        };
    }

    createVoiceUI() {
        // Create voice search button
        const voiceButton = document.createElement('button');
        voiceButton.id = 'voiceSearchButton';
        voiceButton.className = 'fixed bottom-20 right-4 bg-purple-600 text-white w-14 h-14 rounded-full shadow-lg hover:bg-purple-700 transition-all duration-300 z-40 flex items-center justify-center';
        voiceButton.innerHTML = `
            <i class="fas fa-microphone text-xl"></i>
        `;
        voiceButton.onclick = () => this.toggleListening();

        // Create voice feedback modal
        const voiceModal = document.createElement('div');
        voiceModal.id = 'voiceModal';
        voiceModal.className = 'fixed inset-0 bg-black bg-opacity-50 z-50 hidden flex items-center justify-center';
        voiceModal.innerHTML = `
            <div class="bg-white rounded-lg p-8 max-w-md w-full mx-4 text-center">
                <div id="voiceIndicator" class="w-24 h-24 mx-auto mb-6 rounded-full bg-purple-100 flex items-center justify-center">
                    <i class="fas fa-microphone text-purple-600 text-3xl"></i>
                </div>
                <h3 id="voiceStatus" class="text-xl font-semibold mb-4">اضغط لبدء البحث الصوتي</h3>
                <p id="voiceTranscript" class="text-gray-600 mb-6 min-h-[2rem]"></p>
                <div class="flex space-x-reverse space-x-3">
                    <button onclick="voiceSearch.stopListening()" class="bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600 transition">
                        <i class="fas fa-stop ml-2"></i>
                        إيقاف
                    </button>
                    <button onclick="voiceSearch.closeVoiceModal()" class="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition">
                        إغلاق
                    </button>
                </div>
            </div>
        `;

        // Create help modal
        const helpModal = document.createElement('div');
        helpModal.id = 'voiceHelpModal';
        helpModal.className = 'fixed inset-0 bg-black bg-opacity-50 z-50 hidden flex items-center justify-center p-4';
        helpModal.innerHTML = `
            <div class="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-xl font-semibold">أوامر البحث الصوتي</h3>
                    <button onclick="voiceSearch.closeHelpModal()" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times text-xl"></i>
                    </button>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div class="space-y-3">
                        <h4 class="font-semibold text-purple-600">التنقل</h4>
                        <div class="space-y-2 text-sm">
                            <div class="flex justify-between">
                                <span>اذهب إلى القائمة</span>
                                <span class="text-gray-500">الصفحة الرئيسية</span>
                            </div>
                            <div class="flex justify-between">
                                <span>اذهب إلى الحجز</span>
                                <span class="text-gray-500">صفحة الحجز</span>
                            </div>
                            <div class="flex justify-between">
                                <span>اذهب إلى الاتصال</span>
                                <span class="text-gray-500">صفحة الاتصال</span>
                            </div>
                        </div>
                    </div>
                    <div class="space-y-3">
                        <h4 class="font-semibold text-purple-600">البحث</h4>
                        <div class="space-y-2 text-sm">
                            <div class="flex justify-between">
                                <span>ابحث عن بيتزا</span>
                                <span class="text-gray-500">بحث في القائمة</span>
                            </div>
                            <div class="flex justify-between">
                                <span>أظهر لي الباستا</span>
                                <span class="text-gray-500">عرض الباستا</span>
                            </div>
                            <div class="flex justify-between">
                                <span>ابحث عن طعام إيطالي</span>
                                <span class="text-gray-500">بحث حسب النوع</span>
                            </div>
                        </div>
                    </div>
                    <div class="space-y-3">
                        <h4 class="font-semibold text-purple-600">الطلب</h4>
                        <div class="space-y-2 text-sm">
                            <div class="flex justify-between">
                                <span>أضف بيتزا إلى السلة</span>
                                <span class="text-gray-500">إضافة للسلة</span>
                            </div>
                            <div class="flex justify-between">
                                <span>أريد طلب لشخصين</span>
                                <span class="text-gray-500">طلب جماعي</span>
                            </div>
                            <div class="flex justify-between">
                                <span>أكمل الطلب</span>
                                <span class="text-gray-500">إتمام الطلب</span>
                            </div>
                        </div>
                    </div>
                    <div class="space-y-3">
                        <h4 class="font-semibold text-purple-600">المعلومات</h4>
                        <div class="space-y-2 text-sm">
                            <div class="flex justify-between">
                                <span>كم سعر البيتزا</span>
                                <span class="text-gray-500">السعر</span>
                            </div>
                            <div class="flex justify-between">
                                <span>ما هي مكونات الباستا</span>
                                <span class="text-gray-500">المكونات</span>
                            </div>
                            <div class="flex justify-between">
                                <span>أظهر السلة</span>
                                <span class="text-gray-500">عرض السلة</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="mt-6 p-4 bg-purple-50 rounded-lg">
                    <p class="text-sm text-purple-700">
                        <i class="fas fa-lightbulb ml-2"></i>
                        نصيحة: تحدث بوضوح وسرعة معتدلة للحصول على أفضل النتائج
                    </p>
                </div>
            </div>
        `;

        document.body.appendChild(voiceButton);
        document.body.appendChild(voiceModal);
        document.body.appendChild(helpModal);
    }

    setupEventListeners() {
        // Keyboard shortcut for voice search (Ctrl/Cmd + Shift + V)
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'V') {
                e.preventDefault();
                this.toggleListening();
            }
        });

        // Listen for voice search events
        document.addEventListener('voiceSearch', (e) => {
            if (e.detail.action === 'start') {
                this.startListening();
            } else if (e.detail.action === 'stop') {
                this.stopListening();
            }
        });
    }

    loadUserPreferences() {
        const preferences = JSON.parse(localStorage.getItem('voicePreferences') || '{}');
        
        this.language = preferences.language || 'ar-SA';
        this.confidenceThreshold = preferences.confidenceThreshold || 0.7;
        
        if (this.recognition) {
            this.recognition.lang = this.language;
        }
    }

    toggleListening() {
        if (this.isListening) {
            this.stopListening();
        } else {
            this.startListening();
        }
    }

    startListening() {
        if (!this.recognition) {
            this.showUnsupportedMessage();
            return;
        }

        try {
            this.recognition.start();
            this.openVoiceModal();
            this.speak('جاهز للاستماع. قل الأمر الخاص بك.');
        } catch (error) {
            console.error('Failed to start speech recognition:', error);
            this.showError('فشل بدء البحث الصوتي');
        }
    }

    stopListening() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
            this.speak('تم إيقاف الاستماع');
        }
    }

    processSpeechCommand(transcript, confidence) {
        this.currentCommand = transcript;
        
        if (confidence < this.confidenceThreshold) {
            this.speak('هل يمكنك تكرار ذلك؟ لم أفهم جيداً');
            return;
        }

        console.log('Voice command:', transcript, 'Confidence:', confidence);
        
        // Try to match command
        const matchedCommand = this.matchCommand(transcript);
        
        if (matchedCommand) {
            this.executeCommand(matchedCommand.command, matchedCommand.params);
        } else {
            // Try fuzzy matching
            const fuzzyMatch = this.fuzzyMatchCommand(transcript);
            if (fuzzyMatch) {
                this.speak(`هل تقصد "${fuzzyMatch.suggestion}"؟`);
                this.confirmCommand(fuzzyMatch);
            } else {
                this.speak('لم أفهم هذا الأمر. جرب "ساعدني" لعرض الأوامر المتاحة');
            }
        }
    }

    matchCommand(transcript) {
        const normalizedTranscript = transcript.toLowerCase().trim();
        
        for (const [pattern, action] of Object.entries(this.commands)) {
            if (normalizedTranscript.includes(pattern.toLowerCase())) {
                // Extract parameters from transcript
                const params = this.extractParameters(transcript, pattern);
                return { command: action, params: params };
            }
        }
        
        return null;
    }

    fuzzyMatchCommand(transcript) {
        const normalizedTranscript = transcript.toLowerCase().trim();
        const patterns = Object.keys(this.commands);
        
        // Simple fuzzy matching using Levenshtein distance
        let bestMatch = null;
        let bestScore = 0;
        
        patterns.forEach(pattern => {
            const score = this.calculateSimilarity(normalizedTranscript, pattern.toLowerCase());
            if (score > bestScore && score > 0.6) {
                bestScore = score;
                bestMatch = pattern;
            }
        });
        
        return bestMatch ? { suggestion: bestMatch, score: bestScore } : null;
    }

    calculateSimilarity(str1, str2) {
        const longer = str1.length > str2.length ? str1 : str2;
        const shorter = str1.length > str2.length ? str2 : str1;
        
        if (longer.length === 0) return 1.0;
        
        const editDistance = this.levenshteinDistance(longer, shorter);
        return (longer.length - editDistance) / longer.length;
    }

    levenshteinDistance(str1, str2) {
        const matrix = [];
        
        for (let i = 0; i <= str2.length; i++) {
            matrix[i] = [i];
        }
        
        for (let j = 0; j <= str1.length; j++) {
            matrix[0][j] = j;
        }
        
        for (let i = 1; i <= str2.length; i++) {
            for (let j = 1; j <= str1.length; j++) {
                if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }
        
        return matrix[str2.length][str1.length];
    }

    extractParameters(transcript, pattern) {
        const params = {};
        
        // Extract item name for search/order commands
        if (pattern.includes('ابحث عن') || pattern.includes('أظهر لي') || pattern.includes('أضف إلى السلة')) {
            const itemMatch = transcript.match(/(?:عن|لي)\s+(.+)$/i);
            if (itemMatch) {
                params.item = itemMatch[1].trim();
            }
        }
        
        // Extract booking details
        if (pattern.includes('احجز')) {
            const numberMatch = transcript.match(/(\d+)\s*(?:شخص|أفراد)/i);
            if (numberMatch) {
                params.people = parseInt(numberMatch[1]);
            }
            
            const timeMatch = transcript.match(/الساعة\s+(\d+:\d+)/i);
            if (timeMatch) {
                params.time = timeMatch[1];
            }
        }
        
        return params;
    }

    executeCommand(command, params) {
        try {
            command(params);
        } catch (error) {
            console.error('Error executing command:', error);
            this.speak('حدث خطأ أثناء تنفيذ الأمر');
        }
    }

    confirmCommand(fuzzyMatch) {
        // Wait for user confirmation
        setTimeout(() => {
            this.startListening();
        }, 1000);
    }

    // Command implementations
    navigateTo(path) {
        window.location.href = path;
        this.speak('جاري الانتقال إلى الصفحة المطلوبة');
    }

    async searchMenu(query) {
        if (!query) {
            this.speak('ماذا تريد البحث عنه؟');
            return;
        }

        try {
            const response = await fetch(`/api/menu/search?q=${encodeURIComponent(query)}`);
            const result = await response.json();
            
            if (result.success && result.data.length > 0) {
                this.speak(`وجدت ${result.data.length} عنصر لـ ${query}`);
                this.displaySearchResults(result.data);
            } else {
                this.speak(`لم أجد أي نتائج لـ ${query}`);
            }
        } catch (error) {
            console.error('Search error:', error);
            this.speak('حدث خطأ أثناء البحث');
        }
    }

    async addToCart(itemName) {
        if (!itemName) {
            this.speak('ماذا تطلب؟');
            return;
        }

        try {
            const response = await fetch(`/api/menu/search?q=${encodeURIComponent(itemName)}`);
            const result = await response.json();
            
            if (result.success && result.data.length > 0) {
                const item = result.data[0];
                const cart = JSON.parse(localStorage.getItem('cart') || '[]');
                
                const existingItem = cart.find(cartItem => cartItem.id === item.id);
                if (existingItem) {
                    existingItem.quantity += 1;
                } else {
                    cart.push({ ...item, quantity: 1 });
                }
                
                localStorage.setItem('cart', JSON.stringify(cart));
                this.updateCartUI();
                this.speak(`تمت إضافة ${item.name} إلى السلة`);
            } else {
                this.speak(`لم أجد ${itemName} في القائمة`);
            }
        } catch (error) {
            console.error('Add to cart error:', error);
            this.speak('حدث خطأ أثناء إضافة العنصر للسلة');
        }
    }

    async bookTable(details) {
        this.speak('جاري انتقالك إلى صفحة الحجز');
        this.navigateTo('/reservation.html');
    }

    showCart() {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        
        if (cart.length === 0) {
            this.speak('السلة فارغة');
        } else {
            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            this.speak(`السلة تحتوي على ${totalItems} عناصر بإجمالي ${total} ريال`);
        }
        
        // Show cart modal
        this.showCartModal();
    }

    async getCartTotal() {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        this.speak(`مجموع السلة هو ${total} ريال`);
    }

    checkout() {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        
        if (cart.length === 0) {
            this.speak('السلة فارغة. أضف بعض العناصر أولاً');
        } else {
            this.speak('جاري الانتقال إلى صفحة الدفع');
            this.navigateTo('/checkout.html');
        }
    }

    async getItemInfo(itemName) {
        if (!itemName) {
            this.speak('ما هو العنصر الذي تريد معرفته؟');
            return;
        }

        try {
            const response = await fetch(`/api/menu/search?q=${encodeURIComponent(itemName)}`);
            const result = await response.json();
            
            if (result.success && result.data.length > 0) {
                const item = result.data[0];
                this.speak(`${item.name}: ${item.description}. السعر هو ${item.price} ريال`);
            } else {
                this.speak(`لم أجد ${itemName} في القائمة`);
            }
        } catch (error) {
            console.error('Get item info error:', error);
            this.speak('حدث خطأ أثناء البحث عن العنصر');
        }
    }

    async getItemPrice(itemName) {
        if (!itemName) {
            this.speak('ما هو العنصر الذي تريد معرفة سعره؟');
            return;
        }

        try {
            const response = await fetch(`/api/menu/search?q=${encodeURIComponent(itemName)}`);
            const result = await response.json();
            
            if (result.success && result.data.length > 0) {
                const item = result.data[0];
                this.speak(`سعر ${item.name} هو ${item.price} ريال`);
            } else {
                this.speak(`لم أجد ${itemName} في القائمة`);
            }
        } catch (error) {
            console.error('Get item price error:', error);
            this.speak('حدث خطأ أثناء البحث عن السعر');
        }
    }

    async getItemIngredients(itemName) {
        if (!itemName) {
            this.speak('ما هو العنصر الذي تريد معرفة مكوناته؟');
            return;
        }

        try {
            const response = await fetch(`/api/menu/search?q=${encodeURIComponent(itemName)}`);
            const result = await response.json();
            
            if (result.success && result.data.length > 0) {
                const item = result.data[0];
                const ingredients = item.ingredients || item.description || 'غير متوفر';
                this.speak(`مكونات ${item.name}: ${ingredients}`);
            } else {
                this.speak(`لم أجد ${itemName} في القائمة`);
            }
        } catch (error) {
            console.error('Get item ingredients error:', error);
            this.speak('حدث خطأ أثناء البحث عن المكونات');
        }
    }

    filterMenu(filterType) {
        this.speak(`جاري عرض الأطباق ${this.getFilterLabel(filterType)}`);
        
        // Dispatch filter event
        document.dispatchEvent(new CustomEvent('voiceFilter', {
            detail: { type: filterType }
        }));
    }

    filterByPrice(priceRange) {
        this.speak(`جاري عرض الأطباق ${priceRange === 'low' ? 'الرخيصة' : 'الغالية'}`);
        
        // Dispatch price filter event
        document.dispatchEvent(new CustomEvent('voicePriceFilter', {
            detail: { range: priceRange }
        }));
    }

    showHelp() {
        this.openHelpModal();
        this.speak('هذه هي الأوامر المتاحة. يمكنك قول أي من هذه الأوامر');
    }

    cancelAction() {
        this.speak('تم إلغاء الأمر');
        this.closeVoiceModal();
    }

    goBack() {
        window.history.back();
        this.speak('جاري العودة');
    }

    refreshPage() {
        window.location.reload();
        this.speak('جاري تحديث الصفحة');
    }

    // UI methods
    updateUIState(state) {
        const button = document.getElementById('voiceSearchButton');
        const status = document.getElementById('voiceStatus');
        const indicator = document.getElementById('voiceIndicator');
        
        if (!button) return;

        switch (state) {
            case 'listening':
                button.classList.add('bg-red-500');
                button.classList.remove('bg-purple-600');
                button.innerHTML = '<i class="fas fa-microphone-slash text-xl animate-pulse"></i>';
                if (status) status.textContent = 'جاري الاستماع...';
                if (indicator) {
                    indicator.classList.add('animate-pulse', 'bg-red-100');
                    indicator.classList.remove('bg-purple-100');
                    indicator.innerHTML = '<i class="fas fa-microphone text-red-600 text-3xl"></i>';
                }
                break;
            case 'idle':
                button.classList.remove('bg-red-500');
                button.classList.add('bg-purple-600');
                button.innerHTML = '<i class="fas fa-microphone text-xl"></i>';
                if (status) status.textContent = 'اضغط لبدء البحث الصوتي';
                if (indicator) {
                    indicator.classList.remove('animate-pulse', 'bg-red-100');
                    indicator.classList.add('bg-purple-100');
                    indicator.innerHTML = '<i class="fas fa-microphone text-purple-600 text-3xl"></i>';
                }
                break;
            case 'error':
                button.classList.add('bg-orange-500');
                button.classList.remove('bg-purple-600', 'bg-red-500');
                if (status) status.textContent = 'حدث خطأ. حاول مرة أخرى';
                break;
        }
    }

    updateTranscript(transcript) {
        const transcriptElement = document.getElementById('voiceTranscript');
        if (transcriptElement) {
            transcriptElement.textContent = transcript;
        }
    }

    showListeningIndicator() {
        // Visual feedback for listening state
        document.body.classList.add('voice-listening');
    }

    hideListeningIndicator() {
        document.body.classList.remove('voice-listening');
    }

    openVoiceModal() {
        const modal = document.getElementById('voiceModal');
        if (modal) {
            modal.classList.remove('hidden');
        }
    }

    closeVoiceModal() {
        const modal = document.getElementById('voiceModal');
        if (modal) {
            modal.classList.add('hidden');
        }
        this.stopListening();
    }

    openHelpModal() {
        const modal = document.getElementById('voiceHelpModal');
        if (modal) {
            modal.classList.remove('hidden');
        }
    }

    closeHelpModal() {
        const modal = document.getElementById('voiceHelpModal');
        if (modal) {
            modal.classList.add('hidden');
        }
    }

    displaySearchResults(results) {
        // Dispatch event to show search results
        document.dispatchEvent(new CustomEvent('voiceSearchResults', {
            detail: { results: results }
        }));
    }

    showCartModal() {
        // Dispatch event to show cart
        document.dispatchEvent(new CustomEvent('showVoiceCart', {}));
    }

    updateCartUI() {
        // Update cart count
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        
        const cartCount = document.getElementById('cartCount');
        if (cartCount) {
            cartCount.textContent = totalItems;
        }
    }

    getFilterLabel(filterType) {
        const labels = {
            'vegetarian': 'النباتية',
            'spicy': 'الحارة',
            'gluten-free': 'الخالية من الجلوتين'
        };
        return labels[filterType] || filterType;
    }

    // Speech synthesis
    speak(text) {
        if (!this.synthesis) return;

        // Cancel any ongoing speech
        this.synthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = this.language;
        utterance.rate = 0.9;
        utterance.pitch = 1;
        utterance.volume = 0.8;

        // Get preferred voice
        const voices = this.synthesis.getVoices();
        const arabicVoice = voices.find(voice => voice.lang.includes('ar'));
        if (arabicVoice) {
            utterance.voice = arabicVoice;
        }

        this.synthesis.speak(utterance);
    }

    // Error handling
    handleError(error) {
        let message = 'حدث خطأ في البحث الصوتي';
        
        switch (error) {
            case 'no-speech':
                message = 'لم يتم اكتشاف أي كلام. حاول مرة أخرى';
                break;
            case 'audio-capture':
                message = 'لا يمكن الوصول إلى الميكروفون. تحقق من الأذونات';
                break;
            case 'not-allowed':
                message = 'تم رفض الوصول إلى الميكروفون';
                break;
            case 'network':
                message = 'مشكلة في الاتصال بالإنترنت';
                break;
        }
        
        this.speak(message);
        this.showError(message);
    }

    showUnsupportedMessage() {
        this.showError('البحث الصوتي غير مدعوم في متصفحك');
    }

    showError(message) {
        const toast = document.createElement('div');
        toast.className = 'fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
        toast.innerHTML = `
            <div class="flex items-center">
                <i class="fas fa-exclamation-circle ml-2"></i>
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

    // Public API methods
    isSupported() {
        return !!(this.recognition && this.synthesis);
    }

    getAvailableLanguages() {
        if (!this.recognition) return [];
        
        // This would need to be implemented based on actual supported languages
        return [
            { code: 'ar-SA', name: 'العربية' },
            { code: 'en-US', name: 'English' },
            { code: 'fr-FR', name: 'Français' }
        ];
    }

    setLanguage(languageCode) {
        this.language = languageCode;
        if (this.recognition) {
            this.recognition.lang = languageCode;
        }
        
        // Save preference
        const preferences = JSON.parse(localStorage.getItem('voicePreferences') || '{}');
        preferences.language = languageCode;
        localStorage.setItem('voicePreferences', JSON.stringify(preferences));
    }

    setConfidenceThreshold(threshold) {
        this.confidenceThreshold = threshold;
        
        // Save preference
        const preferences = JSON.parse(localStorage.getItem('voicePreferences') || '{}');
        preferences.confidenceThreshold = threshold;
        localStorage.setItem('voicePreferences', JSON.stringify(preferences));
    }
}

// Initialize voice search when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.voiceSearch = new VoiceSearchSystem();
    
    // Load voices for speech synthesis
    if (window.speechSynthesis) {
        window.speechSynthesis.getVoices();
        window.speechSynthesis.onvoiceschanged = () => {
            window.speechSynthesis.getVoices();
        };
    }
});

// Make voiceSearch globally accessible
window.voiceSearch = voiceSearch;
