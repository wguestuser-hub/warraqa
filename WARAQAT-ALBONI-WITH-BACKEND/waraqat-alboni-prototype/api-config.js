// إعدادات API لوراقة البوني
const API_CONFIG = {
    // رابط Google Apps Script
    BACKEND_URL: 'https://script.google.com/macros/s/AKfycbzxtGKAwjs7iiiKbOgOiFv1foNlJu7xiSR_QFx0_M6quveN6PclaP6kJCU5ml1qg_nu/exec',
    
    // إعدادات الطلبات
    TIMEOUT: 30000, // 30 ثانية
    RETRY_ATTEMPTS: 3,
    
    // معلومات التواصل
    CONTACT: {
        EMAIL: 'Tegarib69@gmail.com',
        PHONE: '0022234167756',
        WHATSAPP: '22234167756',
        ADDRESS: 'نواكشوط - عرفات - الداية20'
    }
};

// دالة لإرسال البيانات إلى النظام الخلفي
async function sendToBackend(action, data) {
    const payload = {
        action: action,
        ...data
    };
    
    try {
        const response = await fetch(API_CONFIG.BACKEND_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        return result;
        
    } catch (error) {
        console.error('خطأ في الاتصال بالنظام الخلفي:', error);
        throw error;
    }
}

// دالة لإنشاء طلب جديد عبر النظام الخلفي
async function createOrderOnline(orderData) {
    try {
        const result = await sendToBackend('create_order', orderData);
        
        if (result.success) {
            return result.data.orderId;
        } else {
            throw new Error(result.message || 'فشل في إنشاء الطلب');
        }
        
    } catch (error) {
        console.error('خطأ في إنشاء الطلب:', error);
        // العودة للنظام المحلي في حالة الفشل
        return window.waraqatDB.createOrder(orderData);
    }
}

// دالة للحصول على طلب من النظام الخلفي
async function getOrderOnline(orderId) {
    try {
        const result = await sendToBackend('get_order', { orderId: orderId });
        
        if (result.success) {
            return result.data;
        } else {
            throw new Error(result.message || 'لم يتم العثور على الطلب');
        }
        
    } catch (error) {
        console.error('خطأ في البحث عن الطلب:', error);
        // العودة للنظام المحلي في حالة الفشل
        return window.waraqatDB.getOrder(orderId);
    }
}

// دالة لتحديث حالة طلب في النظام الخلفي
async function updateOrderOnline(orderId, status, price = null, notifyCustomer = false) {
    try {
        const result = await sendToBackend('update_order', {
            orderId: orderId,
            status: status,
            price: price,
            notifyCustomer: notifyCustomer
        });
        
        if (result.success) {
            return true;
        } else {
            throw new Error(result.message || 'فشل في تحديث الطلب');
        }
        
    } catch (error) {
        console.error('خطأ في تحديث الطلب:', error);
        // العودة للنظام المحلي في حالة الفشل
        return window.waraqatDB.updateOrderStatus(orderId, status, price);
    }
}

// دالة للحصول على جميع الطلبات من النظام الخلفي
async function getAllOrdersOnline() {
    try {
        const result = await sendToBackend('get_all_orders', {});
        
        if (result.success) {
            return result.data;
        } else {
            throw new Error(result.message || 'فشل في جلب الطلبات');
        }
        
    } catch (error) {
        console.error('خطأ في جلب الطلبات:', error);
        // العودة للنظام المحلي في حالة الفشل
        return window.waraqatDB.getAllOrders();
    }
}

console.log('تم تحميل إعدادات API بنجاح!');

