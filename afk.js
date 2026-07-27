const mineflayer = require('mineflayer');

// --- إعدادات البوت والحساب ---
const config = {
    host: 'IP_SERVER_HERE',      // ضع آيبي السيرفر هنا
    port: 25565,                 // منفذ السيرفر (الافتراضي 25565)
    username: 'BotUsername',     // اسم حسابك/البوت
    password: 'YourPassword123', // كلمة المرور الخاصة بالحساب
    version: false,              // يكتشف النسخة تلقائياً، أو حددها مثل "1.20.1"
    guiSlotToClick: 13,          // رقم الخانة (Slot) المراد الضغط عليها في الشاشة المخصصة
};

function createBot() {
    const bot = mineflayer.createBot({
        host: config.host,
        port: config.port,
        username: config.username,
        version: config.version
    });

    // 1. التعامل مع الشات وتسجيل الدخول التلقائي
    bot.on('messagestr', (message) => {
        console.log(`[Chat]: ${message}`);

        // اكتشاف طلب تسجيل الدخول وإرسال الباسورد
        if (message.includes('/login') || message.includes('register') || message.includes('تسجيل الدخول')) {
            console.log('=> جاري إرسال كلمة المرور...');
            bot.chat(`/login ${config.password}`);
        }
    });

    // 2. التعامل مع الـ Custom Screen / GUI عند فتحها
    bot.on('windowOpen', async (window) => {
        console.log(`[GUI]: تم فتح شاشة مخصصة بعنوان: "${window.title}"`);
        
        // الانتظار ثانية واحدة للتأكد من تحميل عناصر الشاشة
        await new Promise(resolve => setTimeout(resolve, 1000));

        try {
            // النقر على السلوت المحدد في الإعدادات
            await bot.clickWindow(config.guiSlotToClick, 0, 0);
            console.log(`=> تم الضغط بنجاح على السلوت رقم (${config.guiSlotToClick})`);
        } catch (err) {
            console.error('حدث خطأ أثناء الضغط على الشاشة:', err);
        }
    });

    // 3. نظام منع الـ AFK Kick (تحريك الشخصية بشكل دوري)
    bot.on('spawn', () => {
        console.log('=> دخل البوت إلى العالم بنجاح، تم تفعيل نظام الـ Anti-AFK.');
        
        setInterval(() => {
            // القفز والالتفاف عشوائياً كل 15 ثانية
            bot.setControlState('jump', true);
            setTimeout(() => bot.setControlState('jump', false), 500);

            bot.look(bot.entity.yaw + 0.5, bot.entity.pitch, true);
        }, 15000);
    });

    // إعادة الاتصال التلقائي في حال الفصل (Disconnect)
    bot.on('end', (reason) => {
        console.log(`انقطع الاتصال بسبب: ${reason}. جاري إعادة المحاولة خلال 10 ثوانٍ...`);
        setTimeout(createBot, 10000);
    });

    bot.on('error', (err) => {
        console.error('خطأ في البوت:', err);
    });
}

// تشغيل البوت
createBot();