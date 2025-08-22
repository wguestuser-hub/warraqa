// محاكي قاعدة البيانات للعرض التفاعلي
class WaraqatDatabase {
    constructor() {
        this.orders = JSON.parse(localStorage.getItem('waraqat_orders') || '[]');
        this.customers = JSON.parse(localStorage.getItem('waraqat_customers') || '[]');
        this.nextOrderId = parseInt(localStorage.getItem('waraqat_next_id') || '1');
        
        // إضافة بيانات تجريبية إذا كانت قاعدة البيانات فارغة
        if (this.orders.length === 0) {
            this.initSampleData();
        }
    }

    initSampleData() {
        // بدء بقاعدة بيانات نظيفة - لا توجد بيانات تجريبية
        this.orders = [];
        this.customers = [];
        this.nextOrderId = 1;
        this.saveToStorage();
    }

    // إنشاء طلب جديد
    createOrder(orderData) {
        const orderId = `ORD-${String(this.nextOrderId).padStart(3, '0')}`;
        const newOrder = {
            id: orderId,
            ...orderData,
            status: 'new',
            price: null,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            progress: 0,
            timeline: [
                { stage: 'new', completed: true, date: new Date().toISOString(), description: 'تم استلام الطلب وتسجيله' },
                { stage: 'review', completed: false, date: null, description: 'مراجعة المخطوطة وتحليل المحتوى' },
                { stage: 'priced', completed: false, date: null, description: 'تقدير التكلفة وإرسال العرض' },
                { stage: 'payment_pending', completed: false, date: null, description: 'انتظار دفع 50% لبدء العمل' },
                { stage: 'in_progress', completed: false, date: null, description: 'العمل على تفريغ المخطوطة' },
                { stage: 'quality_check', completed: false, date: null, description: 'فحص العمل وضمان الجودة' },
                { stage: 'ready', completed: false, date: null, description: 'العمل مكتمل وجاهز للتسليم' },
                { stage: 'delivered', completed: false, date: null, description: 'تم تسليم العمل النهائي' }
            ]
        };
        
        this.orders.push(newOrder);
        this.nextOrderId++;
        this.saveToStorage();
        return orderId;
    }

    // الحصول على طلب بالرقم
    getOrder(orderId) {
        return this.orders.find(order => order.id === orderId);
    }

    // الحصول على جميع الطلبات
    getAllOrders() {
        return this.orders;
    }

    // تحديث حالة الطلب
    updateOrderStatus(orderId, newStatus, price = null) {
        const order = this.getOrder(orderId);
        if (!order) return false;

        order.status = newStatus;
        order.updatedAt = new Date().toISOString();
        
        if (price !== null) {
            order.price = price;
        }

        // تحديث الجدول الزمني
        const stageIndex = order.timeline.findIndex(stage => stage.stage === newStatus);
        if (stageIndex !== -1) {
            order.timeline[stageIndex].completed = true;
            order.timeline[stageIndex].date = new Date().toISOString();
            
            // تحديث نسبة التقدم
            const completedStages = order.timeline.filter(stage => stage.completed).length;
            order.progress = Math.round((completedStages / order.timeline.length) * 100);
        }

        this.saveToStorage();
        return true;
    }

    // حفظ البيانات في التخزين المحلي
    saveToStorage() {
        localStorage.setItem('waraqat_orders', JSON.stringify(this.orders));
        localStorage.setItem('waraqat_customers', JSON.stringify(this.customers));
        localStorage.setItem('waraqat_next_id', this.nextOrderId.toString());
    }

    // إحصائيات سريعة
    getStats() {
        const total = this.orders.length;
        const newOrders = this.orders.filter(o => o.status === 'new').length;
        const inProgress = this.orders.filter(o => ['review', 'priced', 'payment_pending', 'in_progress', 'quality_check'].includes(o.status)).length;
        const completed = this.orders.filter(o => o.status === 'delivered').length;
        const totalRevenue = this.orders.filter(o => o.price).reduce((sum, o) => sum + o.price, 0);

        return {
            total,
            newOrders,
            inProgress,
            completed,
            totalRevenue
        };
    }

    // مسح جميع البيانات وإعادة ضبط النظام
    clearAllData() {
        // مسح البيانات من الذاكرة
        this.orders = [];
        this.customers = [];
        this.nextOrderId = 1;
        
        // مسح شامل من localStorage
        localStorage.removeItem('waraqat_orders');
        localStorage.removeItem('waraqat_customers');
        localStorage.removeItem('waraqat_next_id');
        
        // مسح إضافي لأي مفاتيح أخرى قد تكون موجودة
        const keysToRemove = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('waraqat')) {
                keysToRemove.push(key);
            }
        }
        keysToRemove.forEach(key => localStorage.removeItem(key));
        
        // حفظ البيانات الفارغة
        this.saveToStorage();
        
        console.log('تم مسح جميع البيانات وإعادة ضبط النظام');
        console.log('البيانات الحالية:', {
            orders: this.orders.length,
            customers: this.customers.length,
            nextOrderId: this.nextOrderId
        });
        return true;
    }

    // إعادة تحميل النظام بقاعدة بيانات نظيفة
    resetSystem() {
        this.clearAllData();
        
        // مسح إضافي للتأكد
        localStorage.clear();
        
        showNotification('تم إعادة ضبط النظام بنجاح! قاعدة البيانات نظيفة الآن.', 'success');
        
        // إعادة تحميل الصفحة بعد ثانيتين
        setTimeout(() => {
            window.location.reload();
        }, 2000);
    }

    // دالة للتحقق من نظافة النظام
    isSystemClean() {
        const ordersInStorage = localStorage.getItem('waraqat_orders');
        const customersInStorage = localStorage.getItem('waraqat_customers');
        const nextIdInStorage = localStorage.getItem('waraqat_next_id');
        
        return (
            this.orders.length === 0 &&
            this.customers.length === 0 &&
            this.nextOrderId === 1 &&
            (!ordersInStorage || JSON.parse(ordersInStorage).length === 0) &&
            (!customersInStorage || JSON.parse(customersInStorage).length === 0) &&
            (!nextIdInStorage || parseInt(nextIdInStorage) === 1)
        );
    }
}

// إنشاء مثيل عام من قاعدة البيانات
window.waraqatDB = new WaraqatDatabase();

// دوال مساعدة للتنسيق
function formatDate(dateString) {
    if (!dateString) return 'لم يبدأ بعد';
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-EG', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatPrice(price) {
    if (!price) return '-';
    return price.toLocaleString('ar-EG') + ' أوقية';
}

function getStatusText(status) {
    const statusMap = {
        'new': 'طلب جديد',
        'review': 'قيد المراجعة',
        'priced': 'تم التسعير',
        'payment_pending': 'انتظار الدفع',
        'in_progress': 'قيد التنفيذ',
        'quality_check': 'مراجعة الجودة',
        'ready': 'جاهز للتسليم',
        'delivered': 'تم التسليم'
    };
    return statusMap[status] || status;
}

function getStatusColor(status) {
    const colorMap = {
        'new': '#ffc107',
        'review': '#17a2b8',
        'priced': '#28a745',
        'payment_pending': '#dc3545',
        'in_progress': '#007bff',
        'quality_check': '#6f42c1',
        'ready': '#20c997',
        'delivered': '#28a745'
    };
    return colorMap[status] || '#6c757d';
}

// دالة لإظهار الإشعارات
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

console.log('قاعدة البيانات التفاعلية جاهزة!', window.waraqatDB.getStats());

