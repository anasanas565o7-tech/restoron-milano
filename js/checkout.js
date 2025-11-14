// Checkout Page Management
class CheckoutManager {
    constructor() {
        this.cartItems = [];
        this.init();
    }

    init() {
        this.loadCartItems();
        this.setupEventListeners();
        this.renderOrderSummary();
        this.initLanguage();
    }

    initLanguage() {
        if (window.languageManager) {
            window.languageManager.init();
        }
    }

    loadCartItems() {
        const savedCart = sessionStorage.getItem('checkoutCart');
        if (savedCart) {
            try {
                this.cartItems = JSON.parse(savedCart);
            } catch (error) {
                console.error('Error loading cart items:', error);
                this.cartItems = [];
            }
        }

        // Redirect to menu if cart is empty
        if (this.cartItems.length === 0) {
            window.location.href = 'menu.html';
        }
    }

    setupEventListeners() {
        const checkoutForm = document.getElementById('checkoutForm');
        if (checkoutForm) {
            checkoutForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitOrder();
            });
        }
    }

    renderOrderSummary() {
        const orderItemsContainer = document.getElementById('orderItems');
        const orderTotalElement = document.getElementById('orderTotal');

        if (!orderItemsContainer) return;

        if (this.cartItems.length === 0) {
            orderItemsContainer.innerHTML = '<p class="text-gray-500">السلة فارغة</p>';
            orderTotalElement.textContent = '0 درهم';
            return;
        }

        // Render order items
        orderItemsContainer.innerHTML = this.cartItems.map(item => `
            <div class="flex justify-between items-center py-2 border-b">
                <div class="flex items-center space-x-reverse space-x-3">
                    <img src="${item.image}" alt="${item.name}" class="w-12 h-12 object-cover rounded">
                    <div>
                        <h4 class="font-semibold">${item.name}</h4>
                        <p class="text-sm text-gray-600">${item.quantity} × ${item.price} درهم</p>
                    </div>
                </div>
                <span class="font-semibold">${item.subtotal} درهم</span>
            </div>
        `).join('');

        // Calculate and display total
        const total = this.cartItems.reduce((sum, item) => sum + item.subtotal, 0);
        orderTotalElement.textContent = `${total} درهم`;
    }

    async submitOrder() {
        const submitBtn = document.getElementById('submitOrderBtn');
        const loadingOverlay = document.getElementById('loadingOverlay');

        // Get form data
        const customerName = document.getElementById('customerName').value.trim();
        const customerPhone = document.getElementById('customerPhone').value.trim();
        const customerAddress = document.getElementById('customerAddress').value.trim();
        const orderNotes = document.getElementById('orderNotes').value.trim();

        // Validation
        if (!customerName || !customerPhone) {
            this.showToast('يرجى ملء جميع الحقول المطلوبة', 'error');
            return;
        }

        // Validate phone number
        const phoneRegex = /^(05|5)([0-9]{8})$/;
        if (!phoneRegex.test(customerPhone.replace(/\s/g, ''))) {
            this.showToast('يرجى إدخال رقم هاتف صحيح', 'error');
            return;
        }

        // Calculate total
        const totalAmount = this.cartItems.reduce((sum, item) => sum + item.subtotal, 0);

        // Prepare order data
        const orderData = {
            customerName,
            customerPhone,
            customerAddress,
            notes: orderNotes,
            items: this.cartItems.map(item => ({
                id: item.id,
                name: item.name,
                price: item.price,
                quantity: item.quantity
            })),
            totalAmount
        };

        try {
            // Show loading
            submitBtn.disabled = true;
            loadingOverlay.classList.remove('hidden');

            // Send order to server
            const response = await fetch('http://localhost:3002/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(orderData)
            });

            const result = await response.json();

            if (result.success) {
                // Clear cart
                sessionStorage.removeItem('checkoutCart');
                localStorage.removeItem('restaurantCart');

                // Show success modal
                loadingOverlay.classList.add('hidden');
                this.showSuccessModal();
            } else {
                throw new Error(result.message || 'فشل إرسال الطلب');
            }
        } catch (error) {
            console.error('Error submitting order:', error);
            loadingOverlay.classList.add('hidden');
            submitBtn.disabled = false;
            this.showToast('حدث خطأ أثناء إرسال الطلب. يرجى المحاولة مرة أخرى', 'error');
        }
    }

    showSuccessModal() {
        const successModal = document.getElementById('successModal');
        if (successModal) {
            successModal.classList.remove('hidden');
        }
    }

    showToast(message, type = 'info') {
        // Create toast element
        const toast = document.createElement('div');
        toast.className = `fixed top-4 left-1/2 transform -translate-x-1/2 z-50 px-6 py-3 rounded-lg shadow-lg transition-all duration-300 ${
            type === 'success' ? 'bg-green-500 text-white' : 
            type === 'error' ? 'bg-red-500 text-white' : 
            'bg-blue-500 text-white'
        }`;
        toast.textContent = message;
        toast.style.opacity = '0';
        toast.style.transform = 'translate(-50%, -20px)';

        document.body.appendChild(toast);

        // Animate in
        setTimeout(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translate(-50%, 0)';
        }, 100);

        // Remove after 3 seconds
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translate(-50%, -20px)';
            setTimeout(() => {
                if (document.body.contains(toast)) {
                    document.body.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }
}

// Initialize checkout manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new CheckoutManager();
});
