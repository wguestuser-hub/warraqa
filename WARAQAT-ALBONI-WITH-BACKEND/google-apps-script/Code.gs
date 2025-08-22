/**
 * وراقة البوني - النظام الخلفي
 * Google Apps Script للتعامل مع الطلبات وإرسال الرسائل
 */

// إعدادات النظام
const CONFIG = {
  SHEET_ID: 'YOUR_SHEET_ID_HERE', // سيتم تحديثه لاحقاً
  ADMIN_EMAIL: 'Tegarib69@gmail.com',
  CONTACT_PHONE: '0022234167756',
  WHATSAPP_PHONE: '22234167756' // بدون الصفر الأول
};

/**
 * دالة رئيسية للتعامل مع طلبات HTTP
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;
    
    switch(action) {
      case 'create_order':
        return createOrder(data);
      case 'get_order':
        return getOrder(data.orderId);
      case 'update_order':
        return updateOrder(data);
      case 'add_payment_receipt':
        return addPaymentReceipt(data);
      case 'get_all_orders':
        return getAllOrders();
      default:
        return createResponse(false, 'إجراء غير معروف');
    }
  } catch (error) {
    console.error('خطأ في doPost:', error);
    return createResponse(false, 'خطأ في الخادم: ' + error.message);
  }
}

/**
 * دالة للتعامل مع طلبات GET
 */
function doGet(e) {
  const action = e.parameter.action;
  const orderId = e.parameter.orderId;
  
  if (action === 'get_order' && orderId) {
    return getOrder(orderId);
  }
  
  return createResponse(false, 'طلب غير صحيح');
}

/**
 * إنشاء طلب جديد
 */
function createOrder(data) {
  try {
    const sheet = getOrdersSheet();
    const orderId = generateOrderId();
    const timestamp = new Date();
    
    // إضافة الطلب إلى الجدول
    sheet.appendRow([
      orderId,
      data.customerName,
      data.customerEmail,
      data.customerPhone,
      data.manuscriptTitle,
      data.manuscriptAuthor || '',
      data.serviceType || 'تفريغ كامل',
      data.pages || 0,
      data.description || '',
      'new', // الحالة
      '', // السعر (سيتم تحديده لاحقاً)
      timestamp,
      timestamp, // آخر تحديث
      0, // نسبة الإنجاز
      JSON.stringify([{
        stage: 'new',
        completed: true,
        date: timestamp.toISOString(),
        description: 'تم استلام الطلب وتسجيله في وراقة البوني'
      }])
    ]);
    
    // إرسال رسالة تأكيد للعميل
    sendOrderConfirmationEmail(data, orderId);
    
    // إرسال إشعار للمدير
    sendAdminNotificationEmail(data, orderId);
    
    return createResponse(true, 'تم إنشاء الطلب بنجاح', { orderId: orderId });
    
  } catch (error) {
    console.error('خطأ في إنشاء الطلب:', error);
    return createResponse(false, 'خطأ في إنشاء الطلب: ' + error.message);
  }
}

/**
 * الحصول على طلب محدد
 */
function getOrder(orderId) {
  try {
    const sheet = getOrdersSheet();
    const data = sheet.getDataRange().getValues();
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === orderId) {
        const order = {
          id: data[i][0],
          customerName: data[i][1],
          customerEmail: data[i][2],
          customerPhone: data[i][3],
          manuscriptTitle: data[i][4],
          manuscriptAuthor: data[i][5],
          serviceType: data[i][6],
          pages: data[i][7],
          description: data[i][8],
          status: data[i][9],
          price: data[i][10],
          createdAt: data[i][11],
          updatedAt: data[i][12],
          progress: data[i][13],
          timeline: JSON.parse(data[i][14] || '[]')
        };
        
        return createResponse(true, 'تم العثور على الطلب', order);
      }
    }
    
    return createResponse(false, 'لم يتم العثور على الطلب');
    
  } catch (error) {
    console.error('خطأ في البحث عن الطلب:', error);
    return createResponse(false, 'خطأ في البحث: ' + error.message);
  }
}

/**
 * تحديث طلب موجود
 */
function updateOrder(data) {
  try {
    const sheet = getOrdersSheet();
    const sheetData = sheet.getDataRange().getValues();
    
    for (let i = 1; i < sheetData.length; i++) {
      if (sheetData[i][0] === data.orderId) {
        // تحديث البيانات
        if (data.price !== undefined) sheet.getRange(i + 1, 11).setValue(data.price);
        if (data.status !== undefined) sheet.getRange(i + 1, 10).setValue(data.status);
        if (data.progress !== undefined) sheet.getRange(i + 1, 14).setValue(data.progress);
        
        // تحديث الجدول الزمني
        if (data.timeline !== undefined) {
          sheet.getRange(i + 1, 15).setValue(JSON.stringify(data.timeline));
        }
        
        // تحديث وقت آخر تعديل
        sheet.getRange(i + 1, 13).setValue(new Date());
        
        // إرسال إشعار للعميل إذا تغيرت الحالة
        if (data.status && data.notifyCustomer) {
          sendStatusUpdateEmail(sheetData[i][2], sheetData[i][1], data.orderId, data.status);
        }
        
        return createResponse(true, 'تم تحديث الطلب بنجاح');
      }
    }
    
    return createResponse(false, 'لم يتم العثور على الطلب');
    
  } catch (error) {
    console.error('خطأ في تحديث الطلب:', error);
    return createResponse(false, 'خطأ في التحديث: ' + error.message);
  }
}

/**
 * إضافة وصل دفع
 */
function addPaymentReceipt(data) {
  try {
    const sheet = getPaymentsSheet();
    
    sheet.appendRow([
      data.orderId,
      data.receiptFile,
      new Date(),
      data.status || 'pending_verification',
      data.amount || '',
      data.notes || ''
    ]);
    
    // إرسال إشعار للمدير
    sendPaymentNotificationEmail(data.orderId, data.receiptFile);
    
    return createResponse(true, 'تم رفع وصل الدفع بنجاح');
    
  } catch (error) {
    console.error('خطأ في رفع وصل الدفع:', error);
    return createResponse(false, 'خطأ في رفع الوصل: ' + error.message);
  }
}

/**
 * الحصول على جميع الطلبات (للمدير)
 */
function getAllOrders() {
  try {
    const sheet = getOrdersSheet();
    const data = sheet.getDataRange().getValues();
    const orders = [];
    
    for (let i = 1; i < data.length; i++) {
      orders.push({
        id: data[i][0],
        customerName: data[i][1],
        customerEmail: data[i][2],
        manuscriptTitle: data[i][4],
        status: data[i][9],
        price: data[i][10],
        createdAt: data[i][11],
        progress: data[i][13]
      });
    }
    
    return createResponse(true, 'تم جلب الطلبات بنجاح', orders);
    
  } catch (error) {
    console.error('خطأ في جلب الطلبات:', error);
    return createResponse(false, 'خطأ في جلب الطلبات: ' + error.message);
  }
}

/**
 * إرسال رسالة تأكيد الطلب للعميل
 */
function sendOrderConfirmationEmail(orderData, orderId) {
  const subject = `تأكيد طلب تفريغ المخطوطة - ${orderId}`;
  const body = `
السلام عليكم ${orderData.customerName}،

تم استلام طلبكم بنجاح في وراقة البوني!

📋 تفاصيل الطلب:
• رقم الطلب: ${orderId}
• عنوان المخطوطة: ${orderData.manuscriptTitle}
• نوع الخدمة: ${orderData.serviceType || 'تفريغ كامل'}
• عدد الصفحات: ${orderData.pages || 'غير محدد'}

📅 الخطوات التالية:
1. سيتم مراجعة المخطوطة خلال 24 ساعة
2. سنرسل لكم عرض السعر على هذا البريد
3. بعد الموافقة والدفع سنبدأ العمل فوراً

🔍 تتبع الطلب:
يمكنكم تتبع حالة طلبكم على الرابط التالي:
https://your-website.com/track.html?order=${orderId}

📞 للاستفسار:
• البريد الإلكتروني: ${CONFIG.ADMIN_EMAIL}
• الهاتف: ${CONFIG.CONTACT_PHONE}
• واتساب: ${CONFIG.CONTACT_PHONE}

شكراً لثقتكم في وراقة البوني
نحافظ على تراثكم المخطوط ونحوله إلى كنوز رقمية

مع أطيب التحيات،
فريق وراقة البوني
  `;
  
  try {
    MailApp.sendEmail(orderData.customerEmail, subject, body);
  } catch (error) {
    console.error('خطأ في إرسال رسالة التأكيد:', error);
  }
}

/**
 * إرسال إشعار للمدير بطلب جديد
 */
function sendAdminNotificationEmail(orderData, orderId) {
  const subject = `طلب جديد - ${orderId} - ${orderData.manuscriptTitle}`;
  const body = `
طلب جديد في وراقة البوني!

📋 تفاصيل الطلب:
• رقم الطلب: ${orderId}
• اسم العميل: ${orderData.customerName}
• البريد الإلكتروني: ${orderData.customerEmail}
• الهاتف: ${orderData.customerPhone}
• عنوان المخطوطة: ${orderData.manuscriptTitle}
• المؤلف: ${orderData.manuscriptAuthor || 'غير محدد'}
• نوع الخدمة: ${orderData.serviceType || 'تفريغ كامل'}
• عدد الصفحات: ${orderData.pages || 'غير محدد'}
• وصف إضافي: ${orderData.description || 'لا يوجد'}

🔗 إدارة الطلب:
https://your-website.com/admin.html

يرجى مراجعة الطلب وتحديد السعر في أقرب وقت.
  `;
  
  try {
    MailApp.sendEmail(CONFIG.ADMIN_EMAIL, subject, body);
  } catch (error) {
    console.error('خطأ في إرسال إشعار المدير:', error);
  }
}

/**
 * إرسال إشعار تحديث الحالة
 */
function sendStatusUpdateEmail(customerEmail, customerName, orderId, status) {
  const statusMessages = {
    'priced': 'تم تحديد سعر طلبكم',
    'payment_confirmed': 'تم تأكيد الدفع وبدء العمل',
    'in_progress': 'جاري العمل على تفريغ المخطوطة',
    'quality_check': 'مراجعة الجودة والتدقيق',
    'ready': 'العمل مكتمل وجاهز للتسليم',
    'delivered': 'تم تسليم العمل بنجاح'
  };
  
  const subject = `تحديث حالة الطلب ${orderId} - ${statusMessages[status] || status}`;
  const body = `
السلام عليكم ${customerName}،

تحديث جديد على طلبكم في وراقة البوني:

📋 رقم الطلب: ${orderId}
📊 الحالة الجديدة: ${statusMessages[status] || status}

🔍 تتبع الطلب:
https://your-website.com/track.html?order=${orderId}

📞 للاستفسار: ${CONFIG.CONTACT_PHONE}

مع أطيب التحيات،
فريق وراقة البوني
  `;
  
  try {
    MailApp.sendEmail(customerEmail, subject, body);
  } catch (error) {
    console.error('خطأ في إرسال تحديث الحالة:', error);
  }
}

/**
 * إرسال إشعار وصل الدفع للمدير
 */
function sendPaymentNotificationEmail(orderId, receiptFile) {
  const subject = `وصل دفع جديد - ${orderId}`;
  const body = `
تم رفع وصل دفع جديد:

📋 رقم الطلب: ${orderId}
📎 اسم الملف: ${receiptFile}
⏰ وقت الرفع: ${new Date().toLocaleString('ar-SA')}

يرجى مراجعة الوصل وتأكيد الدفع في لوحة التحكم.

🔗 لوحة التحكم:
https://your-website.com/admin.html
  `;
  
  try {
    MailApp.sendEmail(CONFIG.ADMIN_EMAIL, subject, body);
  } catch (error) {
    console.error('خطأ في إرسال إشعار الدفع:', error);
  }
}

/**
 * الحصول على جدول الطلبات
 */
function getOrdersSheet() {
  const spreadsheet = SpreadsheetApp.openById(CONFIG.SHEET_ID);
  let sheet = spreadsheet.getSheetByName('الطلبات');
  
  if (!sheet) {
    sheet = spreadsheet.insertSheet('الطلبات');
    // إضافة العناوين
    sheet.getRange(1, 1, 1, 15).setValues([[
      'رقم الطلب', 'اسم العميل', 'البريد الإلكتروني', 'الهاتف', 'عنوان المخطوطة',
      'المؤلف', 'نوع الخدمة', 'عدد الصفحات', 'الوصف', 'الحالة', 'السعر',
      'تاريخ الإنشاء', 'آخر تحديث', 'نسبة الإنجاز', 'الجدول الزمني'
    ]]);
  }
  
  return sheet;
}

/**
 * الحصول على جدول المدفوعات
 */
function getPaymentsSheet() {
  const spreadsheet = SpreadsheetApp.openById(CONFIG.SHEET_ID);
  let sheet = spreadsheet.getSheetByName('المدفوعات');
  
  if (!sheet) {
    sheet = spreadsheet.insertSheet('المدفوعات');
    // إضافة العناوين
    sheet.getRange(1, 1, 1, 6).setValues([[
      'رقم الطلب', 'اسم الملف', 'تاريخ الرفع', 'الحالة', 'المبلغ', 'ملاحظات'
    ]]);
  }
  
  return sheet;
}

/**
 * توليد رقم طلب فريد
 */
function generateOrderId() {
  const prefix = 'ORD-';
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.random().toString(36).substr(2, 3).toUpperCase();
  return prefix + timestamp + random;
}

/**
 * إنشاء استجابة موحدة
 */
function createResponse(success, message, data = null) {
  const response = {
    success: success,
    message: message,
    data: data,
    timestamp: new Date().toISOString()
  };
  
  return ContentService
    .createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * دالة اختبار النظام
 */
function testSystem() {
  console.log('اختبار النظام...');
  
  // اختبار إنشاء طلب
  const testOrder = {
    action: 'create_order',
    customerName: 'أحمد محمد',
    customerEmail: 'test@example.com',
    customerPhone: '+222 12 34 56 78',
    manuscriptTitle: 'كتاب اختبار',
    manuscriptAuthor: 'مؤلف اختبار',
    serviceType: 'تفريغ كامل',
    pages: 50,
    description: 'هذا طلب اختبار'
  };
  
  const result = createOrder(testOrder);
  console.log('نتيجة الاختبار:', result.getContent());
}

