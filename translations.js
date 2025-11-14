// Translation data for multi-language support
const translations = {
    ar: {
        // Navigation
        nav: {
            home: "الرئيسية",
            menu: "القائمة",
            about: "من نحن",
            contact: "اتصل بنا",
            opinions: "آراء العملاء",
            admin: "Admin"
        },
        // Hero Section
        hero: {
            title: "أهلاً بكم في مطعم ميلانو",
            subtitle: "تذوق الطعم الأصيل لإيطاليا",
            viewMenu: "اطالع القائمة"
        },
        // Menu Section
        menu: {
            title: "قائمتنا الإيطالية",
            categories: {
                all: "الكل",
                appetizers: "مقبلات",
                pasta: "باستا",
                pizza: "بيتزا",
                mains: "أطباق رئيسية",
                desserts: "حلويات",
                drinks: "مشروبات"
            },
            noItems: "لا توجد أصناف في هذه الفئة",
            noDescription: "وصف غير متوفر",
            currency: "درهم"
        },
        // About Section
        about: {
            title: "قصتنا",
            description1: "مطعم ميلانو يقدم لكم تجربة طعام إيطالية أصيلة منذ عام 2010. نحن نؤمن بأهمية استخدام المكونات الطازجة والوصفات التقليدية الإيطالية.",
            description2: "طهاخنا المتخصصون يجلبون لكم أفضل ما في المطبخ الإيطالي من مختلف مناطق إيطاليا، مع التركيز على الجودة والنكهات الأصيلة.",
            stats: {
                experience: "سنة خبرة",
                dishes: "طبق مميز",
                customers: "عميل سعيد"
            }
        },
        // Contact Section
        contact: {
            title: 'اتصل بنا',
            subtitle: 'نحن هنا لخدمتك والإجابة على استفساراتك',
            info: {
                title: 'معلومات التواصل',
                address: 'العنوان',
                addressText: 'شارع الملك فهد، الرياض، المملكة العربية السعودية',
                phone: 'الهاتف',
                email: 'البريد الإلكتروني',
                hours: 'ساعات العمل',
                hoursText: 'الأحد - الخميس: 11:00 ص - 11:00 م\nالجمعة - السبت: 12:00 م - 12:00 ص'
            },
            social: {
                title: 'تابعنا على'
            },
            form: {
                title: 'أرسل لنا رسالة',
                name: 'الاسم الكامل',
                email: 'البريد الإلكتروني',
                phone: 'رقم الهاتف',
                subject: 'الموضوع',
                message: 'رسالتك',
                send: 'إرسال الرسالة'
            },
            map: {
                title: 'موقعنا على الخريطة'
            },
            faq: {
                title: 'الأسئلة الشائعة',
                q1: 'هل تقبلون الحجوزات؟',
                a1: 'نعم، نقبل الحجوزات عبر الهاتف أو من خلال موقعنا الإلكتروني. ننصح بالحجز المسبق خاصة في عطلات نهاية الأسبوع.',
                q2: 'هل تقدمون خدمة التوصيل؟',
                a2: 'نعم، نقدم خدمة التوصيل في جميع أنحاء الرياض عبر شركاء التوصيل المتعاقد معهم.',
                q3: 'هل لديكم خيارات نباتية؟',
                a3: 'بالتأكيد! لدينا مجموعة واسعة من الأطباق النباتية اللذيذة including pasta, pizza, and salads.'
            },
            cta: {
                title: 'ننتظر زيارتك!',
                subtitle: 'تعال واستمتع بتجربة طعام إيطالية لا تُنسى',
                call: 'اتصل الآن',
                menu: 'اطلع على القائمة'
            }
        },
        // Opinions Section
        opinions: {
            title: 'آراء عملائنا',
            subtitle: 'نستمع إلى آرائكم ونسعى لتحسين تجربتكم',
            overall: {
                title: 'التقييم العام',
                basedOn: 'بناءً على 250+ تقييم'
            },
            reviews: {
                title: 'آخر الآراء'
            },
            filter: {
                all: 'الكل',
                five: '5 نجوم',
                four: '4 نجوم',
                three: '3 نجوم'
            },
            loadMore: 'تحميل المزيد',
            noMoreReviews: 'لا توجد آراء إضافية',
            addReview: {
                title: 'أضف رأيك',
                name: 'الاسم',
                email: 'البريد الإلكتروني',
                rating: 'التقييم',
                ratingError: 'يرجى اختيار تقييم',
                comment: 'تعليقك',
                submit: 'إرسال الرأي',
                success: 'تم إرسال رأيك بنجاح! شكراً لك.'
            },
            cta: {
                title: 'شاركنا رأيك!',
                subtitle: 'آراؤك تساعدنا على تحسين خدماتنا',
                contact: 'تواصل معنا'
            }
        },
        // Footer
        footer: {
            copyright: "© 2024 جميع الحقوق محفوظة"
        },
        // Admin
        admin: {
            loginTitle: "تسجيل دخول المشرف",
            username: "اسم المستخدم",
            password: "كلمة المرور",
            login: "دخول",
            cancel: "إلغاء",
            loginError: "اسم المستخدم أو كلمة المرور غير صحيحة",
            contactSuccess: "تم إرسال رسالتك بنجاح! سنتواصل معك قريباً",
            fillAllFields: "يرجى ملء جميع الحقول"
        }
    },
    en: {
        // Navigation
        nav: {
            home: "Home",
            menu: "Menu",
            about: "About",
            contact: "Contact",
            opinions: "Customer Reviews",
            admin: "Admin"
        },
        // Hero Section
        hero: {
            title: "Welcome to Rome Restaurant",
            subtitle: "Taste the authentic flavor of Italy",
            viewMenu: "View Menu"
        },
        // Menu Section
        menu: {
            title: "Our Italian Menu",
            categories: {
                all: "All",
                appetizers: "Appetizers",
                pasta: "Pasta",
                pizza: "Pizza",
                mains: "Main Courses",
                desserts: "Desserts",
                drinks: "Drinks"
            },
            noItems: "No items in this category",
            noDescription: "No description available",
            currency: "SAR"
        },
        // About Section
        about: {
            title: "Our Story",
            description1: "Rome Italian Restaurant brings you an authentic Italian dining experience since 2010. We believe in using fresh ingredients and traditional Italian recipes.",
            description2: "Our specialized chefs bring you the best of Italian cuisine from different regions of Italy, focusing on quality and authentic flavors.",
            stats: {
                experience: "Years Experience",
                dishes: "Special Dishes",
                customers: "Happy Customers"
            }
        },
        // Contact Section
        contact: {
            title: "Contact Us",
            info: "Contact Information",
            sendMessage: "Send us a Message",
            form: {
                name: "Full Name",
                email: "Email Address",
                message: "Your Message",
                send: "Send Message"
            },
            details: {
                address: "King Fahd Road, Riyadh, Saudi Arabia",
                phone: "+212 6 12 34 56 78",
                email: "info@romarestaurant.sa",
                hours: "Sunday - Thursday: 11:00 AM - 11:00 PM\nFriday - Saturday: 12:00 PM - 12:00 AM"
            }
        },
        // Footer
        footer: {
            copyright: "© 2024 All Rights Reserved"
        },
        // Admin
        admin: {
            loginTitle: "Admin Login",
            username: "Username",
            password: "Password",
            login: "Login",
            cancel: "Cancel",
            loginError: "Invalid username or password",
            contactSuccess: "Your message has been sent successfully! We will contact you soon",
            fillAllFields: "Please fill in all fields"
        }
    },
    fr: {
        // Navigation
        nav: {
            home: "Accueil",
            menu: "Menu",
            about: "À Propos",
            contact: "Contact",
            admin: "Admin"
        },
        // Hero Section
        hero: {
            title: "Bienvenue au Restaurant Rome",
            subtitle: "Goûtez la saveur authentique de l'Italie",
            viewMenu: "Voir le Menu"
        },
        // Menu Section
        menu: {
            title: "Notre Menu Italien",
            categories: {
                all: "Tous",
                appetizers: "Entrées",
                pasta: "Pâtes",
                pizza: "Pizza",
                mains: "Plats Principaux",
                desserts: "Desserts",
                drinks: "Boissons"
            },
            noItems: "Aucun article dans cette catégorie",
            noDescription: "Aucune description disponible",
            currency: "SAR"
        },
        // About Section
        about: {
            title: "Notre Histoire",
            description1: "Le Restaurant Italien Rome vous offre une expérience culinaire italienne authentique depuis 2010. Nous croyons en l'utilisation d'ingrédients frais et de recettes italiennes traditionnelles.",
            description2: "Nos chefs spécialisés vous apportent le meilleur de la cuisine italienne de différentes régions d'Italie, en se concentrant sur la qualité et les saveurs authentiques.",
            stats: {
                experience: "Années d'Expérience",
                dishes: "Plats Spéciaux",
                customers: "Clients Satisfaits"
            }
        },
        // Contact Section
        contact: {
            title: "Contactez-Nous",
            info: "Informations de Contact",
            sendMessage: "Envoyez-nous un Message",
            form: {
                name: "Nom Complet",
                email: "Adresse Email",
                message: "Votre Message",
                send: "Envoyer le Message"
            },
            details: {
                address: "Route du Roi Fahd, Riyad, Arabie Saoudite",
                phone: "+212 6 12 34 56 78",
                email: "info@romarestaurant.sa",
                hours: "Dimanche - Jeudi: 11:00 - 23:00\nVendredi - Samedi: 12:00 - 00:00"
            }
        },
        // Footer
        footer: {
            copyright: "© 2024 Tous Droits Réservés"
        },
        // Admin
        admin: {
            loginTitle: "Connexion Admin",
            username: "Nom d'utilisateur",
            password: "Mot de passe",
            login: "Connexion",
            cancel: "Annuler",
            loginError: "Nom d'utilisateur ou mot de passe invalide",
            contactSuccess: "Votre message a été envoyé avec succès! Nous vous contacterons bientôt",
            fillAllFields: "Veuillez remplir tous les champs"
        }
    }
};

// Language configuration
const languageConfig = {
    ar: {
        dir: 'rtl',
        lang: 'ar',
        flag: '🇸🇦',
        name: 'العربية'
    },
    en: {
        dir: 'ltr',
        lang: 'en',
        flag: '🇬🇧',
        name: 'English'
    },
    fr: {
        dir: 'ltr',
        lang: 'fr',
        flag: '🇫🇷',
        name: 'Français'
    }
};

// Multi-language manager
class LanguageManager {
    constructor() {
        this.currentLang = localStorage.getItem('selectedLanguage') || 'ar';
        this.translations = translations;
        this.config = languageConfig;
    }

    // Get current language
    getCurrentLang() {
        return this.currentLang;
    }

    // Set language
    setLanguage(lang) {
        if (this.translations[lang]) {
            this.currentLang = lang;
            localStorage.setItem('selectedLanguage', lang);
            this.applyLanguage();
        }
    }

    // Get translation for a key
    t(key) {
        const keys = key.split('.');
        let value = this.translations[this.currentLang];
        
        for (const k of keys) {
            value = value?.[k];
        }
        
        return value || key;
    }

    // Apply language to page
    applyLanguage() {
        const config = this.config[this.currentLang];
        
        // Set HTML attributes
        document.documentElement.dir = config.dir;
        document.documentElement.lang = config.lang;
        
        // Update all elements with data-translate attribute
        document.querySelectorAll('[data-translate]').forEach(element => {
            const key = element.getAttribute('data-translate');
            element.textContent = this.t(key);
        });
        
        // Update placeholders
        document.querySelectorAll('[data-translate-placeholder]').forEach(element => {
            const key = element.getAttribute('data-translate-placeholder');
            element.placeholder = this.t(key);
        });
        
        // Update language switcher
        this.updateLanguageSwitcher();
        
        // Trigger custom event
        window.dispatchEvent(new CustomEvent('languageChanged', { 
            detail: { lang: this.currentLang } 
        }));
    }

    // Update language switcher UI
    updateLanguageSwitcher() {
        document.querySelectorAll('.language-switcher').forEach(switcher => {
            const currentFlag = this.config[this.currentLang].flag;
            const currentName = this.config[this.currentLang].name;
            
            // Update current language display
            const currentDisplay = switcher.querySelector('.current-lang');
            if (currentDisplay) {
                currentDisplay.innerHTML = `${currentFlag} ${currentName}`;
            }
        });
    }

    // Get available languages
    getAvailableLanguages() {
        return Object.keys(this.config).map(lang => ({
            code: lang,
            ...this.config[lang]
        }));
    }

    // Initialize language system
    init() {
        this.applyLanguage();
        this.setupLanguageSwitcher();
    }

    // Setup language switcher
    setupLanguageSwitcher() {
        document.querySelectorAll('.language-switcher').forEach(switcher => {
            const dropdown = switcher.querySelector('.language-dropdown');
            
            switcher.addEventListener('click', (e) => {
                e.stopPropagation();
                dropdown.classList.toggle('show');
            });
            
            // Add language options
            const languages = this.getAvailableLanguages();
            dropdown.innerHTML = languages.map(lang => `
                <div class="language-option" data-lang="${lang.code}">
                    <span>${lang.flag}</span>
                    <span>${lang.name}</span>
                </div>
            `).join('');
            
            // Handle language selection
            dropdown.querySelectorAll('.language-option').forEach(option => {
                option.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const lang = option.getAttribute('data-lang');
                    this.setLanguage(lang);
                    dropdown.classList.remove('show');
                });
            });
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', () => {
            document.querySelectorAll('.language-dropdown').forEach(dropdown => {
                dropdown.classList.remove('show');
            });
        });
    }
}

// Export for global use
window.translations = translations;
window.languageConfig = languageConfig;
window.LanguageManager = LanguageManager;
