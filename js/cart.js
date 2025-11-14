// Shopping Cart Management
class ShoppingCart {
    constructor() {
        this.items = [];
        this.loadFromStorage();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateCartUI();
        this.setupCheckoutButton();
    }

    setupEventListeners() {
        // Add to cart buttons
        document.addEventListener('click', (e) => {
            if (e.target.closest('.add-to-cart-btn')) {
                const button = e.target.closest('.add-to-cart-btn');
                const itemId = parseInt(button.dataset.itemId);
                const itemName = button.dataset.itemName;
                const itemPrice = parseFloat(button.dataset.itemPrice);
                const itemImage = button.dataset.itemImage;
                this.addItem(itemId, itemName, itemPrice, itemImage);
            }
        });

        // Cart modal controls
        const cartBtn = document.getElementById('cartBtn');
        const closeCartBtn = document.getElementById('closeCartBtn');
        const closeCartBtn2 = document.getElementById('closeCartBtn2');
        const cartModal = document.getElementById('cartModal');

        if (cartBtn) {
            cartBtn.addEventListener('click', () => this.openCart());
        }

        if (closeCartBtn) {
            closeCartBtn.addEventListener('click', () => this.closeCart());
        }

        if (closeCartBtn2) {
            closeCartBtn2.addEventListener('click', () => this.closeCart());
        }

        if (cartModal) {
            cartModal.addEventListener('click', (e) => {
                if (e.target === cartModal) {
                    this.closeCart();
                }
            });
        }

        // Checkout button
        const checkoutBtn = document.getElementById('checkoutBtn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => this.proceedToCheckout());
        }
    }

    addItem(id, name, price, image) {
        const existingItem = this.items.find(item => item.id === id);

        if (existingItem) {
            existingItem.quantity += 1;
            existingItem.subtotal = existingItem.price * existingItem.quantity;
        } else {
            this.items.push({
                id: id,
                name: name,
                price: price,
                image: image || 'https://via.placeholder.com/100x100',
                quantity: 1,
                subtotal: price
            });
        }

        this.saveToStorage();
        this.updateCartUI();
        this.showToast('تم إضافة المنتج إلى السلة', 'success');
    }

    removeItem(id) {
        this.items = this.items.filter(item => item.id !== id);
        this.saveToStorage();
        this.updateCartUI();
    }

    updateQuantity(id, quantity) {
        const item = this.items.find(item => item.id === id);
        if (item) {
            quantity = parseInt(quantity);
            if (quantity <= 0) {
                this.removeItem(id);
            } else {
                item.quantity = quantity;
                item.subtotal = item.price * quantity;
                this.saveToStorage();
                this.updateCartUI();
            }
        }
    }

    getTotalItems() {
        return this.items.reduce((total, item) => total + item.quantity, 0);
    }

    getTotalAmount() {
        return this.items.reduce((total, item) => total + item.subtotal, 0);
    }

    clearCart() {
        this.items = [];
        this.saveToStorage();
        this.updateCartUI();
    }

    saveToStorage() {
        localStorage.setItem('restaurantCart', JSON.stringify(this.items));
    }

    loadFromStorage() {
        const saved = localStorage.getItem('restaurantCart');
        if (saved) {
            try {
                this.items = JSON.parse(saved);
            } catch (error) {
                this.items = [];
            }
        }
    }

    updateCartUI() {
        // Update cart counter
        const cartCounter = document.getElementById('cartCounter');
        if (cartCounter) {
            const totalItems = this.getTotalItems();
            cartCounter.textContent = totalItems;
            cartCounter.style.display = totalItems > 0 ? 'flex' : 'none';
        }

        // Update cart items list
        const cartItems = document.getElementById('cartItems');
        if (cartItems) {
            if (this.items.length === 0) {
                cartItems.innerHTML = `
                    <div class="text-center py-8">
                        <i class="fas fa-shopping-cart text-6xl text-gray-300 mb-4"></i>
                        <p class="text-gray-500">السلة فارغة</p>
                    </div>
                `;
            } else {
                cartItems.innerHTML = this.items.map(item => `
                    <div class="flex items-center space-x-reverse space-x-4 p-4 border-b">
                        <img src="${item.image}" alt="${item.name}" class="w-16 h-16 object-cover rounded-lg">
                        <div class="flex-1">
                            <h4 class="font-semibold">${item.name}</h4>
                            <p class="text-red-600 font-bold">${item.price} درهم</p>
                        </div>
                        <div class="flex items-center space-x-reverse space-x-2">
                            <button onclick="cart.updateQuantity(${item.id}, ${item.quantity - 1})" 
                                    class="w-8 h-8 bg-gray-200 rounded-full hover:bg-gray-300 transition">
                                <i class="fas fa-minus text-xs"></i>
                            </button>
                            <span class="w-8 text-center">${item.quantity}</span>
                            <button onclick="cart.updateQuantity(${item.id}, ${item.quantity + 1})" 
                                    class="w-8 h-8 bg-gray-200 rounded-full hover:bg-gray-300 transition">
                                <i class="fas fa-plus text-xs"></i>
                            </button>
                        </div>
                        <div class="text-left">
                            <p class="font-bold">${item.subtotal} درهم</p>
                            <button onclick="cart.removeItem(${item.id})" 
                                    class="text-red-500 hover:text-red-700 text-sm">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                `).join('');
            }
        }

        // Update total amount
        const cartTotal = document.getElementById('cartTotal');
        if (cartTotal) {
            cartTotal.textContent = `${this.getTotalAmount()} درهم`;
        }

        // Update checkout button state
        const checkoutBtn = document.getElementById('checkoutBtn');
        if (checkoutBtn) {
            checkoutBtn.disabled = this.items.length === 0;
            checkoutBtn.classList.toggle('opacity-50', this.items.length === 0);
            checkoutBtn.classList.toggle('cursor-not-allowed', this.items.length === 0);
        }
    }

    openCart() {
        const cartModal = document.getElementById('cartModal');
        if (cartModal) {
            cartModal.classList.remove('hidden');
            setTimeout(() => {
                cartModal.querySelector('.bg-white').classList.add('show');
            }, 10);
        }
    }

    closeCart() {
        const cartModal = document.getElementById('cartModal');
        if (cartModal) {
            cartModal.querySelector('.bg-white').classList.remove('show');
            setTimeout(() => {
                cartModal.classList.add('hidden');
            }, 300);
        }
    }

    proceedToCheckout() {
        if (this.items.length === 0) {
            this.showToast('السلة فارغة', 'error');
            return;
        }

        // Save cart to session storage for checkout page
        sessionStorage.setItem('checkoutCart', JSON.stringify(this.items));
        
        // Redirect to checkout page
        window.location.href = 'checkout.html';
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
                document.body.removeChild(toast);
            }, 300);
        }, 3000);
    }

    setupCheckoutButton() {
        // Add floating cart button to menu page
        const menuPage = document.getElementById('menuItems');
        if (menuPage && !document.getElementById('cartBtn')) {
            const cartButton = document.createElement('button');
            cartButton.id = 'cartBtn';
            cartButton.className = 'fixed bottom-6 left-6 bg-red-600 text-white p-4 rounded-full shadow-lg hover:bg-red-700 transition-all duration-300 z-40';
            cartButton.innerHTML = `
                <i class="fas fa-shopping-cart text-xl"></i>
                <span id="cartCounter" class="absolute -top-2 -right-2 bg-yellow-500 text-black text-xs w-6 h-6 rounded-full flex items-center justify-center" style="display: none;">0</span>
            `;
            document.body.appendChild(cartButton);
        }
    }
}

// Initialize cart when DOM is loaded
let cart;
document.addEventListener('DOMContentLoaded', () => {
    cart = new ShoppingCart();
});

// Make cart globally accessible
window.cart = cart;
