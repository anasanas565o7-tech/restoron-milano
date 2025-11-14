/**
 * Validation and Error Handling System for Milan Restaurant Admin Panel
 * Provides comprehensive data validation, error handling, and user feedback
 */

class ValidationSystem {
    constructor() {
        this.validators = {
            required: this.validateRequired,
            email: this.validateEmail,
            phone: this.validatePhone,
            number: this.validateNumber,
            positive: this.validatePositive,
            minLength: this.validateMinLength,
            maxLength: this.validateMaxLength,
            pattern: this.validatePattern,
            file: this.validateFile,
            image: this.validateImage,
            price: this.validatePrice,
            quantity: this.validateQuantity,
            password: this.validatePassword,
            url: this.validateUrl,
            date: this.validateDate,
            time: this.validateTime
        };
        
        this.errorMessages = {
            required: 'هذا الحقل مطلوب',
            email: 'البريد الإلكتروني غير صحيح',
            phone: 'رقم الهاتف غير صحيح',
            number: 'يجب أن يكون رقماً',
            positive: 'يجب أن يكون رقماً موجباً',
            minLength: 'يجب أن يحتوي على الأقل {min} أحرف',
            maxLength: 'يجب ألا يتجاوز {max} أحرف',
            pattern: 'الصيغة غير صحيحة',
            file: 'الملف غير صحيح',
            image: 'يجب أن يكون صورة',
            price: 'السعر غير صحيح',
            quantity: 'الكمية غير صحيحة',
            password: 'كلمة المرور ضعيفة جداً',
            url: 'الرابط غير صحيح',
            date: 'التاريخ غير صحيح',
            time: 'الوقت غير صحيح'
        };
        
        this.init();
    }
    
    init() {
        this.setupGlobalErrorHandling();
        this.setupFormValidation();
        this.setupNotificationSystem();
    }
    
    // Global error handling
    setupGlobalErrorHandling() {
        window.addEventListener('error', (event) => {
            console.error('Global error:', event.error);
            this.showNotification('حدث خطأ غير متوقع', 'error');
            event.preventDefault();
        });
        
        window.addEventListener('unhandledrejection', (event) => {
            console.error('Unhandled promise rejection:', event.reason);
            this.showNotification('حدث خطأ في الاتصال', 'error');
            event.preventDefault();
        });
    }
    
    // Form validation setup
    setupFormValidation() {
        document.addEventListener('submit', (event) => {
            const form = event.target;
            if (form.tagName === 'FORM') {
                if (!this.validateForm(form)) {
                    event.preventDefault();
                }
            }
        });
        
        // Real-time validation
        document.addEventListener('input', (event) => {
            const field = event.target;
            if (field.hasAttribute('data-validate')) {
                this.validateField(field);
            }
        });
        
        document.addEventListener('blur', (event) => {
            const field = event.target;
            if (field.hasAttribute('data-validate')) {
                this.validateField(field);
            }
        }, true);
    }
    
    // Validate entire form
    validateForm(form) {
        const fields = form.querySelectorAll('[data-validate]');
        let isValid = true;
        
        fields.forEach(field => {
            if (!this.validateField(field)) {
                isValid = false;
            }
        });
        
        return isValid;
    }
    
    // Validate single field
    validateField(field) {
        const rules = field.getAttribute('data-validate').split('|');
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';
        
        for (const rule of rules) {
            const [ruleName, ruleValue] = rule.split(':');
            const validator = this.validators[ruleName];
            
            if (validator) {
                const result = validator.call(this, value, ruleValue);
                if (!result.valid) {
                    isValid = false;
                    errorMessage = result.message || this.errorMessages[ruleName];
                    break;
                }
            }
        }
        
        this.showFieldError(field, isValid, errorMessage);
        return isValid;
    }
    
    // Validation methods
    validateRequired(value) {
        return {
            valid: value.length > 0,
            message: this.errorMessages.required
        };
    }
    
    validateEmail(value) {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return {
            valid: emailPattern.test(value),
            message: this.errorMessages.email
        };
    }
    
    validatePhone(value) {
        const phonePattern = /^(\+212|0)[6-7][0-9]{8}$/;
        return {
            valid: phonePattern.test(value.replace(/\s/g, '')),
            message: this.errorMessages.phone
        };
    }
    
    validateNumber(value) {
        const num = parseFloat(value);
        return {
            valid: !isNaN(num),
            message: this.errorMessages.number
        };
    }
    
    validatePositive(value) {
        const num = parseFloat(value);
        return {
            valid: !isNaN(num) && num > 0,
            message: this.errorMessages.positive
        };
    }
    
    validateMinLength(value, min) {
        return {
            valid: value.length >= parseInt(min),
            message: this.errorMessages.minLength.replace('{min}', min)
        };
    }
    
    validateMaxLength(value, max) {
        return {
            valid: value.length <= parseInt(max),
            message: this.errorMessages.maxLength.replace('{max}', max)
        };
    }
    
    validatePattern(value, pattern) {
        const regex = new RegExp(pattern);
        return {
            valid: regex.test(value),
            message: this.errorMessages.pattern
        };
    }
    
    validateFile(value, allowedTypes) {
        const input = document.querySelector(`[value="${value}"]`);
        if (!input || !input.files || !input.files[0]) {
            return { valid: true };
        }
        
        const file = input.files[0];
        const types = allowedTypes.split(',');
        const isValidType = types.some(type => file.type.includes(type));
        
        return {
            valid: isValidType,
            message: this.errorMessages.file
        };
    }
    
    validateImage(value) {
        const input = document.querySelector(`[value="${value}"]`);
        if (!input || !input.files || !input.files[0]) {
            return { valid: true };
        }
        
        const file = input.files[0];
        const isValidType = file.type.startsWith('image/');
        const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB
        
        return {
            valid: isValidType && isValidSize,
            message: isValidType ? 'حجم الصورة كبير جداً (الحد الأقصى 5MB)' : this.errorMessages.image
        };
    }
    
    validatePrice(value) {
        const price = parseFloat(value);
        return {
            valid: !isNaN(price) && price >= 0 && price <= 99999,
            message: this.errorMessages.price
        };
    }
    
    validateQuantity(value) {
        const qty = parseInt(value);
        return {
            valid: !isNaN(qty) && qty >= 0 && qty <= 999999,
            message: this.errorMessages.quantity
        };
    }
    
    validatePassword(value) {
        // At least 8 characters, one uppercase, one lowercase, one number
        const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
        return {
            valid: passwordPattern.test(value),
            message: this.errorMessages.password
        };
    }
    
    validateUrl(value) {
        try {
            new URL(value);
            return { valid: true };
        } catch {
            return {
                valid: false,
                message: this.errorMessages.url
            };
        }
    }
    
    validateDate(value) {
        const date = new Date(value);
        return {
            valid: !isNaN(date.getTime()),
            message: this.errorMessages.date
        };
    }
    
    validateTime(value) {
        const timePattern = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
        return {
            valid: timePattern.test(value),
            message: this.errorMessages.time
        };
    }
    
    // Show field error
    showFieldError(field, isValid, errorMessage) {
        const errorElement = field.parentNode.querySelector('.field-error');
        const inputGroup = field.closest('.form-group') || field.parentNode;
        
        if (!isValid) {
            field.classList.add('border-red-500');
            field.classList.remove('border-green-500');
            
            if (!errorElement) {
                const errorDiv = document.createElement('div');
                errorDiv.className = 'field-error text-red-500 text-sm mt-1';
                errorDiv.textContent = errorMessage;
                inputGroup.appendChild(errorDiv);
            } else {
                errorElement.textContent = errorMessage;
                errorElement.style.display = 'block';
            }
        } else {
            field.classList.remove('border-red-500');
            field.classList.add('border-green-500');
            
            if (errorElement) {
                errorElement.style.display = 'none';
            }
        }
    }
    
    // Notification system
    setupNotificationSystem() {
        this.notificationContainer = document.createElement('div');
        this.notificationContainer.id = 'notification-container';
        this.notificationContainer.className = 'fixed top-4 left-1/2 transform -translate-x-1/2 z-50 space-y-2';
        document.body.appendChild(this.notificationContainer);
    }
    
    showNotification(message, type = 'info', duration = 5000) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type} px-6 py-4 rounded-lg shadow-lg flex items-center space-x-reverse space-x-2 min-w-[300px] max-w-md`;
        
        const icon = this.getNotificationIcon(type);
        notification.innerHTML = `
            <i class="fas ${icon}"></i>
            <span class="flex-1">${message}</span>
            <button onclick="this.parentElement.remove()" class="text-white hover:text-gray-200">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        this.notificationContainer.appendChild(notification);
        
        // Auto remove
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, duration);
        
        // Animation
        notification.style.animation = 'slideIn 0.3s ease-out';
    }
    
    getNotificationIcon(type) {
        const icons = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };
        return icons[type] || icons.info;
    }
    
    // API error handling
    handleApiError(error) {
        if (error.response) {
            // Server responded with error status
            const status = error.response.status;
            const message = error.response.data?.message || this.getDefaultErrorMessage(status);
            this.showNotification(message, 'error');
        } else if (error.request) {
            // Network error
            this.showNotification('فشل الاتصال بالخادم', 'error');
        } else {
            // Other error
            this.showNotification('حدث خطأ غير متوقع', 'error');
        }
    }
    
    getDefaultErrorMessage(status) {
        const messages = {
            400: 'البيانات المرسلة غير صحيحة',
            401: 'غير مصرح لك بالوصول',
            403: 'ممنوع الوصول',
            404: 'الصفحة غير موجودة',
            422: 'البيانات غير صالحة',
            500: 'خطأ في الخادم',
            502: 'الخادم غير متاح',
            503: 'الخدمة غير متاحة'
        };
        return messages[status] || 'حدث خطأ غير متوقع';
    }
    
    // Form validation helpers
    validateMenuItemForm(formData) {
        const errors = [];
        
        if (!formData.name || formData.name.trim().length < 2) {
            errors.push('اسم الصنف يجب أن يحتوي على الأقل حرفين');
        }
        
        if (!formData.category) {
            errors.push('يجب اختيار فئة الصنف');
        }
        
        if (!formData.price || parseFloat(formData.price) <= 0) {
            errors.push('السعر يجب أن يكون أكبر من صفر');
        }
        
        if (formData.price && parseFloat(formData.price) > 99999) {
            errors.push('السعر يجب ألا يتجاوز 99999 درهم');
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
    
    validateEmployeeForm(formData) {
        const errors = [];
        
        if (!formData.name || formData.name.trim().length < 3) {
            errors.push('الاسم يجب أن يحتوي على الأقل 3 أحرف');
        }
        
        if (!formData.email || !this.validateEmail(formData.email).valid) {
            errors.push('البريد الإلكتروني غير صحيح');
        }
        
        if (!formData.phone || !this.validatePhone(formData.phone).valid) {
            errors.push('رقم الهاتف غير صحيح');
        }
        
        if (!formData.position) {
            errors.push('يجب تحديد المنصب');
        }
        
        if (!formData.department) {
            errors.push('يجب تحديد القسم');
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
    
    validateInventoryForm(formData) {
        const errors = [];
        
        if (!formData.name || formData.name.trim().length < 2) {
            errors.push('اسم المادة يجب أن يحتوي على الأقل حرفين');
        }
        
        if (!formData.category) {
            errors.push('يجب اختيار فئة المادة');
        }
        
        if (!formData.quantity || parseFloat(formData.quantity) < 0) {
            errors.push('الكمية يجب أن تكون أكبر من أو تساوي صفر');
        }
        
        if (!formData.minQuantity || parseFloat(formData.minQuantity) < 0) {
            errors.push('الحد الأدنى يجب أن يكون أكبر من أو يساوي صفر');
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
    
    // Loading states
    showLoading(element, text = 'جاري التحميل...') {
        const originalText = element.textContent;
        element.disabled = true;
        element.dataset.originalText = originalText;
        element.innerHTML = `<i class="fas fa-spinner fa-spin ml-2"></i>${text}`;
    }
    
    hideLoading(element) {
        element.disabled = false;
        element.textContent = element.dataset.originalText || element.textContent;
    }
    
    // Confirmation dialogs
    confirm(message, callback) {
        if (confirm(message)) {
            callback();
        }
    }
    
    // Async error wrapper
    async safeExecute(asyncFunction, errorMessage = 'حدث خطأ') {
        try {
            return await asyncFunction();
        } catch (error) {
            console.error(error);
            this.handleApiError(error);
            throw error;
        }
    }
}

// Initialize validation system
window.validationSystem = new ValidationSystem();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ValidationSystem;
}
