const ar = {
  app: { loading: 'جارٍ تحميل الإعدادات...', error: 'فشل تحميل الإعدادات', settingsTooltip: 'الإعدادات (Ctrl+,)' },
  search: { placeholder: 'بحث... (!g جوجل, !y يوتيوب, !r ريديت)', searchIn: 'البحث في {name}', clear: 'مسح' },
  statusBar: { tabHidden: '{name} (مخفية — Alt+{index})', tabHiddenActive: '{name} (مخفية)' },
  tabCard: { noLinks: 'لا توجد روابط' },
  iconPicker: { search: 'البحث عن أيقونات...', showing: 'عرض أول {count} — اكتب للتصفية', noResults: 'لم يتم العثور على أيقونات' },
  settings: {
    title: 'الإعدادات',
    nav: { general: 'عام', weather: 'الطقس', tabs: 'التبويبات', about: 'حول' },
    buttons: { save: 'حفظ', export: 'تصدير', import: 'استيراد', reset: 'إعادة تعيين', upload: 'رفع', saved: 'تم الحفظ!', exported: 'تم التصدير!', imported: 'تم الاستيراد!' },
    general: {
      background: 'خلفية الصفحة', backgroundUrl: 'رابط الخلفية أو ملف:',
      clock: 'الساعة', clockFormat: 'تنسيق الوقت:', clockFormat24: '24 ساعة (14:30)', clockFormat12: '12 ساعة (02:30 PM)', clockFormatSeconds: 'مع الثواني (14:30:45)', clockColor: 'لون أيقونة الساعة:',
      fastlink: 'رابط سريع', fastlinkEnable: 'تفعيل', fastlinkUrl: 'الرابط:', fastlinkIcon: 'الأيقونة:',
      interface: 'الواجهة', restoreTab: 'استعادة آخر تبويب تمت زيارته عند التشغيل', glassEffect: 'نمط الزجاج', glassEffectFrosted: 'مصنفر', glassEffectLiquid: 'سائل',
    },
    language: { title: 'اللغة', select: 'لغة الواجهة:', custom: 'مخصص (رفع ملف)', uploadFile: 'ملف الترجمة (.json):', downloadTemplate: 'تنزيل القالب', loaded: 'تم تحميل اللغة!', error: 'ملف ترجمة غير صالح' },
    weather: { title: 'الطقس', show: 'عرض الطقس', city: 'المدينة:', apiKey: 'مفتاح OpenWeatherMap API:', apiKeyHint: 'احصل عليه من', scale: 'المقياس:', celsius: 'مئوية (°C)', fahrenheit: 'فهرنهايت (°F)' },
    tabsSection: {
      title: 'التبويبات', addTab: 'إضافة تبويب', tabLabel: 'تبويب {n}: {name}', name: 'الاسم:', accentColor: 'لون التمييز:', background: 'الخلفية (GIF / صورة):',
      deleteTab: 'حذف التبويب', hideTab: 'إخفاء التبويب', showTab: 'إظهار التبويب', hidden: 'مخفية',
      categories: 'الفئات', addCategory: 'إضافة فئة', categoryName: 'اسم الفئة',
      addLink: 'إضافة رابط', linkShortName: 'اسم قصير', linkFullName: 'الاسم الكامل', linkUrl: 'الرابط', linkColor: 'اللون',
    },
    about: { version: 'الإصدار {v}', aboutTitle: 'حول', desc: 'تم إنشاؤه بواسطة xDeady باستخدام React وVite وCSS Glassmorphism + Neumorphism. مستوحى من صفحات البداية Tartarus وDawn.', support: 'الدعم', stack: 'التقنيات' },
  },
};
export default ar;
