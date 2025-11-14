// Advanced Multi-Language Support System
class MultiLanguageSystem {
    constructor(options = {}) {
        this.defaultLanguage = options.defaultLanguage || 'ar';
        this.currentLanguage = this.getCurrentLanguage();
        this.supportedLanguages = {
            'ar': { name: 'العربية', flag: '🇸🇦', dir: 'rtl', dateFormat: 'ar-SA' },
            'en': { name: 'English', flag: '🇬🇧', dir: 'ltr', dateFormat: 'en-US' },
            'fr': { name: 'Français', flag: '🇫🇷', dir: 'ltr', dateFormat: 'fr-FR' }
        };
        this.translations = {};
        this.init();
    }

    init() {
        this.loadTranslations();
        this.setupLanguageSelector();
        this.applyLanguage(this.currentLanguage);
        this.setupEventListeners();
        this.detectUserLanguage();
    }

    loadTranslations() {
        // Load all translation files
        this.translations = {
            ar: {
                // Navigation
                nav: {
                    home: 'الرئيسية',
                    menu: 'القائمة',
                    about: 'من نحن',
                    gallery: 'المعرض',
                    offers: 'العروض',
                    opinions: 'الآراء',
                    reservation: 'الحجز',
                    contact: 'اتصل بنا',
                    admin: 'لوحة التحكم'
                },
                // Common
                common: {
                    welcome: 'مرحباً',
                    login: 'تسجيل الدخول',
                    register: 'إنشاء حساب',
                    logout: 'تسجيل الخروج',
                    profile: 'الملف الشخصي',
                    settings: 'الإعدادات',
                    search: 'بحث',
                    cart: 'السلة',
                    checkout: 'إتمام الطلب',
                    order: 'طلب',
                    orders: 'الطلبات',
                    price: 'السعر',
                    quantity: 'الكمية',
                    total: 'الإجمالي',
                    save: 'حفظ',
                    cancel: 'إلغاء',
                    delete: 'حذف',
                    edit: 'تعديل',
                    add: 'إضافة',
                    remove: 'إزالة',
                    confirm: 'تأكيد',
                    back: 'رجوع',
                    next: 'التالي',
                    previous: 'السابق',
                    close: 'إغلاق',
                    open: 'فتح',
                    send: 'إرسال',
                    receive: 'استلام',
                    loading: 'جاري التحميل...',
                    error: 'خطأ',
                    success: 'نجح',
                    warning: 'تحذير',
                    info: 'معلومات'
                },
                // Home Page
                home: {
                    title: 'مطعم روما الإيطالي',
                    subtitle: 'تذوق الطعم الأصيل لإيطاليا في قلب الرياض',
                    heroTitle: 'أطعمة إيطالية أصيلة',
                    heroSubtitle: 'استمتع بأشهى المأكولات الإيطالية المطهوة بحب وخبرة',
                    orderNow: 'اطلب الآن',
                    viewMenu: 'شاهد القائمة',
                    bookTable: 'احجز طاولة',
                    features: {
                        fresh: 'مكونات طازجة',
                        authentic: 'وصفات أصلية',
                        delivery: 'توصيل سريع'
                    }
                },
                // Menu
                menu: {
                    title: 'قائمتنا',
                    categories: {
                        appetizers: 'المقبلات',
                        mains: 'الأطباق الرئيسية',
                        desserts: 'الحلويات',
                        beverages: 'المشروبات',
                        salads: 'السلطات',
                        pasta: 'الباستا',
                        pizza: 'البيتزا',
                        seafood: 'المأكولات البحرية'
                    },
                    filters: {
                        vegetarian: 'نباتي',
                        spicy: 'حار',
                        glutenFree: 'خالي من الجلوتين'
                    }
                },
                // Reservation
                reservation: {
                    title: 'حجز الطاولات',
                    subtitle: 'احجز طاولتك واستمتع بتجربة عشاء لا تُنسى',
                    selectDate: 'اختر التاريخ',
                    selectTime: 'اختر الوقت',
                    selectTable: 'اختر الطاولة',
                    customerInfo: 'بيانات الحجز',
                    fullName: 'الاسم الكامل',
                    phoneNumber: 'رقم الجوال',
                    email: 'البريد الإلكتروني',
                    partySize: 'عدد الأشخاص',
                    occasion: 'مناسبة خاصة',
                    specialRequests: 'طلبات خاصة',
                    confirmReservation: 'تأكيد الحجز',
                    reservationSuccess: 'تم الحجز بنجاح!',
                    reservationConfirmed: 'تم تأكيد حجز طاولتك بنجاح'
                },
                // Contact
                contact: {
                    title: 'اتصل بنا',
                    subtitle: 'نتطلع لسماع منك',
                    sendUsMessage: 'أرسل لنا رسالة',
                    yourName: 'اسمك',
                    yourEmail: 'بريدك الإلكتروني',
                    subject: 'الموضوع',
                    message: 'الرسالة',
                    sendMessage: 'إرسال الرسالة',
                    contactInfo: 'معلومات الاتصال',
                    address: 'العنوان',
                    phone: 'الهاتف',
                    email: 'البريد الإلكتروني',
                    hours: 'ساعات العمل'
                },
                // Cart & Checkout
                cart: {
                    title: 'سلة التسوق',
                    empty: 'السلة فارغة',
                    addItem: 'إضافة عنصر',
                    removeItem: 'إزالة عنصر',
                    updateQuantity: 'تحديث الكمية',
                    subtotal: 'المجموع الفرعي',
                    delivery: 'رسوم التوصيل',
                    tax: 'الضريبة',
                    discount: 'الخصم',
                    finalTotal: 'الإجمالي النهائي',
                    proceedToCheckout: 'المتابعة للدفع',
                    payment: 'الدفع',
                    shippingAddress: 'عنوان الشحن',
                    billingAddress: 'عنوان الفوترة',
                    paymentMethod: 'طريقة الدفع'
                },
                // Payment
                payment: {
                    title: 'الدفع الآمن',
                    selectPaymentMethod: 'اختر طريقة الدفع',
                    creditCard: 'بطاقة ائتمان',
                    debitCard: 'بطاقة خصم مباشر',
                    paypal: 'باي بال',
                    applePay: 'آبل باي',
                    googlePay: 'جوجل باي',
                    cashOnDelivery: 'دفع عند الاستلام',
                    cardNumber: 'رقم البطاقة',
                    expiryDate: 'تاريخ الانتهاء',
                    cvv: 'رمز الأمان',
                    cardholderName: 'اسم حامل البطاقة',
                    processingPayment: 'جاري معالجة الدفع...',
                    paymentSuccess: 'تم الدفع بنجاح',
                    paymentFailed: 'فشل الدفع'
                },
                // Orders
                orders: {
                    title: 'طلباتي',
                    orderHistory: 'سجل الطلبات',
                    orderNumber: 'رقم الطلب',
                    orderDate: 'تاريخ الطلب',
                    orderStatus: 'حالة الطلب',
                    orderTotal: 'إجمالي الطلب',
                    trackOrder: 'تتبع الطلب',
                    cancelOrder: 'إلغاء الطلب',
                    reorder: 'إعادة الطلب',
                    orderDetails: 'تفاصيل الطلب',
                    status: {
                        pending: 'في الانتظار',
                        confirmed: 'مؤكد',
                        preparing: 'قيد التحضير',
                        ready: 'جاهز',
                        onTheWay: 'في الطريق',
                        delivered: 'تم التوصيل',
                        cancelled: 'ملغي'
                    }
                },
                // Reviews
                reviews: {
                    title: 'آراء العملاء',
                    writeReview: 'اكتب مراجعة',
                    yourRating: 'تقييمك',
                    yourComment: 'تعليقك',
                    submitReview: 'إرسال المراجعة',
                    averageRating: 'متوسط التقييم',
                    basedOn: 'بناءً على',
                    reviews: 'مراجعة',
                    noReviews: 'لا توجد مراجعات بعد',
                    sortBy: 'ترتيب حسب',
                    mostRecent: 'الأحدث',
                        mostHelpful: 'الأكثر فائدة',
                    highestRating: 'الأعلى تقييماً',
                    lowestRating: 'الأقل تقييماً'
                },
                // Admin
                admin: {
                    title: 'لوحة التحكم',
                    dashboard: 'لوحة القيادة',
                    orders: 'الطلبات',
                    customers: 'العملاء',
                    menu: 'القائمة',
                    reservations: 'الحجوزات',
                    reports: 'التقارير',
                    settings: 'الإعدادات',
                    totalRevenue: 'إجمالي الإيرادات',
                    totalOrders: 'إجمالي الطلبات',
                    totalCustomers: 'إجمالي العملاء',
                    todayOrders: 'طلبات اليوم',
                    pendingOrders: 'الطلبات المعلقة',
                    completedOrders: 'الطلبات المكتملة',
                    cancelledOrders: 'الطلبات الملغاة'
                },
                // Errors
                errors: {
                    pageNotFound: 'الصفحة غير موجودة',
                    serverError: 'خطأ في الخادم',
                    networkError: 'خطأ في الشبكة',
                    unauthorized: 'غير مصرح',
                    forbidden: 'ممنوع',
                    validationError: 'خطأ في التحقق',
                    somethingWentWrong: 'حدث خطأ ما'
                },
                // Forms
                forms: {
                    required: 'هذا الحقل مطلوب',
                    invalidEmail: 'البريد الإلكتروني غير صحيح',
                    invalidPhone: 'رقم الهاتف غير صحيح',
                    minLength: 'يجب أن يكون على الأقل {0} أحرف',
                    maxLength: 'يجب أن يكون بحد أقصى {0} أحرف',
                    passwordMismatch: 'كلمات المرور غير متطابقة',
                    acceptTerms: 'يجب قبول الشروط والأحكام'
                }
            },
            en: {
                // Navigation
                nav: {
                    home: 'Home',
                    menu: 'Menu',
                    about: 'About',
                    gallery: 'Gallery',
                    offers: 'Offers',
                    opinions: 'Reviews',
                    reservation: 'Reservation',
                    contact: 'Contact',
                    admin: 'Admin Panel'
                },
                // Common
                common: {
                    welcome: 'Welcome',
                    login: 'Login',
                    register: 'Register',
                    logout: 'Logout',
                    profile: 'Profile',
                    settings: 'Settings',
                    search: 'Search',
                    cart: 'Cart',
                    checkout: 'Checkout',
                    order: 'Order',
                    orders: 'Orders',
                    price: 'Price',
                    quantity: 'Quantity',
                    total: 'Total',
                    save: 'Save',
                    cancel: 'Cancel',
                    delete: 'Delete',
                    edit: 'Edit',
                    add: 'Add',
                    remove: 'Remove',
                    confirm: 'Confirm',
                    back: 'Back',
                    next: 'Next',
                    previous: 'Previous',
                    close: 'Close',
                    open: 'Open',
                    send: 'Send',
                    receive: 'Receive',
                    loading: 'Loading...',
                    error: 'Error',
                    success: 'Success',
                    warning: 'Warning',
                    info: 'Info'
                },
                // Home Page
                home: {
                    title: 'Roma Italian Restaurant',
                    subtitle: 'Taste the authentic flavor of Italy in the heart of Riyadh',
                    heroTitle: 'Authentic Italian Food',
                    heroSubtitle: 'Enjoy the most delicious Italian dishes cooked with love and expertise',
                    orderNow: 'Order Now',
                    viewMenu: 'View Menu',
                    bookTable: 'Book Table',
                    features: {
                        fresh: 'Fresh Ingredients',
                        authentic: 'Authentic Recipes',
                        delivery: 'Fast Delivery'
                    }
                },
                // Menu
                menu: {
                    title: 'Our Menu',
                    categories: {
                        appetizers: 'Appetizers',
                        mains: 'Main Courses',
                        desserts: 'Desserts',
                        beverages: 'Beverages',
                        salads: 'Salads',
                        pasta: 'Pasta',
                        pizza: 'Pizza',
                        seafood: 'Seafood'
                    },
                    filters: {
                        vegetarian: 'Vegetarian',
                        spicy: 'Spicy',
                        glutenFree: 'Gluten Free'
                    }
                },
                // Reservation
                reservation: {
                    title: 'Table Reservation',
                    subtitle: 'Book your table and enjoy an unforgettable dining experience',
                    selectDate: 'Select Date',
                    selectTime: 'Select Time',
                    selectTable: 'Select Table',
                    customerInfo: 'Customer Information',
                    fullName: 'Full Name',
                    phoneNumber: 'Phone Number',
                    email: 'Email Address',
                    partySize: 'Party Size',
                    occasion: 'Special Occasion',
                    specialRequests: 'Special Requests',
                    confirmReservation: 'Confirm Reservation',
                    reservationSuccess: 'Reservation Successful!',
                    reservationConfirmed: 'Your table has been successfully reserved'
                },
                // Contact
                contact: {
                    title: 'Contact Us',
                    subtitle: 'We look forward to hearing from you',
                    sendUsMessage: 'Send us a message',
                    yourName: 'Your Name',
                    yourEmail: 'Your Email',
                    subject: 'Subject',
                    message: 'Message',
                    sendMessage: 'Send Message',
                    contactInfo: 'Contact Information',
                    address: 'Address',
                    phone: 'Phone',
                    email: 'Email',
                    hours: 'Opening Hours'
                },
                // Cart & Checkout
                cart: {
                    title: 'Shopping Cart',
                    empty: 'Cart is empty',
                    addItem: 'Add Item',
                    removeItem: 'Remove Item',
                    updateQuantity: 'Update Quantity',
                    subtotal: 'Subtotal',
                    delivery: 'Delivery Fee',
                    tax: 'Tax',
                    discount: 'Discount',
                    finalTotal: 'Final Total',
                    proceedToCheckout: 'Proceed to Checkout',
                    payment: 'Payment',
                    shippingAddress: 'Shipping Address',
                    billingAddress: 'Billing Address',
                    paymentMethod: 'Payment Method'
                },
                // Payment
                payment: {
                    title: 'Secure Payment',
                    selectPaymentMethod: 'Select Payment Method',
                    creditCard: 'Credit Card',
                    debitCard: 'Debit Card',
                    paypal: 'PayPal',
                    applePay: 'Apple Pay',
                    googlePay: 'Google Pay',
                    cashOnDelivery: 'Cash on Delivery',
                    cardNumber: 'Card Number',
                    expiryDate: 'Expiry Date',
                    cvv: 'Security Code',
                    cardholderName: 'Cardholder Name',
                    processingPayment: 'Processing payment...',
                    paymentSuccess: 'Payment Successful',
                    paymentFailed: 'Payment Failed'
                },
                // Orders
                orders: {
                    title: 'My Orders',
                    orderHistory: 'Order History',
                    orderNumber: 'Order Number',
                    orderDate: 'Order Date',
                    orderStatus: 'Order Status',
                    orderTotal: 'Order Total',
                    trackOrder: 'Track Order',
                    cancelOrder: 'Cancel Order',
                    reorder: 'Reorder',
                    orderDetails: 'Order Details',
                    status: {
                        pending: 'Pending',
                        confirmed: 'Confirmed',
                        preparing: 'Preparing',
                        ready: 'Ready',
                        onTheWay: 'On the Way',
                        delivered: 'Delivered',
                        cancelled: 'Cancelled'
                    }
                },
                // Reviews
                reviews: {
                    title: 'Customer Reviews',
                    writeReview: 'Write a Review',
                    yourRating: 'Your Rating',
                    yourComment: 'Your Comment',
                    submitReview: 'Submit Review',
                    averageRating: 'Average Rating',
                    basedOn: 'Based on',
                    reviews: 'reviews',
                    noReviews: 'No reviews yet',
                    sortBy: 'Sort by',
                    mostRecent: 'Most Recent',
                    mostHelpful: 'Most Helpful',
                    highestRating: 'Highest Rating',
                    lowestRating: 'Lowest Rating'
                },
                // Admin
                admin: {
                    title: 'Admin Dashboard',
                    dashboard: 'Dashboard',
                    orders: 'Orders',
                    customers: 'Customers',
                    menu: 'Menu',
                    reservations: 'Reservations',
                    reports: 'Reports',
                    settings: 'Settings',
                    totalRevenue: 'Total Revenue',
                    totalOrders: 'Total Orders',
                    totalCustomers: 'Total Customers',
                    todayOrders: "Today's Orders",
                    pendingOrders: 'Pending Orders',
                    completedOrders: 'Completed Orders',
                    cancelledOrders: 'Cancelled Orders'
                },
                // Errors
                errors: {
                    pageNotFound: 'Page Not Found',
                    serverError: 'Server Error',
                    networkError: 'Network Error',
                    unauthorized: 'Unauthorized',
                    forbidden: 'Forbidden',
                    validationError: 'Validation Error',
                    somethingWentWrong: 'Something went wrong'
                },
                // Forms
                forms: {
                    required: 'This field is required',
                    invalidEmail: 'Invalid email address',
                    invalidPhone: 'Invalid phone number',
                    minLength: 'Must be at least {0} characters',
                    maxLength: 'Must be at most {0} characters',
                    passwordMismatch: 'Passwords do not match',
                    acceptTerms: 'You must accept the terms and conditions'
                }
            },
            fr: {
                // Navigation
                nav: {
                    home: 'Accueil',
                    menu: 'Menu',
                    about: 'À propos',
                    gallery: 'Galerie',
                    offers: 'Offres',
                    opinions: 'Avis',
                    reservation: 'Réservation',
                    contact: 'Contact',
                    admin: 'Panneau d\'administration'
                },
                // Common
                common: {
                    welcome: 'Bienvenue',
                    login: 'Connexion',
                    register: 'S\'inscrire',
                    logout: 'Déconnexion',
                    profile: 'Profil',
                    settings: 'Paramètres',
                    search: 'Rechercher',
                    cart: 'Panier',
                    checkout: 'Commande',
                    order: 'Commande',
                    orders: 'Commandes',
                    price: 'Prix',
                    quantity: 'Quantité',
                    total: 'Total',
                    save: 'Enregistrer',
                    cancel: 'Annuler',
                    delete: 'Supprimer',
                    edit: 'Modifier',
                    add: 'Ajouter',
                    remove: 'Retirer',
                    confirm: 'Confirmer',
                    back: 'Retour',
                    next: 'Suivant',
                    previous: 'Précédent',
                    close: 'Fermer',
                    open: 'Ouvrir',
                    send: 'Envoyer',
                    receive: 'Recevoir',
                    loading: 'Chargement...',
                    error: 'Erreur',
                    success: 'Succès',
                    warning: 'Avertissement',
                    info: 'Information'
                },
                // Home Page
                home: {
                    title: 'Restaurant Italien Roma',
                    subtitle: 'Goûtez la saveur authentique de l\'Italie au cœur de Riyad',
                    heroTitle: 'Nourriture Italienne Authentique',
                    heroSubtitle: 'Profitez des plats italiens les plus délicieux cuisinés avec amour et expertise',
                    orderNow: 'Commander Maintenant',
                    viewMenu: 'Voir le Menu',
                    bookTable: 'Réserver une Table',
                    features: {
                        fresh: 'Ingrédients Frais',
                        authentic: 'Recettes Authentiques',
                        delivery: 'Livraison Rapide'
                    }
                },
                // Menu
                menu: {
                    title: 'Notre Menu',
                    categories: {
                        appetizers: 'Entrées',
                        mains: 'Plats Principaux',
                        desserts: 'Desserts',
                        beverages: 'Boissons',
                        salads: 'Salades',
                        pasta: 'Pâtes',
                        pizza: 'Pizza',
                        seafood: 'Fruits de Mer'
                    },
                    filters: {
                        vegetarian: 'Végétarien',
                        spicy: 'Épicé',
                        glutenFree: 'Sans Gluten'
                    }
                },
                // Reservation
                reservation: {
                    title: 'Réservation de Table',
                    subtitle: 'Réservez votre table et profitez d\'une expérience culinaire inoubliable',
                    selectDate: 'Sélectionner la Date',
                    selectTime: 'Sélectionner l\'Heure',
                    selectTable: 'Sélectionner la Table',
                    customerInfo: 'Informations Client',
                    fullName: 'Nom Complet',
                    phoneNumber: 'Numéro de Téléphone',
                    email: 'Adresse Email',
                    partySize: 'Nombre de Personnes',
                    occasion: 'Occasion Spéciale',
                    specialRequests: 'Demandes Spéciales',
                    confirmReservation: 'Confirmer la Réservation',
                    reservationSuccess: 'Réservation Réussie!',
                    reservationConfirmed: 'Votre table a été réservée avec succès'
                },
                // Contact
                contact: {
                    title: 'Contactez-nous',
                    subtitle: 'Nous avons hâte de vous entendre',
                    sendUsMessage: 'Envoyez-nous un message',
                    yourName: 'Votre Nom',
                    yourEmail: 'Votre Email',
                    subject: 'Sujet',
                    message: 'Message',
                    sendMessage: 'Envoyer le Message',
                    contactInfo: 'Informations de Contact',
                    address: 'Adresse',
                    phone: 'Téléphone',
                    email: 'Email',
                    hours: 'Heures d\'Ouverture'
                },
                // Cart & Checkout
                cart: {
                    title: 'Panier d\'Achat',
                    empty: 'Le panier est vide',
                    addItem: 'Ajouter un Article',
                    removeItem: 'Retirer un Article',
                    updateQuantity: 'Mettre à Jour la Quantité',
                    subtotal: 'Sous-total',
                    delivery: 'Frais de Livraison',
                    tax: 'Taxe',
                    discount: 'Remise',
                    finalTotal: 'Total Final',
                    proceedToCheckout: 'Procéder au Paiement',
                    payment: 'Paiement',
                    shippingAddress: 'Adresse de Livraison',
                    billingAddress: 'Adresse de Facturation',
                    paymentMethod: 'Méthode de Paiement'
                },
                // Payment
                payment: {
                    title: 'Paiement Sécurisé',
                    selectPaymentMethod: 'Sélectionner la Méthode de Paiement',
                    creditCard: 'Carte de Crédit',
                    debitCard: 'Carte de Débit',
                    paypal: 'PayPal',
                    applePay: 'Apple Pay',
                    googlePay: 'Google Pay',
                    cashOnDelivery: 'Paiement à la Livraison',
                    cardNumber: 'Numéro de Carte',
                    expiryDate: 'Date d\'Expiration',
                    cvv: 'Code de Sécurité',
                    cardholderName: 'Nom du Titulaire',
                    processingPayment: 'Traitement du paiement...',
                    paymentSuccess: 'Paiement Réussi',
                    paymentFailed: 'Paiement Échoué'
                },
                // Orders
                orders: {
                    title: 'Mes Commandes',
                    orderHistory: 'Historique des Commandes',
                    orderNumber: 'Numéro de Commande',
                    orderDate: 'Date de Commande',
                    orderStatus: 'Statut de la Commande',
                    orderTotal: 'Total de la Commande',
                    trackOrder: 'Suivre la Commande',
                    cancelOrder: 'Annuler la Commande',
                    reorder: 'Recommander',
                    orderDetails: 'Détails de la Commande',
                    status: {
                        pending: 'En Attente',
                        confirmed: 'Confirmé',
                        preparing: 'En Préparation',
                        ready: 'Prêt',
                        onTheWay: 'En Route',
                        delivered: 'Livré',
                        cancelled: 'Annulé'
                    }
                },
                // Reviews
                reviews: {
                    title: 'Avis Clients',
                    writeReview: 'Écrire un Avis',
                    yourRating: 'Votre Note',
                    yourComment: 'Votre Commentaire',
                    submitReview: 'Soumettre l\'Avis',
                    averageRating: 'Note Moyenne',
                    basedOn: 'Basé sur',
                    reviews: 'avis',
                    noReviews: 'Aucun avis pour le moment',
                    sortBy: 'Trier par',
                    mostRecent: 'Plus Récent',
                    mostHelpful: 'Plus Utile',
                    highestRating: 'Note la Plus Élevée',
                    lowestRating: 'Note la Plus Basse'
                },
                // Admin
                admin: {
                    title: 'Tableau de Bord Admin',
                    dashboard: 'Tableau de Bord',
                    orders: 'Commandes',
                    customers: 'Clients',
                    menu: 'Menu',
                    reservations: 'Réservations',
                    reports: 'Rapports',
                    settings: 'Paramètres',
                    totalRevenue: 'Revenu Total',
                    totalOrders: 'Total des Commandes',
                    totalCustomers: 'Total des Clients',
                    todayOrders: 'Commandes d\'Aujourd\'hui',
                    pendingOrders: 'Commandes en Attente',
                    completedOrders: 'Commandes Terminées',
                    cancelledOrders: 'Commandes Annulées'
                },
                // Errors
                errors: {
                    pageNotFound: 'Page Non Trouvée',
                    serverError: 'Erreur Serveur',
                    networkError: 'Erreur Réseau',
                    unauthorized: 'Non Autorisé',
                    forbidden: 'Interdit',
                    validationError: 'Erreur de Validation',
                    somethingWentWrong: 'Quelque chose s\'est mal passé'
                },
                // Forms
                forms: {
                    required: 'Ce champ est requis',
                    invalidEmail: 'Adresse email invalide',
                    invalidPhone: 'Numéro de téléphone invalide',
                    minLength: 'Doit contenir au moins {0} caractères',
                    maxLength: 'Doit contenir au plus {0} caractères',
                    passwordMismatch: 'Les mots de passe ne correspondent pas',
                    acceptTerms: 'Vous devez accepter les termes et conditions'
                }
            }
        };
    }

    setupLanguageSelector() {
        // Create enhanced language selector
        const selector = document.createElement('div');
        selector.className = 'language-selector-enhanced';
        selector.innerHTML = `
            <div class="relative">
                <button id="languageToggle" class="flex items-center space-x-reverse space-x-2 bg-white text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-50 transition shadow-md">
                    <span id="currentFlag">${this.supportedLanguages[this.currentLanguage].flag}</span>
                    <span id="currentLangName">${this.supportedLanguages[this.currentLanguage].name}</span>
                    <i class="fas fa-chevron-down text-sm"></i>
                </button>
                <div id="languageDropdown" class="absolute top-full right-0 mt-2 bg-white rounded-lg shadow-xl min-w-max hidden z-50">
                    ${Object.entries(this.supportedLanguages).map(([code, lang]) => `
                        <button onclick="multiLanguage.changeLanguage('${code}')" 
                                class="flex items-center space-x-reverse space-x-3 w-full px-4 py-3 hover:bg-gray-50 transition text-right ${code === this.currentLanguage ? 'bg-blue-50 text-blue-600' : 'text-gray-700'}">
                            <span class="text-xl">${lang.flag}</span>
                            <div class="text-right">
                                <div class="font-semibold">${lang.name}</div>
                                <div class="text-xs text-gray-500">${code.toUpperCase()}</div>
                            </div>
                            ${code === this.currentLanguage ? '<i class="fas fa-check text-blue-600"></i>' : ''}
                        </button>
                    `).join('')}
                </div>
            </div>
        `;

        // Replace existing language selectors
        document.querySelectorAll('.language-switcher').forEach(oldSelector => {
            oldSelector.parentNode.replaceChild(selector.cloneNode(true), oldSelector);
        });

        // Setup dropdown toggle
        document.getElementById('languageToggle')?.addEventListener('click', () => {
            const dropdown = document.getElementById('languageDropdown');
            dropdown?.classList.toggle('hidden');
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.language-selector-enhanced')) {
                document.getElementById('languageDropdown')?.classList.add('hidden');
            }
        });
    }

    setupEventListeners() {
        // Listen for language change requests
        document.addEventListener('changeLanguage', (e) => {
            this.changeLanguage(e.detail.language);
        });

        // Listen for page navigation to apply language
        document.addEventListener('DOMContentLoaded', () => {
            this.applyLanguage(this.currentLanguage);
        });
    }

    detectUserLanguage() {
        // Detect user's preferred language from browser
        const browserLang = navigator.language || navigator.userLanguage;
        const langCode = browserLang.split('-')[0];
        
        if (this.supportedLanguages[langCode] && langCode !== this.currentLanguage) {
            // Show language suggestion
            setTimeout(() => {
                this.showLanguageSuggestion(langCode);
            }, 2000);
        }
    }

    showLanguageSuggestion(suggestedLang) {
        const lang = this.supportedLanguages[suggestedLang];
        const suggestion = document.createElement('div');
        suggestion.className = 'fixed bottom-20 left-4 bg-white rounded-lg shadow-xl p-4 max-w-sm z-50 border border-gray-200';
        suggestion.innerHTML = `
            <div class="flex items-start space-x-reverse space-x-3">
                <span class="text-2xl">${lang.flag}</span>
                <div class="flex-1">
                    <p class="font-semibold text-gray-800">تغيير اللغة؟</p>
                    <p class="text-sm text-gray-600">نرى أن متصفحك بال${lang.name}. هل تريد التغيير؟</p>
                    <div class="flex space-x-reverse space-x-2 mt-3">
                        <button onclick="multiLanguage.changeLanguage('${suggestedLang}'); this.parentElement.parentElement.parentElement.remove();" 
                                class="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition">
                            نعم
                        </button>
                        <button onclick="this.parentElement.parentElement.parentElement.remove();" 
                                class="bg-gray-200 text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-300 transition">
                            لا
                        </button>
                    </div>
                </div>
                <button onclick="this.parentElement.remove()" class="text-gray-400 hover:text-gray-600">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        document.body.appendChild(suggestion);
        
        // Auto-remove after 10 seconds
        setTimeout(() => {
            if (document.body.contains(suggestion)) {
                suggestion.remove();
            }
        }, 10000);
    }

    changeLanguage(languageCode) {
        if (!this.supportedLanguages[languageCode]) {
            console.error('Language not supported:', languageCode);
            return;
        }

        this.currentLanguage = languageCode;
        this.saveLanguagePreference(languageCode);
        this.applyLanguage(languageCode);
        
        // Update language selector UI
        this.updateLanguageSelector(languageCode);
        
        // Hide dropdown
        document.getElementById('languageDropdown')?.classList.add('hidden');
        
        // Show success message
        this.showToast(`تم التغيير إلى ${this.supportedLanguages[languageCode].name}`, 'success');
        
        // Trigger language change event
        document.dispatchEvent(new CustomEvent('languageChanged', {
            detail: { language: languageCode }
        }));
    }

    applyLanguage(languageCode) {
        const lang = this.supportedLanguages[languageCode];
        
        // Update HTML attributes
        document.documentElement.lang = languageCode;
        document.documentElement.dir = lang.dir;
        
        // Update all translatable elements
        this.updateTranslatedElements(languageCode);
        
        // Update page title
        this.updatePageTitle(languageCode);
        
        // Update date/time formats
        this.updateDateTimeFormats(languageCode);
        
        // Update numbers and currencies
        this.updateNumberFormats(languageCode);
        
        // Update RTL/LTL specific styles
        this.updateDirectionalStyles(lang.dir);
    }

    updateTranslatedElements(languageCode) {
        const translations = this.translations[languageCode];
        
        // Update elements with data-translate attribute
        document.querySelectorAll('[data-translate]').forEach(element => {
            const key = element.getAttribute('data-translate');
            const translation = this.getNestedTranslation(translations, key);
            
            if (translation) {
                if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                    element.placeholder = translation;
                } else {
                    element.textContent = translation;
                }
            }
        });

        // Update elements with data-translate-html attribute
        document.querySelectorAll('[data-translate-html]').forEach(element => {
            const key = element.getAttribute('data-translate-html');
            const translation = this.getNestedTranslation(translations, key);
            
            if (translation) {
                element.innerHTML = translation;
            }
        });

        // Update elements with data-translate-title attribute
        document.querySelectorAll('[data-translate-title]').forEach(element => {
            const key = element.getAttribute('data-translate-title');
            const translation = this.getNestedTranslation(translations, key);
            
            if (translation) {
                element.title = translation;
            }
        });
    }

    getNestedTranslation(obj, key) {
        return key.split('.').reduce((o, k) => o && o[k], obj);
    }

    updatePageTitle(languageCode) {
        const translations = this.translations[languageCode];
        if (translations.home?.title) {
            document.title = translations.home.title;
        }
    }

    updateDateTimeFormats(languageCode) {
        const lang = this.supportedLanguages[languageCode];
        
        // Update all date/time elements
        document.querySelectorAll('[data-datetime]').forEach(element => {
            const isoString = element.getAttribute('data-datetime');
            const date = new Date(isoString);
            
            element.textContent = date.toLocaleDateString(lang.dateFormat, {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        });
    }

    updateNumberFormats(languageCode) {
        const lang = this.supportedLanguages[languageCode];
        
        // Update currency elements
        document.querySelectorAll('[data-currency]').forEach(element => {
            const amount = parseFloat(element.getAttribute('data-currency'));
            const currency = element.getAttribute('data-currency-code') || 'SAR';
            
            element.textContent = new Intl.NumberFormat(lang.dateFormat, {
                style: 'currency',
                currency: currency
            }).format(amount);
        });

        // Update number elements
        document.querySelectorAll('[data-number]').forEach(element => {
            const number = parseFloat(element.getAttribute('data-number'));
            
            element.textContent = new Intl.NumberFormat(lang.dateFormat).format(number);
        });
    }

    updateDirectionalStyles(direction) {
        // Update or remove RTL styles
        const rtlStyles = document.querySelector('link[href*="rtl"]');
        
        if (direction === 'rtl') {
            if (!rtlStyles) {
                const link = document.createElement('link');
                link.rel = 'stylesheet';
                link.href = 'css/rtl.css';
                document.head.appendChild(link);
            }
        } else {
            if (rtlStyles) {
                rtlStyles.remove();
            }
        }

        // Update flex directions for RTL/LTR
        document.querySelectorAll('.flex').forEach(element => {
            if (direction === 'rtl') {
                element.style.direction = 'rtl';
            } else {
                element.style.direction = 'ltr';
            }
        });
    }

    updateLanguageSelector(languageCode) {
        const lang = this.supportedLanguages[languageCode];
        
        // Update current language display
        const currentFlag = document.getElementById('currentFlag');
        const currentLangName = document.getElementById('currentLangName');
        
        if (currentFlag) currentFlag.textContent = lang.flag;
        if (currentLangName) currentLangName.textContent = lang.name;
        
        // Update dropdown selection
        document.querySelectorAll('#languageDropdown button').forEach(button => {
            const buttonLang = button.getAttribute('onclick')?.match(/'([^']+)'/)?.[1];
            if (buttonLang === languageCode) {
                button.classList.add('bg-blue-50', 'text-blue-600');
                button.classList.remove('text-gray-700');
            } else {
                button.classList.remove('bg-blue-50', 'text-blue-600');
                button.classList.add('text-gray-700');
            }
        });
    }

    getCurrentLanguage() {
        return localStorage.getItem('selectedLanguage') || this.defaultLanguage;
    }

    saveLanguagePreference(languageCode) {
        localStorage.setItem('selectedLanguage', languageCode);
        
        // Also save in cookie for server-side detection
        document.cookie = `language=${languageCode}; path=/; max-age=31536000`; // 1 year
    }

    translate(key, params = {}) {
        const translation = this.getNestedTranslation(this.translations[this.currentLanguage], key);
        
        if (!translation) return key;
        
        // Replace parameters in translation
        return translation.replace(/\{(\d+)\}/g, (match, index) => {
            return params[index] || match;
        });
    }

    formatDate(date, options = {}) {
        const lang = this.supportedLanguages[this.currentLanguage];
        const defaultOptions = {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        
        return date.toLocaleDateString(lang.dateFormat, { ...defaultOptions, ...options });
    }

    formatTime(date, options = {}) {
        const lang = this.supportedLanguages[this.currentLanguage];
        const defaultOptions = {
            hour: '2-digit',
            minute: '2-digit'
        };
        
        return date.toLocaleTimeString(lang.dateFormat, { ...defaultOptions, ...options });
    }

    formatCurrency(amount, currency = 'SAR') {
        const lang = this.supportedLanguages[this.currentLanguage];
        
        return new Intl.NumberFormat(lang.dateFormat, {
            style: 'currency',
            currency: currency
        }).format(amount);
    }

    formatNumber(number) {
        const lang = this.supportedLanguages[this.currentLanguage];
        
        return new Intl.NumberFormat(lang.dateFormat).format(number);
    }

    isRTL() {
        return this.supportedLanguages[this.currentLanguage].dir === 'rtl';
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

    // Public API methods
    addTranslation(languageCode, key, value) {
        if (!this.translations[languageCode]) {
            this.translations[languageCode] = {};
        }
        
        const keys = key.split('.');
        let current = this.translations[languageCode];
        
        for (let i = 0; i < keys.length - 1; i++) {
            if (!current[keys[i]]) {
                current[keys[i]] = {};
            }
            current = current[keys[i]];
        }
        
        current[keys[keys.length - 1]] = value;
    }

    getSupportedLanguages() {
        return this.supportedLanguages;
    }

    getCurrentLanguageInfo() {
        return this.supportedLanguages[this.currentLanguage];
    }
}

// Initialize multi-language system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.multiLanguage = new MultiLanguageSystem();
});

// Make multiLanguage globally accessible
window.multiLanguage = multiLanguage;
