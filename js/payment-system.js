// Advanced Payment System
class PaymentSystem {
    constructor(options = {}) {
        this.apiKey = options.apiKey || 'pk_test_demo_key';
        this.currency = options.currency || 'SAR';
        this.supportedMethods = ['card', 'paypal', 'apple-pay', 'google-pay', 'stc-pay', 'mada'];
        this.currentOrder = null;
        this.paymentProvider = null;
        this.init();
    }

    init() {
        this.setupPaymentProviders();
        this.setupPaymentForms();
        this.setupEventListeners();
        this.initPaymentUI();
    }

    setupPaymentProviders() {
        // Initialize Stripe (simulated)
        this.stripe = {
            createToken: this.createStripeToken.bind(this),
            confirmPayment: this.confirmStripePayment.bind(this)
        };

        // Initialize PayPal (simulated)
        this.paypal = {
            createOrder: this.createPayPalOrder.bind(this),
            capturePayment: this.capturePayPalPayment.bind(this)
        };

        // Initialize Apple Pay
        this.applePay = {
            isAvailable: this.checkApplePayAvailability.bind(this),
            makePayment: this.makeApplePayPayment.bind(this)
        };

        // Initialize Google Pay
        this.googlePay = {
            isAvailable: this.checkGooglePayAvailability.bind(this),
            makePayment: this.makeGooglePayPayment.bind(this)
        };

        // Initialize STC Pay
        this.stcPay = {
            initiatePayment: this.initiateSTCPayment.bind(this),
            checkStatus: this.checkSTCPaymentStatus.bind(this)
        };

        // Initialize Mada
        this.mada = {
            validateCard: this.validateMadaCard.bind(this),
            processPayment: this.processMadaPayment.bind(this)
        };
    }

    setupPaymentForms() {
        // Create payment modal if it doesn't exist
        this.createPaymentModal();
    }

    createPaymentModal() {
        const modal = document.createElement('div');
        modal.id = 'paymentModal';
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 hidden';
        modal.innerHTML = `
            <div class="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div class="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
                    <h3 class="text-xl font-bold">اختر طريقة الدفع</h3>
                    <button onclick="paymentSystem.closePaymentModal()" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times text-xl"></i>
                    </button>
                </div>
                
                <div class="p-6">
                    <!-- Order Summary -->
                    <div id="paymentOrderSummary" class="bg-gray-50 rounded-lg p-4 mb-6">
                        <!-- Will be populated dynamically -->
                    </div>

                    <!-- Payment Methods -->
                    <div class="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                        <button onclick="paymentSystem.selectPaymentMethod('card')" class="payment-method-btn border-2 border-gray-200 rounded-lg p-4 hover:border-blue-500 transition">
                            <i class="fas fa-credit-card text-2xl text-blue-600 mb-2"></i>
                            <p class="font-semibold">بطاقة ائتمان</p>
                            <p class="text-xs text-gray-500">Visa/Mastercard</p>
                        </button>
                        
                        <button onclick="paymentSystem.selectPaymentMethod('paypal')" class="payment-method-btn border-2 border-gray-200 rounded-lg p-4 hover:border-blue-500 transition">
                            <i class="fab fa-paypal text-2xl text-blue-700 mb-2"></i>
                            <p class="font-semibold">PayPal</p>
                            <p class="text-xs text-gray-500">دفع آمن</p>
                        </button>
                        
                        <button onclick="paymentSystem.selectPaymentMethod('apple-pay')" class="payment-method-btn border-2 border-gray-200 rounded-lg p-4 hover:border-blue-500 transition">
                            <i class="fab fa-apple text-2xl text-gray-800 mb-2"></i>
                            <p class="font-semibold">Apple Pay</p>
                            <p class="text-xs text-gray-500">سريع وآمن</p>
                        </button>
                        
                        <button onclick="paymentSystem.selectPaymentMethod('google-pay')" class="payment-method-btn border-2 border-gray-200 rounded-lg p-4 hover:border-blue-500 transition">
                            <i class="fab fa-google text-2xl text-green-600 mb-2"></i>
                            <p class="font-semibold">Google Pay</p>
                            <p class="text-xs text-gray-500">دفع بنقرة</p>
                        </button>
                        
                        <button onclick="paymentSystem.selectPaymentMethod('stc-pay')" class="payment-method-btn border-2 border-gray-200 rounded-lg p-4 hover:border-blue-500 transition">
                            <i class="fas fa-mobile-alt text-2xl text-purple-600 mb-2"></i>
                            <p class="font-semibold">STC Pay</p>
                            <p class="text-xs text-gray-500">محفظة إلكترونية</p>
                        </button>
                        
                        <button onclick="paymentSystem.selectPaymentMethod('mada')" class="payment-method-btn border-2 border-gray-200 rounded-lg p-4 hover:border-blue-500 transition">
                            <i class="fas fa-credit-card text-2xl text-red-600 mb-2"></i>
                            <p class="font-semibold">مادة</p>
                            <p class="text-xs text-gray-500">بطاقة محلية</p>
                        </button>
                        
                        <button onclick="paymentSystem.selectPaymentMethod('cash')" class="payment-method-btn border-2 border-gray-200 rounded-lg p-4 hover:border-blue-500 transition">
                            <i class="fas fa-money-bill-wave text-2xl text-green-500 mb-2"></i>
                            <p class="font-semibold">دفع عند الاستلام</p>
                            <p class="text-xs text-gray-500">نقدي</p>
                        </button>
                    </div>

                    <!-- Payment Form Container -->
                    <div id="paymentFormContainer" class="hidden">
                        <!-- Payment forms will be inserted here -->
                    </div>

                    <!-- Payment Actions -->
                    <div id="paymentActions" class="hidden">
                        <div class="flex justify-between items-center mb-4">
                            <button onclick="paymentSystem.selectPaymentMethod(null)" class="text-gray-600 hover:text-gray-800">
                                <i class="fas fa-arrow-right ml-2"></i>
                                تغيير طريقة الدفع
                            </button>
                            <div class="text-2xl font-bold text-gray-800" id="paymentTotal">
                                <!-- Total will be shown here -->
                            </div>
                        </div>
                        
                        <button id="confirmPaymentBtn" onclick="paymentSystem.confirmPayment()" class="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition font-semibold">
                            <i class="fas fa-lock ml-2"></i>
                            تأكيد الدفع الآمن
                        </button>
                        
                        <div class="mt-4 text-center text-sm text-gray-600">
                            <i class="fas fa-shield-alt ml-1"></i>
                            جميع المعاملات مشفرة وآمنة 100%
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    setupEventListeners() {
        // Listen for payment events
        document.addEventListener('paymentRequested', (e) => {
            this.initiatePayment(e.detail.order);
        });

        // Listen for payment method changes
        document.addEventListener('paymentMethodChanged', (e) => {
            this.handlePaymentMethodChange(e.detail.method);
        });
    }

    initPaymentUI() {
        // Initialize payment UI elements
        this.updatePaymentMethodsAvailability();
    }

    updatePaymentMethodsAvailability() {
        // Check availability of payment methods
        this.supportedMethods.forEach(method => {
            const btn = document.querySelector(`[onclick*="${method}"]`);
            if (btn) {
                if (method === 'apple-pay' && !this.applePay.isAvailable()) {
                    btn.disabled = true;
                    btn.classList.add('opacity-50', 'cursor-not-allowed');
                }
                if (method === 'google-pay' && !this.googlePay.isAvailable()) {
                    btn.disabled = true;
                    btn.classList.add('opacity-50', 'cursor-not-allowed');
                }
            }
        });
    }

    initiatePayment(order) {
        this.currentOrder = order;
        this.showPaymentModal();
        this.updateOrderSummary();
    }

    showPaymentModal() {
        const modal = document.getElementById('paymentModal');
        if (modal) {
            modal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        }
    }

    closePaymentModal() {
        const modal = document.getElementById('paymentModal');
        if (modal) {
            modal.classList.add('hidden');
            document.body.style.overflow = 'auto';
            this.resetPaymentForm();
        }
    }

    updateOrderSummary() {
        const summaryContainer = document.getElementById('paymentOrderSummary');
        if (!summaryContainer || !this.currentOrder) return;

        const { items, subtotal, delivery, tax, total } = this.currentOrder;
        
        summaryContainer.innerHTML = `
            <h4 class="font-bold mb-3">ملخص الطلب</h4>
            <div class="space-y-2">
                ${items.map(item => `
                    <div class="flex justify-between text-sm">
                        <span>${item.name} × ${item.quantity}</span>
                        <span>${item.price * item.quantity} ${this.currency}</span>
                    </div>
                `).join('')}
                <div class="border-t pt-2 mt-2">
                    <div class="flex justify-between">
                        <span>المجموع الفرعي</span>
                        <span>${subtotal} ${this.currency}</span>
                    </div>
                    <div class="flex justify-between">
                        <span>التوصيل</span>
                        <span>${delivery} ${this.currency}</span>
                    </div>
                    <div class="flex justify-between">
                        <span>الضريبة (15%)</span>
                        <span>${tax} ${this.currency}</span>
                    </div>
                    <div class="flex justify-between font-bold text-lg mt-2">
                        <span>الإجمالي</span>
                        <span class="text-green-600">${total} ${this.currency}</span>
                    </div>
                </div>
            </div>
        `;
    }

    selectPaymentMethod(method) {
        // Remove active class from all buttons
        document.querySelectorAll('.payment-method-btn').forEach(btn => {
            btn.classList.remove('border-blue-500', 'bg-blue-50');
        });

        if (!method) {
            this.hidePaymentForm();
            return;
        }

        // Add active class to selected button
        const selectedBtn = document.querySelector(`[onclick*="${method}"]`);
        if (selectedBtn) {
            selectedBtn.classList.add('border-blue-500', 'bg-blue-50');
        }

        this.paymentProvider = method;
        this.showPaymentForm(method);
    }

    showPaymentForm(method) {
        const formContainer = document.getElementById('paymentFormContainer');
        const actionsContainer = document.getElementById('paymentActions');
        
        if (!formContainer || !actionsContainer) return;

        let formHTML = '';

        switch (method) {
            case 'card':
                formHTML = this.getCardPaymentForm();
                break;
            case 'paypal':
                formHTML = this.getPayPalPaymentForm();
                break;
            case 'apple-pay':
                formHTML = this.getApplePayForm();
                break;
            case 'google-pay':
                formHTML = this.getGooglePayForm();
                break;
            case 'stc-pay':
                formHTML = this.getSTCPayForm();
                break;
            case 'mada':
                formHTML = this.getMadaPaymentForm();
                break;
            case 'cash':
                formHTML = this.getCashPaymentForm();
                break;
        }

        formContainer.innerHTML = formHTML;
        formContainer.classList.remove('hidden');
        actionsContainer.classList.remove('hidden');

        // Update total display
        const totalElement = document.getElementById('paymentTotal');
        if (totalElement && this.currentOrder) {
            totalElement.textContent = `${this.currentOrder.total} ${this.currency}`;
        }

        // Initialize method-specific UI
        this.initializePaymentMethod(method);
    }

    hidePaymentForm() {
        const formContainer = document.getElementById('paymentFormContainer');
        const actionsContainer = document.getElementById('paymentActions');
        
        if (formContainer) formContainer.classList.add('hidden');
        if (actionsContainer) actionsContainer.classList.add('hidden');
    }

    getCardPaymentForm() {
        return `
            <div class="space-y-4">
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">رقم البطاقة</label>
                    <div class="relative">
                        <input type="text" id="cardNumber" placeholder="1234 5678 9012 3456" maxlength="19" 
                               class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                        <div id="cardTypeIcon" class="absolute left-3 top-1/2 transform -translate-y-1/2">
                            <i class="fas fa-credit-card text-gray-400"></i>
                        </div>
                    </div>
                </div>
                
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">تاريخ الانتهاء</label>
                        <input type="text" id="cardExpiry" placeholder="MM/YY" maxlength="5" 
                               class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">CVV</label>
                        <input type="text" id="cardCVV" placeholder="123" maxlength="4" 
                               class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    </div>
                </div>
                
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">الاسم على البطاقة</label>
                    <input type="text" id="cardName" placeholder="JOHN DOE" 
                           class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                </div>
                
                <div class="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div class="flex items-start">
                        <i class="fas fa-info-circle text-blue-600 mt-1 ml-2"></i>
                        <div class="text-sm text-blue-800">
                            <p class="font-semibold mb-1">معلومات آمنة</p>
                            <p>بيانات بطاقتك مشفرة ولا يتم تخزينها على خوادمنا</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    getPayPalPaymentForm() {
        return `
            <div class="text-center py-8">
                <i class="fab fa-paypal text-6xl text-blue-700 mb-4"></i>
                <h4 class="text-xl font-bold mb-2">الدفع عبر PayPal</h4>
                <p class="text-gray-600 mb-6">سيتم توجيهك إلى صفحة PayPal الآمنة لإتمام الدفع</p>
                <div class="bg-gray-50 rounded-lg p-4">
                    <div class="flex items-center justify-center space-x-reverse space-x-4 text-sm text-gray-600">
                        <span><i class="fas fa-check text-green-500 ml-1"></i>حماية المشتري</span>
                        <span><i class="fas fa-check text-green-500 ml-1"></i>دفع آمن</span>
                        <span><i class="fas fa-check text-green-500 ml-1"></i>استرداد سهل</span>
                    </div>
                </div>
            </div>
        `;
    }

    getApplePayForm() {
        return `
            <div class="text-center py-8">
                <i class="fab fa-apple text-6xl text-gray-800 mb-4"></i>
                <h4 class="text-xl font-bold mb-2">Apple Pay</h4>
                <p class="text-gray-600 mb-6">استخدم Touch ID أو Face ID للدفع بسرعة وأمان</p>
                <button class="bg-black text-white px-8 py-4 rounded-lg flex items-center mx-auto hover:bg-gray-800 transition">
                    <i class="fab fa-apple text-xl ml-3"></i>
                    <span class="font-semibold">Pay with Apple Pay</span>
                </button>
            </div>
        `;
    }

    getGooglePayForm() {
        return `
            <div class="text-center py-8">
                <i class="fab fa-google text-6xl text-green-600 mb-4"></i>
                <h4 class="text-xl font-bold mb-2">Google Pay</h4>
                <p class="text-gray-600 mb-6">دفع سريع وآمن باستخدام حساب Google</p>
                <button class="bg-white border-2 border-gray-300 text-gray-800 px-8 py-4 rounded-lg flex items-center mx-auto hover:bg-gray-50 transition">
                    <i class="fab fa-google text-xl ml-3"></i>
                    <span class="font-semibold">Pay with Google Pay</span>
                </button>
            </div>
        `;
    }

    getSTCPayForm() {
        return `
            <div class="space-y-4">
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">رقم الجوال (STC Pay)</label>
                    <input type="tel" id="stcPhoneNumber" placeholder="05xxxxxxxx" maxlength="10" 
                           class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent">
                </div>
                
                <div class="bg-purple-50 border border-purple-200 rounded-lg p-4">
                    <div class="flex items-start">
                        <i class="fas fa-mobile-alt text-purple-600 mt-1 ml-2"></i>
                        <div class="text-sm text-purple-800">
                            <p class="font-semibold mb-1">كيفية الدفع:</p>
                            <ol class="list-decimal list-inside space-y-1">
                                <li>أدخل رقم الجوال المسجل في STC Pay</li>
                                <li>ستصلك رسالة تحتوي على رابط الدفع</li>
                                <li>افتح الرابط وأكمل الدفع</li>
                                <li>سيتم تأكيد طلبك تلقائياً</li>
                            </ol>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    getMadaPaymentForm() {
        return `
            <div class="space-y-4">
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">رقم بطاقة مادة</label>
                    <div class="relative">
                        <input type="text" id="madaCardNumber" placeholder="4xxxxxxx xxxxxx xxxx" maxlength="19" 
                               class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent">
                        <div class="absolute left-3 top-1/2 transform -translate-y-1/2">
                            <i class="fas fa-credit-card text-red-600"></i>
                        </div>
                    </div>
                </div>
                
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">تاريخ الانتهاء</label>
                        <input type="text" id="madaCardExpiry" placeholder="MM/YY" maxlength="5" 
                               class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">رمز التحقق</label>
                        <input type="text" id="madaCardCVV" placeholder="XXX" maxlength="3" 
                               class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent">
                    </div>
                </div>
                
                <div class="bg-red-50 border border-red-200 rounded-lg p-3">
                    <div class="flex items-center">
                        <i class="fas fa-shield-alt text-red-600 ml-2"></i>
                        <div class="text-sm text-red-800">
                            <p class="font-semibold">بطاقة مادة - للدفع المحلي فقط</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    getCashPaymentForm() {
        return `
            <div class="text-center py-8">
                <i class="fas fa-money-bill-wave text-6xl text-green-500 mb-4"></i>
                <h4 class="text-xl font-bold mb-2">الدفع عند الاستلام</h4>
                <p class="text-gray-600 mb-6">ادفع المبلغ عند استلام الطلب</p>
                <div class="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div class="grid grid-cols-2 gap-4 text-sm">
                        <div class="text-right">
                            <p class="font-semibold text-green-800">المبلغ المستحق</p>
                            <p class="text-2xl font-bold text-green-600">${this.currentOrder?.total || 0} ${this.currency}</p>
                        </div>
                        <div class="text-right">
                            <p class="font-semibold text-green-800">وقت التسليم المتوقع</p>
                            <p class="text-lg text-green-600">30-45 دقيقة</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    initializePaymentMethod(method) {
        switch (method) {
            case 'card':
                this.setupCardForm();
                break;
            case 'paypal':
                this.setupPayPalForm();
                break;
            case 'apple-pay':
                this.setupApplePayForm();
                break;
            case 'google-pay':
                this.setupGooglePayForm();
                break;
            case 'stc-pay':
                this.setupSTCPayForm();
                break;
            case 'mada':
                this.setupMadaForm();
                break;
        }
    }

    setupCardForm() {
        const cardNumberInput = document.getElementById('cardNumber');
        const cardExpiryInput = document.getElementById('cardExpiry');
        const cardCVVInput = document.getElementById('cardCVV');

        if (cardNumberInput) {
            cardNumberInput.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\s/g, '');
                let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
                e.target.value = formattedValue;
                
                // Detect card type
                this.detectCardType(value);
            });
        }

        if (cardExpiryInput) {
            cardExpiryInput.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length >= 2) {
                    value = value.slice(0, 2) + '/' + value.slice(2, 4);
                }
                e.target.value = value;
            });
        }

        if (cardCVVInput) {
            cardCVVInput.addEventListener('input', (e) => {
                e.target.value = e.target.value.replace(/\D/g, '');
            });
        }
    }

    detectCardType(cardNumber) {
        const iconElement = document.getElementById('cardTypeIcon');
        if (!iconElement) return;

        let iconClass = 'fas fa-credit-card text-gray-400';
        
        if (/^4/.test(cardNumber)) {
            iconClass = 'fab fa-cc-visa text-blue-600';
        } else if (/^5[1-5]/.test(cardNumber)) {
            iconClass = 'fab fa-cc-mastercard text-red-600';
        } else if (/^3[47]/.test(cardNumber)) {
            iconClass = 'fab fa-cc-amex text-blue-500';
        } else if (/^6/.test(cardNumber)) {
            iconClass = 'fab fa-cc-discover text-orange-600';
        }

        iconElement.innerHTML = `<i class="${iconClass}"></i>`;
    }

    async confirmPayment() {
        if (!this.paymentProvider || !this.currentOrder) {
            this.showToast('يرجى اختيار طريقة دفع', 'error');
            return;
        }

        const confirmBtn = document.getElementById('confirmPaymentBtn');
        if (confirmBtn) {
            confirmBtn.disabled = true;
            confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin ml-2"></i> جاري المعالجة...';
        }

        try {
            let paymentResult;

            switch (this.paymentProvider) {
                case 'card':
                    paymentResult = await this.processCardPayment();
                    break;
                case 'paypal':
                    paymentResult = await this.processPayPalPayment();
                    break;
                case 'apple-pay':
                    paymentResult = await this.processApplePayPayment();
                    break;
                case 'google-pay':
                    paymentResult = await this.processGooglePayPayment();
                    break;
                case 'stc-pay':
                    paymentResult = await this.processSTCPayment();
                    break;
                case 'mada':
                    paymentResult = await this.processMadaPayment();
                    break;
                case 'cash':
                    paymentResult = await this.processCashPayment();
                    break;
            }

            if (paymentResult.success) {
                this.handlePaymentSuccess(paymentResult);
            } else {
                this.handlePaymentError(paymentResult.error);
            }
        } catch (error) {
            this.handlePaymentError(error.message);
        } finally {
            if (confirmBtn) {
                confirmBtn.disabled = false;
                confirmBtn.innerHTML = '<i class="fas fa-lock ml-2"></i> تأكيد الدفع الآمن';
            }
        }
    }

    async processCardPayment() {
        const cardNumber = document.getElementById('cardNumber')?.value;
        const cardExpiry = document.getElementById('cardExpiry')?.value;
        const cardCVV = document.getElementById('cardCVV')?.value;
        const cardName = document.getElementById('cardName')?.value;

        if (!this.validateCardForm(cardNumber, cardExpiry, cardCVV, cardName)) {
            return { success: false, error: 'يرجى إدخال بيانات البطاقة بشكل صحيح' };
        }

        // Simulate Stripe payment processing
        const token = await this.stripe.createToken({
            number: cardNumber,
            exp_month: cardExpiry.split('/')[0],
            exp_year: cardExpiry.split('/')[1],
            cvc: cardCVV,
            name: cardName
        });

        if (token) {
            const result = await this.stripe.confirmPayment(token, this.currentOrder.total);
            return result;
        }

        return { success: false, error: 'فشل إنشاء رمز الدفع' };
    }

    validateCardForm(number, expiry, cvv, name) {
        if (!number || number.replace(/\s/g, '').length < 13) return false;
        if (!expiry || !expiry.includes('/')) return false;
        if (!cvv || cvv.length < 3) return false;
        if (!name || name.length < 3) return false;
        return true;
    }

    async createStripeToken(cardData) {
        // Simulate Stripe token creation
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve('tok_' + Math.random().toString(36).substr(2, 9));
            }, 1000);
        });
    }

    async confirmStripePayment(token, amount) {
        // Simulate Stripe payment confirmation
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    transactionId: 'ch_' + Math.random().toString(36).substr(2, 9),
                    amount: amount,
                    currency: this.currency
                });
            }, 2000);
        });
    }

    async processPayPalPayment() {
        // Simulate PayPal payment
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    transactionId: 'PAYPAL_' + Math.random().toString(36).substr(2, 9),
                    amount: this.currentOrder.total,
                    currency: this.currency
                });
            }, 1500);
        });
    }

    async processApplePayPayment() {
        // Simulate Apple Pay payment
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    transactionId: 'APPLE_' + Math.random().toString(36).substr(2, 9),
                    amount: this.currentOrder.total,
                    currency: this.currency
                });
            }, 1000);
        });
    }

    async processGooglePayPayment() {
        // Simulate Google Pay payment
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    transactionId: 'GOOGLE_' + Math.random().toString(36).substr(2, 9),
                    amount: this.currentOrder.total,
                    currency: this.currency
                });
            }, 1000);
        });
    }

    async processSTCPayment() {
        const phoneNumber = document.getElementById('stcPhoneNumber')?.value;
        
        if (!phoneNumber || phoneNumber.length < 10) {
            return { success: false, error: 'يرجى إدخال رقم الجوال الصحيح' };
        }

        // Simulate STC Pay payment
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    transactionId: 'STC_' + Math.random().toString(36).substr(2, 9),
                    amount: this.currentOrder.total,
                    currency: this.currency,
                    phoneNumber: phoneNumber
                });
            }, 3000);
        });
    }

    async processMadaPayment() {
        const cardNumber = document.getElementById('madaCardNumber')?.value;
        const cardExpiry = document.getElementById('madaCardExpiry')?.value;
        const cardCVV = document.getElementById('madaCardCVV')?.value;

        if (!this.validateMadaCard(cardNumber, cardExpiry, cardCVV)) {
            return { success: false, error: 'بيانات بطاقة مادة غير صحيحة' };
        }

        // Simulate Mada payment
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    transactionId: 'MADA_' + Math.random().toString(36).substr(2, 9),
                    amount: this.currentOrder.total,
                    currency: this.currency
                });
            }, 2000);
        });
    }

    validateMadaCard(number, expiry, cvv) {
        // Mada card validation (simplified)
        if (!number || number.replace(/\s/g, '').length !== 16) return false;
        if (!expiry || !expiry.includes('/')) return false;
        if (!cvv || cvv.length !== 3) return false;
        return true;
    }

    async processCashPayment() {
        // Cash payment - always successful
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    transactionId: 'CASH_' + Math.random().toString(36).substr(2, 9),
                    amount: this.currentOrder.total,
                    currency: this.currency,
                    paymentType: 'cash_on_delivery'
                });
            }, 500);
        });
    }

    handlePaymentSuccess(result) {
        this.showToast('تم الدفع بنجاح! جاري تأكيد طلبك...', 'success');
        
        // Update order with payment info
        const updatedOrder = {
            ...this.currentOrder,
            payment: {
                method: this.paymentProvider,
                transactionId: result.transactionId,
                amount: result.amount,
                currency: result.currency,
                status: 'paid',
                timestamp: new Date().toISOString()
            },
            status: 'confirmed'
        };

        // Save order to backend
        this.saveOrderWithPayment(updatedOrder);

        // Close payment modal
        this.closePaymentModal();

        // Redirect to order confirmation
        setTimeout(() => {
            window.location.href = `order-confirmation.html?orderId=${updatedOrder.id}`;
        }, 2000);
    }

    handlePaymentError(error) {
        this.showToast(`فشل الدفع: ${error}`, 'error');
    }

    async saveOrderWithPayment(order) {
        try {
            const response = await fetch('http://localhost:3002/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(order)
            });
            
            const result = await response.json();
            if (result.success) {
                order.id = result.data.id;
            }
        } catch (error) {
            console.error('Error saving order:', error);
        }
    }

    // Payment provider availability checks
    checkApplePayAvailability() {
        return window.ApplePaySession && ApplePaySession.canMakePayments();
    }

    checkGooglePayAvailability() {
        // Simplified check - in real implementation would use Google Pay API
        return true;
    }

    // Utility methods
    resetPaymentForm() {
        this.paymentProvider = null;
        this.currentOrder = null;
        
        // Clear all form inputs
        const inputs = document.querySelectorAll('#paymentModal input');
        inputs.forEach(input => input.value = '');
        
        // Remove active states
        document.querySelectorAll('.payment-method-btn').forEach(btn => {
            btn.classList.remove('border-blue-500', 'bg-blue-50');
        });
        
        this.hidePaymentForm();
    }

    showToast(message, type = 'info') {
        // Create toast notification
        const toast = document.createElement('div');
        toast.className = `fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg text-white ${
            type === 'success' ? 'bg-green-500' :
            type === 'error' ? 'bg-red-500' :
            'bg-blue-500'
        }`;
        toast.innerHTML = `
            <div class="flex items-center">
                <i class="fas ${
                    type === 'success' ? 'fa-check-circle' :
                    type === 'error' ? 'fa-exclamation-circle' :
                    'fa-info-circle'
                } ml-2"></i>
                <span>${message}</span>
            </div>
        `;
        
        document.body.appendChild(toast);
        
        // Remove after 3 seconds
        setTimeout(() => {
            if (document.body.contains(toast)) {
                document.body.removeChild(toast);
            }
        }, 3000);
    }
}

// Initialize payment system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.paymentSystem = new PaymentSystem();
});

// Make paymentSystem globally accessible
window.paymentSystem = paymentSystem;
