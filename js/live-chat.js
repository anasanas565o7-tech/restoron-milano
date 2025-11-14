// Advanced Live Chat Support System
class LiveChatSystem {
    constructor(options = {}) {
        this.websocketUrl = options.websocketUrl || 'ws://localhost:3004';
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.currentSession = null;
        this.messages = [];
        this.isConnected = false;
        this.isTyping = false;
        this.agentTyping = false;
        this.websocket = null;
        this.chatHistory = [];
        this.init();
    }

    init() {
        this.setupWebSocket();
        this.createChatWidget();
        this.setupEventListeners();
        this.loadChatHistory();
        this.setupNotifications();
    }

    setupWebSocket() {
        try {
            this.websocket = new WebSocket(this.websocketUrl);
            
            this.websocket.onopen = () => {
                this.isConnected = true;
                this.updateConnectionStatus('متصل');
                this.showToast('تم الاتصال بخدمة الدردشة', 'success');
            };

            this.websocket.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };

            this.websocket.onclose = () => {
                this.isConnected = false;
                this.updateConnectionStatus('غير متصل');
                this.showToast('انقطع الاتصال بخدمة الدردشة', 'warning');
                // Attempt to reconnect after 5 seconds
                setTimeout(() => this.setupWebSocket(), 5000);
            };

            this.websocket.onerror = (error) => {
                console.error('WebSocket error:', error);
                this.showToast('خطأ في الاتصال بالدردشة', 'error');
            };
        } catch (error) {
            console.log('WebSocket not available, using HTTP fallback');
            this.startPollingFallback();
        }
    }

    createChatWidget() {
        // Create chat widget HTML
        const chatWidget = document.createElement('div');
        chatWidget.id = 'liveChatWidget';
        chatWidget.className = 'fixed bottom-4 left-4 z-50';
        chatWidget.innerHTML = `
            <!-- Chat Button -->
            <button id="chatToggleBtn" onclick="liveChat.toggleChat()" 
                    class="bg-blue-600 text-white w-14 h-14 rounded-full shadow-lg hover:bg-blue-700 transition-all duration-300 flex items-center justify-center relative">
                <i class="fas fa-comments text-xl"></i>
                <span id="unreadBadge" class="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full hidden">0</span>
            </button>

            <!-- Chat Window -->
            <div id="chatWindow" class="hidden absolute bottom-16 left-0 w-96 bg-white rounded-lg shadow-2xl overflow-hidden">
                <!-- Chat Header -->
                <div class="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 flex justify-between items-center">
                    <div class="flex items-center">
                        <div class="relative">
                            <i class="fas fa-headset text-2xl ml-3"></i>
                            <span id="connectionIndicator" class="absolute -bottom-1 -right-1 w-3 h-3 bg-green-400 rounded-full"></span>
                        </div>
                        <div>
                            <h4 class="font-bold">خدمة العملاء</h4>
                            <p class="text-xs opacity-90" id="connectionStatus">متصل</p>
                        </div>
                    </div>
                    <div class="flex items-center space-x-reverse space-x-2">
                        <button onclick="liveChat.minimizeChat()" class="hover:bg-blue-800 p-1 rounded transition">
                            <i class="fas fa-minus"></i>
                        </button>
                        <button onclick="liveChat.closeChat()" class="hover:bg-blue-800 p-1 rounded transition">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>

                <!-- Chat Messages -->
                <div id="chatMessages" class="h-96 overflow-y-auto p-4 bg-gray-50">
                    <div class="text-center text-gray-500 text-sm py-8">
                        <i class="fas fa-comments text-4xl mb-3"></i>
                        <p>مرحباً! كيف يمكننا مساعدتك اليوم؟</p>
                    </div>
                </div>

                <!-- Agent Typing Indicator -->
                <div id="agentTypingIndicator" class="hidden px-4 py-2 bg-gray-50">
                    <div class="flex items-center text-gray-600 text-sm">
                        <div class="flex space-x-reverse space-x-1 ml-2">
                            <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0ms"></div>
                            <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 150ms"></div>
                            <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 300ms"></div>
                        </div>
                        <span>الموظف يكتب...</span>
                    </div>
                </div>

                <!-- Quick Replies -->
                <div id="quickReplies" class="px-4 py-2 bg-white border-t">
                    <div class="flex flex-wrap gap-2">
                        <button onclick="liveChat.sendQuickReply('استفسار عن الطلب')" class="bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded-full text-sm transition">استفسار عن الطلب</button>
                        <button onclick="liveChat.sendQuickReply('حالة التوصيل')" class="bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded-full text-sm transition">حالة التوصيل</button>
                        <button onclick="liveChat.sendQuickReply('مشكلة في الدفع')" class="bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded-full text-sm transition">مشكلة في الدفع</button>
                        <button onclick="liveChat.sendQuickReply('إلغاء الطلب')" class="bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded-full text-sm transition">إلغاء الطلب</button>
                    </div>
                </div>

                <!-- Chat Input -->
                <div class="p-4 bg-white border-t">
                    <div class="flex items-center space-x-reverse space-x-2">
                        <button onclick="liveChat.attachFile()" class="text-gray-500 hover:text-blue-600 transition">
                            <i class="fas fa-paperclip"></i>
                        </button>
                        <input type="file" id="fileInput" class="hidden" accept="image/*,.pdf,.doc,.docx" onchange="liveChat.handleFileSelect(event)">
                        <input type="text" id="chatInput" placeholder="اكتب رسالتك..." 
                               class="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:border-blue-500"
                               onkeypress="liveChat.handleInputKeypress(event)">
                        <button onclick="liveChat.sendMessage()" id="sendBtn" 
                                class="bg-blue-600 text-white w-10 h-10 rounded-full hover:bg-blue-700 transition flex items-center justify-center">
                            <i class="fas fa-paper-plane"></i>
                        </button>
                    </div>
                </div>

                <!-- Chat Footer -->
                <div class="bg-gray-100 px-4 py-2 text-xs text-gray-600 text-center">
                    <i class="fas fa-lock ml-1"></i>
                    جميع المحادثات مشفرة وآمنة
                </div>
            </div>

            <!-- Minimized Chat -->
            <div id="minimizedChat" class="hidden absolute bottom-16 left-0 bg-white rounded-lg shadow-lg p-3 flex items-center space-x-reverse space-x-2">
                <i class="fas fa-comments text-blue-600"></i>
                <span class="text-sm font-medium">الدردشة مفتوحة</span>
                <button onclick="liveChat.restoreChat()" class="text-gray-500 hover:text-gray-700">
                    <i class="fas fa-expand"></i>
                </button>
            </div>
        `;

        document.body.appendChild(chatWidget);
    }

    setupEventListeners() {
        // Listen for chat events
        document.addEventListener('chatMessage', (e) => {
            this.receiveMessage(e.detail.message);
        });

        document.addEventListener('chatNotification', (e) => {
            this.showNotification(e.detail.title, e.detail.body);
        });

        // Handle page visibility changes
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                this.markMessagesAsRead();
            }
        });

        // Handle typing indicator
        const chatInput = document.getElementById('chatInput');
        if (chatInput) {
            chatInput.addEventListener('input', () => {
                this.handleTyping();
            });
        }
    }

    toggleChat() {
        const chatWindow = document.getElementById('chatWindow');
        const chatButton = document.getElementById('chatToggleBtn');
        
        if (chatWindow.classList.contains('hidden')) {
            this.openChat();
        } else {
            this.closeChat();
        }
    }

    openChat() {
        const chatWindow = document.getElementById('chatWindow');
        const chatButton = document.getElementById('chatToggleBtn');
        
        chatWindow.classList.remove('hidden');
        chatButton.classList.add('bg-gray-600');
        this.markMessagesAsRead();
        this.focusInput();
        
        // Start new session if needed
        if (!this.currentSession) {
            this.startNewSession();
        }
    }

    closeChat() {
        const chatWindow = document.getElementById('chatWindow');
        const chatButton = document.getElementById('chatToggleBtn');
        
        chatWindow.classList.add('hidden');
        chatButton.classList.remove('bg-gray-600');
    }

    minimizeChat() {
        const chatWindow = document.getElementById('chatWindow');
        const minimizedChat = document.getElementById('minimizedChat');
        
        chatWindow.classList.add('hidden');
        minimizedChat.classList.remove('hidden');
    }

    restoreChat() {
        const chatWindow = document.getElementById('chatWindow');
        const minimizedChat = document.getElementById('minimizedChat');
        
        minimizedChat.classList.add('hidden');
        chatWindow.classList.remove('hidden');
        this.focusInput();
    }

    async startNewSession() {
        try {
            const response = await fetch(`${this.apiUrl}/chat/sessions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    customerName: this.getCustomerName(),
                    customerEmail: this.getCustomerEmail(),
                    page: window.location.pathname,
                    userAgent: navigator.userAgent,
                    startTime: new Date().toISOString()
                })
            });

            const result = await response.json();
            if (result.success) {
                this.currentSession = result.data;
                this.addSystemMessage('تم الاتصال بخدمة العملاء. سيتم الرد عليك قريباً.');
                
                // Notify agents about new session
                if (this.websocket) {
                    this.websocket.send(JSON.stringify({
                        type: 'new_session',
                        sessionId: this.currentSession.id
                    }));
                }
            }
        } catch (error) {
            console.error('Error starting chat session:', error);
            this.addSystemMessage('لا يمكن الاتصال بخدمة العملاء حالياً. يرجى المحاولة لاحقاً.');
        }
    }

    sendMessage() {
        const input = document.getElementById('chatInput');
        const message = input.value.trim();
        
        if (!message || !this.isConnected) return;

        this.addMessage(message, 'customer');
        input.value = '';
        
        // Send message via WebSocket or HTTP
        if (this.websocket) {
            this.websocket.send(JSON.stringify({
                type: 'message',
                sessionId: this.currentSession?.id,
                message: message,
                sender: 'customer',
                timestamp: new Date().toISOString()
            }));
        } else {
            this.sendMessageViaHTTP(message);
        }

        this.stopTyping();
    }

    async sendMessageViaHTTP(message) {
        try {
            const response = await fetch(`${this.apiUrl}/chat/messages`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    sessionId: this.currentSession?.id,
                    message: message,
                    sender: 'customer'
                })
            });

            const result = await response.json();
            if (!result.success) {
                this.addSystemMessage('فشل إرسال الرسالة. يرجى المحاولة مرة أخرى.');
            }
        } catch (error) {
            console.error('Error sending message:', error);
            this.addSystemMessage('خطأ في إرسال الرسالة');
        }
    }

    sendQuickReply(text) {
        const input = document.getElementById('chatInput');
        input.value = text;
        this.sendMessage();
    }

    receiveMessage(messageData) {
        this.addMessage(messageData.message, messageData.sender || 'agent');
        
        if (messageData.sender === 'agent') {
            this.showNotification('رسالة جديدة من خدمة العملاء', messageData.message);
            this.playNotificationSound();
        }
    }

    addMessage(message, sender) {
        const messagesContainer = document.getElementById('chatMessages');
        if (!messagesContainer) return;

        // Remove welcome message if it's the first message
        const welcomeMessage = messagesContainer.querySelector('.text-center');
        if (welcomeMessage) {
            welcomeMessage.remove();
        }

        const messageElement = document.createElement('div');
        messageElement.className = `flex mb-4 ${sender === 'customer' ? 'justify-start' : 'justify-end'}`;
        
        const time = new Date().toLocaleTimeString('ar-SA', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });

        messageElement.innerHTML = `
            <div class="max-w-xs ${sender === 'customer' ? 'order-2' : 'order-1'}">
                <div class="${sender === 'customer' 
                    ? 'bg-blue-600 text-white rounded-l-lg rounded-tr-lg' 
                    : 'bg-gray-200 text-gray-800 rounded-r-lg rounded-tl-lg'
                } px-4 py-2 shadow">
                    <p class="text-sm">${this.escapeHtml(message)}</p>
                </div>
                <p class="text-xs text-gray-500 mt-1 ${sender === 'customer' ? 'text-right' : 'text-left'}">
                    ${time}
                    ${sender === 'agent' ? ' • الموظف' : ' • أنت'}
                </p>
            </div>
            <div class="${sender === 'customer' ? 'order-1 ml-2' : 'order-2 mr-2'}">
                <div class="w-8 h-8 rounded-full ${sender === 'customer' 
                    ? 'bg-blue-100 flex items-center justify-center' 
                    : 'bg-gray-300 flex items-center justify-center'
                }">
                    <i class="fas ${sender === 'customer' ? 'fa-user text-blue-600' : 'fa-headset text-gray-600'} text-sm"></i>
                </div>
            </div>
        `;

        messagesContainer.appendChild(messageElement);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;

        // Save message to history
        this.messages.push({
            message: message,
            sender: sender,
            timestamp: new Date().toISOString()
        });

        this.saveChatHistory();
    }

    addSystemMessage(message) {
        const messagesContainer = document.getElementById('chatMessages');
        if (!messagesContainer) return;

        const messageElement = document.createElement('div');
        messageElement.className = 'text-center py-2';
        messageElement.innerHTML = `
            <span class="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs">
                <i class="fas fa-info-circle ml-1"></i>
                ${message}
            </span>
        `;

        messagesContainer.appendChild(messageElement);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    handleTyping() {
        if (!this.isTyping) {
            this.isTyping = true;
            if (this.websocket) {
                this.websocket.send(JSON.stringify({
                    type: 'typing_start',
                    sessionId: this.currentSession?.id,
                    sender: 'customer'
                }));
            }
        }

        clearTimeout(this.typingTimeout);
        this.typingTimeout = setTimeout(() => {
            this.stopTyping();
        }, 1000);
    }

    stopTyping() {
        if (this.isTyping) {
            this.isTyping = false;
            if (this.websocket) {
                this.websocket.send(JSON.stringify({
                    type: 'typing_stop',
                    sessionId: this.currentSession?.id,
                    sender: 'customer'
                }));
            }
        }
    }

    showAgentTyping(show) {
        const indicator = document.getElementById('agentTypingIndicator');
        if (indicator) {
            if (show) {
                indicator.classList.remove('hidden');
            } else {
                indicator.classList.add('hidden');
            }
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'message':
                this.receiveMessage(data);
                break;
            case 'typing_start':
                if (data.sender === 'agent') {
                    this.showAgentTyping(true);
                }
                break;
            case 'typing_stop':
                if (data.sender === 'agent') {
                    this.showAgentTyping(false);
                }
                break;
            case 'agent_joined':
                this.addSystemMessage('انضم موظف خدمة العملاء إلى المحادثة');
                break;
            case 'agent_left':
                this.addSystemMessage('غادر موظف خدمة العملاء المحادثة');
                break;
            case 'session_ended':
                this.addSystemMessage('تم إنهاء المحادثة');
                this.currentSession = null;
                break;
        }
    }

    attachFile() {
        document.getElementById('fileInput').click();
    }

    handleFileSelect(event) {
        const file = event.target.files[0];
        if (!file) return;

        // Check file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            this.showToast('حجم الملف كبير جداً. الحد الأقصى 5 ميجابايت', 'error');
            return;
        }

        // Check file type
        const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        if (!allowedTypes.includes(file.type)) {
            this.showToast('نوع الملف غير مدعوم', 'error');
            return;
        }

        this.uploadFile(file);
    }

    async uploadFile(file) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('sessionId', this.currentSession?.id);

        try {
            this.addSystemMessage(`جاري رفع الملف: ${file.name}...`);

            const response = await fetch(`${this.apiUrl}/chat/upload`, {
                method: 'POST',
                body: formData
            });

            const result = await response.json();
            if (result.success) {
                this.addMessage(`📎 ${file.name}`, 'customer');
                this.showToast('تم رفع الملف بنجاح', 'success');
            } else {
                this.addSystemMessage('فشل رفع الملف');
            }
        } catch (error) {
            console.error('Error uploading file:', error);
            this.addSystemMessage('خطأ في رفع الملف');
        }
    }

    handleInputKeypress(event) {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            this.sendMessage();
        }
    }

    focusInput() {
        const input = document.getElementById('chatInput');
        if (input) {
            input.focus();
        }
    }

    updateConnectionStatus(status) {
        const statusElement = document.getElementById('connectionStatus');
        const indicator = document.getElementById('connectionIndicator');
        
        if (statusElement) {
            statusElement.textContent = status;
        }
        
        if (indicator) {
            if (status === 'متصل') {
                indicator.className = 'absolute -bottom-1 -right-1 w-3 h-3 bg-green-400 rounded-full';
            } else {
                indicator.className = 'absolute -bottom-1 -right-1 w-3 h-3 bg-red-400 rounded-full';
            }
        }
    }

    markMessagesAsRead() {
        const badge = document.getElementById('unreadBadge');
        if (badge) {
            badge.classList.add('hidden');
            badge.textContent = '0';
        }
    }

    updateUnreadCount() {
        const unreadCount = this.messages.filter(m => 
            m.sender === 'agent' && !m.read
        ).length;

        const badge = document.getElementById('unreadBadge');
        if (badge && unreadCount > 0) {
            badge.classList.remove('hidden');
            badge.textContent = unreadCount.toString();
        }
    }

    setupNotifications() {
        // Request notification permission
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }

    showNotification(title, body) {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(title, {
                body: body,
                icon: '/favicon.ico',
                badge: '/favicon.ico',
                tag: 'chat-message'
            });
        }
    }

    playNotificationSound() {
        // Play notification sound
        const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmFgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
        audio.volume = 0.3;
        audio.play().catch(e => console.log('Cannot play notification sound'));
    }

    loadChatHistory() {
        const saved = localStorage.getItem('chatHistory');
        if (saved) {
            this.chatHistory = JSON.parse(saved);
        }
    }

    saveChatHistory() {
        localStorage.setItem('chatHistory', JSON.stringify(this.messages));
    }

    startPollingFallback() {
        // Fallback for when WebSocket is not available
        setInterval(() => {
            if (this.currentSession && !this.isConnected) {
                this.pollNewMessages();
            }
        }, 5000);
    }

    async pollNewMessages() {
        try {
            const response = await fetch(`${this.apiUrl}/chat/sessions/${this.currentSession?.id}/messages`);
            const result = await response.json();
            
            if (result.success) {
                const newMessages = result.data.filter(msg => 
                    !this.messages.some(existing => existing.timestamp === msg.timestamp)
                );
                
                newMessages.forEach(msg => {
                    this.receiveMessage(msg);
                });
            }
        } catch (error) {
            console.error('Error polling messages:', error);
        }
    }

    getCustomerName() {
        // Get customer name from user data or localStorage
        const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
        return user.name || 'عميل';
    }

    getCustomerEmail() {
        // Get customer email from user data or localStorage
        const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
        return user.email || '';
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg text-white ${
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

    // Public methods
    endChat() {
        if (this.websocket) {
            this.websocket.send(JSON.stringify({
                type: 'end_session',
                sessionId: this.currentSession?.id
            }));
        }
        
        this.addSystemMessage('تم إنهاء المحادثة. شكراً لتواصلك معنا!');
        this.currentSession = null;
        
        setTimeout(() => {
            this.closeChat();
        }, 3000);
    }

    rateSession(rating) {
        // Rate the chat session
        if (this.currentSession) {
            fetch(`${this.apiUrl}/chat/sessions/${this.currentSession.id}/rate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ rating: rating })
            });
        }
    }
}

// Initialize live chat when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.liveChat = new LiveChatSystem();
});

// Make liveChat globally accessible
window.liveChat = liveChat;
