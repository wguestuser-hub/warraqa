// تأثيرات التمرير والتفاعل
document.addEventListener('DOMContentLoaded', function() {
    // تأثير الظهور التدريجي للعناصر
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    // إضافة تأثير الظهور للعناصر
    document.querySelectorAll('.service-card, .step, .gallery-item, .contact-item').forEach(el => {
        el.classList.add('fade-in');
        observer.observe(el);
    });

    // تأثير التمرير السلس للروابط الداخلية - محسن
    function setupSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const targetId = this.getAttribute('href').substring(1);
                const target = document.getElementById(targetId);
                
                if (target) {
                    // إضافة offset للتعويض عن الهيدر الثابت
                    const header = document.querySelector('.header');
                    const headerHeight = header ? header.offsetHeight : 80;
                    const targetPosition = target.offsetTop - headerHeight - 20;
                    
                    // استخدام window.scrollTo مع fallback للمتصفحات القديمة
                    if ('scrollBehavior' in document.documentElement.style) {
                        window.scrollTo({
                            top: targetPosition,
                            behavior: 'smooth'
                        });
                    } else {
                        // Fallback للمتصفحات القديمة
                        window.scrollTo(0, targetPosition);
                    }
                } else {
                    console.warn('Target element not found:', targetId);
                }
            });
        });
    }
    
    // تشغيل التنقل السلس
    setupSmoothScrolling();
    
    // إعادة تشغيل التنقل السلس إذا تم إضافة عناصر جديدة
    setTimeout(setupSmoothScrolling, 1000);

    // تأثير hover للبطاقات
    document.querySelectorAll('.service-card, .gallery-item, .contact-item').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });

    // تأثير النقر على المخطوطة في الصفحة الرئيسية
    const manuscriptPage = document.querySelector('.manuscript-page');
    if (manuscriptPage) {
        manuscriptPage.addEventListener('click', function() {
            this.style.transform = this.style.transform === 'rotate(0deg)' ? 'rotate(-2deg)' : 'rotate(0deg)';
        });
    }

    // تحديث عداد الإحصائيات
    animateCounters();
});

// دالة تحريك العدادات
function animateCounters() {
    const counters = document.querySelectorAll('.stat-number');
    
    counters.forEach(counter => {
        const target = parseInt(counter.textContent.replace(/[^\d]/g, ''));
        const increment = target / 100;
        let current = 0;
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                counter.textContent = target.toLocaleString('ar-EG');
                clearInterval(timer);
            } else {
                counter.textContent = Math.floor(current).toLocaleString('ar-EG');
            }
        }, 20);
    });
}

// دالة إظهار رسالة ترحيب
function showWelcomeMessage() {
    const welcomeMessage = document.createElement('div');
    welcomeMessage.innerHTML = `
        <div style="position: fixed; top: 20px; right: 20px; background: #2c5530; color: white; padding: 1rem 2rem; border-radius: 10px; box-shadow: 0 5px 15px rgba(0,0,0,0.2); z-index: 1000; animation: slideIn 0.5s ease;">
            <p style="margin: 0;">🏛️ مرحباً بك في وراقة البوني</p>
            <button onclick="this.parentElement.parentElement.remove()" style="position: absolute; top: 5px; left: 10px; background: none; border: none; color: white; font-size: 1.2rem; cursor: pointer;">×</button>
        </div>
    `;
    document.body.appendChild(welcomeMessage);
    
    // إزالة الرسالة تلقائياً بعد 5 ثوان
    setTimeout(() => {
        if (welcomeMessage.parentElement) {
            welcomeMessage.remove();
        }
    }, 5000);
}

// إضافة تأثيرات CSS للحركة
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .fade-in {
        opacity: 0;
        transform: translateY(30px);
        transition: all 0.6s ease;
    }
    
    .fade-in.visible {
        opacity: 1;
        transform: translateY(0);
    }
    
    .service-card, .gallery-item, .contact-item {
        transition: transform 0.3s ease, box-shadow 0.3s ease;
    }
    
    .service-card:hover, .gallery-item:hover, .contact-item:hover {
        box-shadow: 0 10px 30px rgba(0,0,0,0.15);
    }
`;
document.head.appendChild(style);

// دالة للتحقق من صحة النماذج
function validateForm(formId) {
    const form = document.getElementById(formId);
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            field.style.borderColor = '#dc3545';
            isValid = false;
        } else {
            field.style.borderColor = '#28a745';
        }
    });
    
    return isValid;
}

// دالة لإظهار رسائل التأكيد
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    const bgColor = type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#ffc107';
    
    notification.innerHTML = `
        <div style="position: fixed; top: 20px; left: 50%; transform: translateX(-50%); background: ${bgColor}; color: white; padding: 1rem 2rem; border-radius: 10px; box-shadow: 0 5px 15px rgba(0,0,0,0.2); z-index: 1000; animation: slideDown 0.5s ease;">
            <p style="margin: 0;">${message}</p>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// إضافة تأثير slideDown
const slideDownStyle = document.createElement('style');
slideDownStyle.textContent = `
    @keyframes slideDown {
        from {
            transform: translateX(-50%) translateY(-100%);
            opacity: 0;
        }
        to {
            transform: translateX(-50%) translateY(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(slideDownStyle);

// دالة لتحديث الوقت في الوقت الفعلي
function updateRealTime() {
    const now = new Date();
    const timeElements = document.querySelectorAll('.real-time');
    
    timeElements.forEach(element => {
        element.textContent = now.toLocaleString('ar-EG', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    });
}

// تحديث الوقت كل دقيقة
setInterval(updateRealTime, 60000);

// إظهار رسالة الترحيب عند تحميل الصفحة الرئيسية
if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/') {
    setTimeout(showWelcomeMessage, 1000);
}

