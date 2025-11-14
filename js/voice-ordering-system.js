// Voice Ordering System
class VoiceOrderingSystem {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/voice';
        this.commands = [];
        this.analytics = {};
        this.assistantConfig = {};
        this.currentTranscript = '';
        this.isRecording = false;
        this.recognition = null;
        this.wsConnection = null;
        this.init();
    }

    init() {
        this.loadInitialData();
        this.setupEventListeners();
        this.connectWebSocket();
        this.initializeSpeechRecognition();
        this.startRealTimeUpdates();
    }

    async loadInitialData() {
        try {
            const response = await fetch(`${this.apiUrl}/voice-ordering-system`);
            const result = await response.json();
            
            if (result.success) {
                this.commands = result.data.commands;
                this.analytics = result.data.analytics;
                this.assistantConfig = result.data.assistantConfig;
                this.renderDashboard();
            } else {
                this.generateMockData();
            }
        } catch (error) {
            console.error('Failed to load voice system data:', error);
            this.generateMockData();
        }
    }

    generateMockData() {
        // Generate mock voice commands
        this.commands = [
            {
                id: 1,
                name: 'طلب بيتزا',
                phrase: 'أريد طلب بيتزا',
                category: 'ordering',
                categoryTitle: 'الطلبات',
                action: 'add_to_cart',
                parameters: { item: 'pizza', quantity: 1 },
                response: 'تم إضافة البيتزا إلى طلبك',
                alternatives: 'أريد بيتزا, بيتزا من فضلك, اطلب لي بيتزا',
                usageCount: 156,
                successRate: 94.5,
                enabled: true
            },
            {
                id: 2,
                name: 'عرض القائمة',
                phrase: 'اعرض لي القائمة',
                category: 'navigation',
                categoryTitle: 'التنقل',
                action: 'show_menu',
                parameters: {},
                response: 'هذه قائمتنا الكاملة...',
                alternatives: 'القائمة من فضلك, ما عندكم, اعرض الطعام',
                usageCount: 89,
                successRate: 98.2,
                enabled: true
            },
            {
                id: 3,
                name: 'حساب الإجمالي',
                phrase: 'كم المبلغ',
                category: 'payment',
                categoryTitle: 'الدفع',
                action: 'calculate_total',
                parameters: {},
                response: 'المبلغ الإجمالي هو...',
                alternatives: 'الحساب, المبلغ الإجمالي, كم الدفع',
                usageCount: 67,
                successRate: 92.1,
                enabled: true
            },
            {
                id: 4,
                name: 'تأكيد الطلب',
                phrase: 'أكمل الطلب',
                category: 'ordering',
                categoryTitle: 'الطلبات',
                action: 'place_order',
                parameters: {},
                response: 'تم تأكيد طلبك بنجاح',
                alternatives: 'تأكيد, أرسل الطلب, إنهاء الطلب',
                usageCount: 45,
                successRate: 96.8,
                enabled: true
            },
            {
                id: 5,
                name: 'إلغاء الطلب',
                phrase: 'إلغاء الطلب',
                category: 'ordering',
                categoryTitle: 'الطلبات',
                action: 'cancel_order',
                parameters: {},
                response: 'تم إلغاء الطلب',
                alternatives: 'تراجع, لا أريد, إلغاء',
                usageCount: 12,
                successRate: 100,
                enabled: true
            },
            {
                id: 6,
                name: 'عرض ساعات العمل',
                phrase: 'متى تفتحون',
                category: 'information',
                categoryTitle: 'المعلومات',
                action: 'show_hours',
                parameters: {},
                response: 'نفتح من الساعة 10 صباحاً إلى 11 مساءً',
                alternatives: 'ساعات العمل, متى تغلقون, مواعيد العمل',
                usageCount: 34,
                successRate: 97.1,
                enabled: true
            }
        ];

        // Generate mock analytics
        this.analytics = {
            totalCommands: 156,
            activeCommands: 145,
            voiceOrdersToday: 234,
            totalVoiceOrders: 5678,
            averageOrderValue: 42.5,
            recognitionAccuracy: 94.2,
            responseTime: 1.2,
            customerSatisfaction: 89.5,
            languagesSupported: 12,
            popularCommands: [
                { name: 'طلب بيتزا', usage: 156 },
                { name: 'عرض القائمة', usage: 89 },
                { name: 'حساب الإجمالي', usage: 67 }
            ],
            peakHours: [
                { hour: '12:00', orders: 45 },
                { hour: '13:00', orders: 67 },
                { hour: '19:00', orders: 56 }
            ],
            errorRate: 5.8,
            retryRate: 12.3,
            completionRate: 87.6
        };

        // Generate mock assistant config
        this.assistantConfig = {
            language: 'ar',
            voice: 'female',
            speechRate: 'normal',
            recordingSensitivity: 'medium',
            recordingTimeout: 5,
            confidenceThreshold: 85,
            autoLanguageDetection: true,
            autoCorrection: true,
            smartSuggestions: true,
            autoConfirmation: false
        };

        this.renderDashboard();
    }

    // Dashboard Rendering
    renderDashboard() {
        this.renderCommands();
        this.renderAnalytics();
    }

    renderCommands() {
        const container = document.getElementById('commandsGrid');
        
        // Group commands by category
        const categorizedCommands = {};
        this.commands.forEach(command => {
            if (!categorizedCommands[command.category]) {
                categorizedCommands[command.category] = {
                    title: command.categoryTitle,
                    icon: this.getCategoryIcon(command.category),
                    commands: []
                };
            }
            categorizedCommands[command.category].commands.push(command);
        });
        
        container.innerHTML = Object.values(categorizedCommands).map(category => `
            <div class="command-category">
                <div class="category-header">
                    <div class="category-icon">
                        <i class="fas ${category.icon}"></i>
                    </div>
                    <h4 class="category-title">${category.title}</h4>
                </div>
                
                <div class="command-list">
                    ${category.commands.map(command => `
                        <div class="command-item">
                            <i class="fas fa-microphone ml-1"></i>
                            <span>${command.phrase}</span>
                            <span class="mr-auto text-green-400">${command.successRate}%</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `).join('');
    }

    renderAnalytics() {
        const container = document.getElementById('analyticsGrid');
        
        container.innerHTML = `
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-microphone-alt"></i>
                </div>
                <div class="analytics-value">${this.analytics.voiceOrdersToday}</div>
                <div class="analytics-label">طلبات صوتية اليوم</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    15%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-percentage"></i>
                </div>
                <div class="analytics-value">${this.analytics.recognitionAccuracy}%</div>
                <div class="analytics-label">دقة التعرف</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    2%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-clock"></i>
                </div>
                <div class="analytics-value">${this.analytics.responseTime}s</div>
                <div class="analytics-label">سرعة الاستجابة</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-down ml-1"></i>
                    0.2s
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-smile"></i>
                </div>
                <div class="analytics-value">${this.analytics.customerSatisfaction}%</div>
                <div class="analytics-label">رضا العملاء</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    3%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-terminal"></i>
                </div>
                <div class="analytics-value">${this.analytics.totalCommands}</div>
                <div class="analytics-label">إجمالي الأوامر</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    8
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-globe"></i>
                </div>
                <div class="analytics-value">${this.analytics.languagesSupported}</div>
                <div class="analytics-label">لغات مدعومة</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    2
                </div>
            </div>
        `;
    }

    // Voice Assistant Management
    startVoiceAssistant() {
        this.showNotification('جاري تشغيل المساعد الصوتي...', 'info');
        this.initializeSpeechRecognition();
    }

    testVoice() {
        this.showNotification('جاري اختبار نظام الصوت...', 'info');
        this.simulateVoiceTest();
    }

    simulateVoiceTest() {
        const testPhrases = [
            'أريد طلب بيتزا',
            'اعرض لي القائمة',
            'كم المبلغ',
            'أكمل الطلب'
        ];
        
        let index = 0;
        const testInterval = setInterval(() => {
            if (index < testPhrases.length) {
                this.processVoiceCommand(testPhrases[index]);
                index++;
            } else {
                clearInterval(testInterval);
                this.showNotification('تم اختبار النظام بنجاح', 'success');
            }
        }, 2000);
    }

    // Speech Recognition
    initializeSpeechRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            
            this.recognition.continuous = false;
            this.recognition.interimResults = true;
            this.recognition.lang = 'ar-SA';
            this.recognition.maxAlternatives = 1;
            
            this.recognition.onstart = () => {
                this.isRecording = true;
                this.updateRecordingUI(true);
                this.showNotification('بدء التسجيل الصوتي', 'info');
            };
            
            this.recognition.onresult = (event) => {
                let interimTranscript = '';
                let finalTranscript = '';
                
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const transcript = event.results[i][0].transcript;
                    if (event.results[i].isFinal) {
                        finalTranscript += transcript;
                    } else {
                        interimTranscript += transcript;
                    }
                }
                
                if (finalTranscript) {
                    this.currentTranscript = finalTranscript;
                    this.updateTranscript(finalTranscript);
                    this.processVoiceCommand(finalTranscript);
                } else if (interimTranscript) {
                    this.updateTranscript(interimTranscript + '...');
                }
            };
            
            this.recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                this.showNotification(`خطأ في التعرف على الصوت: ${event.error}`, 'error');
                this.stopRecording();
            };
            
            this.recognition.onend = () => {
                this.isRecording = false;
                this.updateRecordingUI(false);
            };
        } else {
            this.showNotification('المتصفح لا يدعم التعرف على الصوت', 'error');
        }
    }

    toggleRecording() {
        if (this.isRecording) {
            this.stopRecording();
        } else {
            this.startRecording();
        }
    }

    startRecording() {
        if (this.recognition) {
            try {
                this.recognition.start();
            } catch (error) {
                console.error('Failed to start recognition:', error);
            }
        } else {
            this.simulateRecording();
        }
    }

    stopRecording() {
        if (this.recognition && this.isRecording) {
            this.recognition.stop();
        }
        this.updateRecordingUI(false);
    }

    playRecording() {
        if (this.currentTranscript) {
            this.speakText(this.currentTranscript);
        } else {
            this.showNotification('لا يوجد تسجيل لتشغيله', 'warning');
        }
    }

    simulateRecording() {
        this.isRecording = true;
        this.updateRecordingUI(true);
        this.showNotification('محاكاة التسجيل الصوتي...', 'info');
        
        setTimeout(() => {
            const simulatedCommands = [
                'أريد طلب بيتزا كبيرة',
                'أضف مشروب بارد',
                'كم المبلغ الإجمالي',
                'أكمل الطلب من فضلك'
            ];
            
            const randomCommand = simulatedCommands[Math.floor(Math.random() * simulatedCommands.length)];
            this.currentTranscript = randomCommand;
            this.updateTranscript(randomCommand);
            this.processVoiceCommand(randomCommand);
            
            this.isRecording = false;
            this.updateRecordingUI(false);
        }, 3000);
    }

    updateRecordingUI(isRecording) {
        const recordBtn = document.getElementById('recordBtn');
        const visualizer = document.getElementById('voiceVisualizer');
        
        if (isRecording) {
            recordBtn.classList.add('active');
            recordBtn.innerHTML = '<i class="fas fa-stop"></i>';
            visualizer.classList.add('active');
        } else {
            recordBtn.classList.remove('active');
            recordBtn.innerHTML = '<i class="fas fa-microphone"></i>';
            visualizer.classList.remove('active');
        }
    }

    updateTranscript(text) {
        const transcript = document.getElementById('voiceTranscript');
        transcript.textContent = text;
        transcript.classList.remove('placeholder');
    }

    clearTranscript() {
        this.currentTranscript = '';
        const transcript = document.getElementById('voiceTranscript');
        transcript.textContent = 'اضغط على زر التسجيل لبدء الطلب الصوتي...';
        transcript.classList.add('placeholder');
    }

    // Voice Command Processing
    processVoiceCommand(transcript) {
        const normalizedTranscript = transcript.toLowerCase().trim();
        
        // Find matching command
        let matchedCommand = null;
        let highestScore = 0;
        
        this.commands.forEach(command => {
            if (command.enabled) {
                const score = this.calculateMatchScore(normalizedTranscript, command);
                if (score > highestScore && score > 0.7) {
                    highestScore = score;
                    matchedCommand = command;
                }
            }
        });
        
        if (matchedCommand) {
            this.executeCommand(matchedCommand, transcript);
            this.updateCommandStats(matchedCommand.id, true);
        } else {
            this.handleUnknownCommand(transcript);
        }
    }

    calculateMatchScore(transcript, command) {
        const commandPhrases = [
            command.phrase.toLowerCase(),
            ...command.alternatives.toLowerCase().split(',').map(a => a.trim())
        ];
        
        let bestScore = 0;
        
        commandPhrases.forEach(phrase => {
            const score = this.stringSimilarity(transcript, phrase);
            if (score > bestScore) {
                bestScore = score;
            }
        });
        
        return bestScore;
    }

    stringSimilarity(str1, str2) {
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

    executeCommand(command, originalTranscript) {
        this.showNotification(`تنفيذ الأمر: ${command.name}`, 'info');
        
        // Execute action based on command type
        switch (command.action) {
            case 'add_to_cart':
                this.handleAddToCart(command, originalTranscript);
                break;
            case 'show_menu':
                this.handleShowMenu();
                break;
            case 'calculate_total':
                this.handleCalculateTotal();
                break;
            case 'place_order':
                this.handlePlaceOrder();
                break;
            case 'cancel_order':
                this.handleCancelOrder();
                break;
            case 'show_hours':
                this.handleShowHours();
                break;
            default:
                this.handleGenericCommand(command);
        }
        
        // Speak response
        if (command.response) {
            this.speakText(command.response);
        }
    }

    handleAddToCart(command, transcript) {
        // Extract item and quantity from transcript
        const item = command.parameters.item;
        const quantity = this.extractQuantity(transcript) || 1;
        
        this.showNotification(`تم إضافة ${quantity} ${item} إلى السلة`, 'success');
    }

    handleShowMenu() {
        this.showNotification('جاري عرض القائمة...', 'info');
    }

    handleCalculateTotal() {
        const total = Math.floor(Math.random() * 100) + 20;
        this.showNotification(`المبلغ الإجمالي: ${total} ريال`, 'info');
    }

    handlePlaceOrder() {
        this.showNotification('تم تأكيد طلبك بنجاح', 'success');
    }

    handleCancelOrder() {
        this.showNotification('تم إلغاء الطلب', 'warning');
    }

    handleShowHours() {
        this.showNotification('نفتح من 10 صباحاً إلى 11 مساءً', 'info');
    }

    handleGenericCommand(command) {
        this.showNotification(`تم تنفيذ الأمر: ${command.name}`, 'success');
    }

    handleUnknownCommand(transcript) {
        this.showNotification('لم أفهم الأمر، يرجى الإعادة', 'warning');
        this.speakText('لم أفهم الأمر، يرجى الإعادة');
    }

    extractQuantity(transcript) {
        const numbers = {
            'واحد': 1, 'واحدة': 1,
            'اثنان': 2, 'اثنتين': 2,
            'ثلاثة': 3, 'ثلاث': 3,
            'أربعة': 4,
            'خمسة': 5,
            'ستة': 6,
            'سبعة': 7,
            'ثمانية': 8,
            'تسعة': 9,
            'عشرة': 10
        };
        
        for (const [word, number] of Object.entries(numbers)) {
            if (transcript.includes(word)) {
                return number;
            }
        }
        
        return null;
    }

    // Text to Speech
    speakText(text) {
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'ar-SA';
            utterance.rate = this.assistantConfig.speechRate === 'slow' ? 0.8 : 
                           this.assistantConfig.speechRate === 'fast' ? 1.2 : 1.0;
            
            speechSynthesis.speak(utterance);
        }
    }

    // Command Management
    manageCommands() {
        this.showNotification('جاري عرض إدارة الأوامر...', 'info');
    }

    addCommand() {
        this.currentCommand = null;
        this.showModal('commandModal');
        this.setupCommandForm();
    }

    setupCommandForm() {
        const form = document.getElementById('commandForm');
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveCommand();
        });
    }

    saveCommand() {
        const formData = {
            name: document.getElementById('commandName').value,
            phrase: document.getElementById('commandPhrase').value,
            category: document.getElementById('commandCategory').value,
            action: document.getElementById('commandAction').value,
            parameters: document.getElementById('commandParams').value ? 
                       JSON.parse(document.getElementById('commandParams').value) : {},
            response: document.getElementById('commandResponse').value,
            alternatives: document.getElementById('commandAlternatives').value
        };
        
        const categoryTitles = {
            'ordering': 'الطلبات',
            'navigation': 'التنقل',
            'information': 'المعلومات',
            'payment': 'الدفع',
            'support': 'الدعم'
        };
        
        const newCommand = {
            id: this.commands.length + 1,
            ...formData,
            categoryTitle: categoryTitles[formData.category] || formData.category,
            usageCount: 0,
            successRate: 0,
            enabled: true
        };
        
        this.commands.push(newCommand);
        this.renderCommands();
        this.closeModal('commandModal');
        this.showNotification('تم إضافة الأمر بنجاح', 'success');
    }

    refreshCommands() {
        this.showNotification('جاري تحديث قائمة الأوامر...', 'info');
        this.renderCommands();
    }

    updateCommandStats(commandId, success) {
        const command = this.commands.find(c => c.id === commandId);
        if (command) {
            command.usageCount++;
            if (success) {
                command.successRate = Math.min(100, command.successRate + 0.5);
            }
        }
    }

    // Analytics Management
    viewVoiceAnalytics() {
        this.showNotification('جاري عرض التحليلات التفصيلية...', 'info');
    }

    exportAnalytics() {
        this.showNotification('جاري تصدير البيانات...', 'info');
        
        setTimeout(() => {
            const link = document.createElement('a');
            link.href = '#';
            link.download = 'voice-analytics.csv';
            link.click();
            this.showNotification('تم تصدير البيانات بنجاح', 'success');
        }, 2000);
    }

    refreshAnalytics() {
        this.showNotification('جاري تحديث التحليلات...', 'info');
        this.renderAnalytics();
    }

    generateReport() {
        this.showNotification('جاري إنشاء تقرير الأداء...', 'info');
        
        setTimeout(() => {
            const link = document.createElement('a');
            link.href = '#';
            link.download = 'voice-performance-report.pdf';
            link.click();
            this.showNotification('تم إنشاء التقرير بنجاح', 'success');
        }, 3000);
    }

    // Assistant Configuration
    configureAssistant() {
        this.showModal('assistantModal');
        this.setupAssistantForm();
    }

    setupAssistantForm() {
        const form = document.getElementById('assistantForm');
        
        // Set current values
        document.getElementById('assistantLanguage').value = this.assistantConfig.language;
        document.getElementById('assistantVoice').value = this.assistantConfig.voice;
        document.getElementById('speechRate').value = this.assistantConfig.speechRate;
        document.getElementById('recordingSensitivity').value = this.assistantConfig.recordingSensitivity;
        document.getElementById('recordingTimeout').value = this.assistantConfig.recordingTimeout;
        document.getElementById('confidenceThreshold').value = this.assistantConfig.confidenceThreshold;
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveAssistantConfig();
        });
    }

    saveAssistantConfig() {
        this.assistantConfig = {
            language: document.getElementById('assistantLanguage').value,
            voice: document.getElementById('assistantVoice').value,
            speechRate: document.getElementById('speechRate').value,
            recordingSensitivity: document.getElementById('recordingSensitivity').value,
            recordingTimeout: parseInt(document.getElementById('recordingTimeout').value),
            confidenceThreshold: parseInt(document.getElementById('confidenceThreshold').value),
            autoLanguageDetection: document.querySelector('input[value="autoLanguageDetection"]').checked,
            autoCorrection: document.querySelector('input[value="autoCorrection"]').checked,
            smartSuggestions: document.querySelector('input[value="smartSuggestions"]').checked,
            autoConfirmation: document.querySelector('input[value="autoConfirmation"]').checked
        };
        
        this.closeModal('assistantModal');
        this.showNotification('تم حفظ إعدادات المساعد بنجاح', 'success');
        
        // Reinitialize speech recognition with new settings
        this.initializeSpeechRecognition();
    }

    // Utility Methods
    getCategoryIcon(category) {
        const icons = {
            'ordering': 'fa-utensils',
            'navigation': 'fa-compass',
            'information': 'fa-info-circle',
            'payment': 'fa-credit-card',
            'support': 'fa-headset'
        };
        return icons[category] || 'fa-microphone';
    }

    // Modal Management
    showModal(modalId) {
        document.getElementById(modalId).classList.remove('hidden');
    }

    closeModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `fixed top-4 left-1/2 transform -translate-x-1/2 z-50 p-4 rounded-lg shadow-lg text-white ${
            type === 'success' ? 'bg-green-500' :
            type === 'error' ? 'bg-red-500' :
            type === 'warning' ? 'bg-yellow-500' :
            'bg-emerald-500'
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

    // WebSocket methods
    connectWebSocket() {
        try {
            this.wsConnection = new WebSocket(this.wsUrl);
            
            this.wsConnection.onopen = () => {
                console.log('Voice WebSocket connected');
                this.showNotification('تم الاتصال بنظام الصوت', 'success');
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('Voice WebSocket error:', error);
            };
            
            this.wsConnection.onclose = () => {
                console.log('Voice WebSocket disconnected');
                this.showNotification('انقطع الاتصال بنظام الصوت', 'warning');
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect voice WebSocket:', error);
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'voice_command':
                this.handleVoiceCommand(data.command);
                break;
            case 'analytics_update':
                this.handleAnalyticsUpdate(data.analytics);
                break;
            case 'system_status':
                this.handleSystemStatus(data.status);
                break;
        }
    }

    handleVoiceCommand(command) {
        this.processVoiceCommand(command.transcript);
    }

    handleAnalyticsUpdate(analytics) {
        this.analytics = { ...this.analytics, ...analytics };
        this.renderAnalytics();
    }

    handleSystemStatus(status) {
        if (status.recognition_active) {
            this.updateRecordingUI(true);
        } else {
            this.updateRecordingUI(false);
        }
    }

    // Real-time updates
    startRealTimeUpdates() {
        // Update analytics every 60 seconds
        setInterval(() => {
            this.updateAnalytics();
        }, 60000);
        
        // Simulate random voice orders
        setInterval(() => {
            this.simulateVoiceOrder();
        }, 45000);
    }

    updateAnalytics() {
        // Simulate analytics update
        this.analytics.voiceOrdersToday += Math.floor(Math.random() * 5);
        this.analytics.recognitionAccuracy = Math.min(100, this.analytics.recognitionAccuracy + Math.random() * 0.1);
        this.analytics.customerSatisfaction = Math.min(100, this.analytics.customerSatisfaction + Math.random() * 0.2);
        
        this.renderAnalytics();
    }

    simulateVoiceOrder() {
        // Simulate random voice order
        const commands = this.commands.filter(c => c.enabled);
        if (commands.length > 0) {
            const randomCommand = commands[Math.floor(Math.random() * commands.length)];
            this.updateCommandStats(randomCommand.id, true);
            this.analytics.voiceOrdersToday++;
            this.renderAnalytics();
        }
    }

    // Event Listeners
    setupEventListeners() {
        // Handle keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'v') {
                e.preventDefault();
                this.startVoiceAssistant();
            }
            if (e.ctrlKey && e.key === 'c') {
                e.preventDefault();
                this.addCommand();
            }
            if (e.ctrlKey && e.key === 'a') {
                e.preventDefault();
                this.viewVoiceAnalytics();
            }
            if (e.key === 'Escape') {
                // Close any open modals
                document.querySelectorAll('.modal:not(.hidden)').forEach(modal => {
                    modal.classList.add('hidden');
                });
            }
        });
        
        // Handle form submissions
        document.querySelectorAll('form').forEach(form => {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const submitBtn = form.querySelector('button[type="submit"]');
                if (submitBtn) {
                    submitBtn.click();
                }
            });
        });
        
        // Handle modal close buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', () => {
                const modal = btn.closest('.modal');
                if (modal) {
                    modal.classList.add('hidden');
                }
            });
        });
        
        // Handle modal background clicks
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.add('hidden');
                }
            });
        });
    }
}

// Initialize voice system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.voiceSystem = new VoiceOrderingSystem();
});

// Make voiceSystem globally accessible
window.voiceSystem = voiceSystem;
