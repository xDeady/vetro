const hi = {
  app: { loading: 'कॉन्फ़िगरेशन लोड हो रहा है...', error: 'कॉन्फ़िगरेशन लोड करने में त्रुटि', settingsTooltip: 'सेटिंग्स (Ctrl+,)' },
  search: { placeholder: 'खोजें... (!g गूगल, !y यूट्यूब, !r रेडिट)', searchIn: '{name} में खोजें', clear: 'साफ़ करें' },
  statusBar: { tabHidden: '{name} (छुपा हुआ — Alt+{index})', tabHiddenActive: '{name} (छुपा हुआ)' },
  tabCard: { noLinks: 'कोई लिंक नहीं' },
  iconPicker: { search: 'आइकन खोजें...', showing: 'पहले {count} दिखाए जा रहे हैं — फ़िल्टर करने के लिए टाइप करें', noResults: 'कोई आइकन नहीं मिला' },
  settings: {
    title: 'सेटिंग्स',
    nav: { general: 'सामान्य', weather: 'मौसम', tabs: 'टैब', about: 'के बारे में' },
    buttons: { save: 'सहेजें', export: 'निर्यात', import: 'आयात', reset: 'रीसेट', upload: 'अपलोड', saved: 'सहेजा गया!', exported: 'निर्यात किया गया!', imported: 'आयात किया गया!' },
    general: {
      background: 'पृष्ठ पृष्ठभूमि', backgroundUrl: 'पृष्ठभूमि URL या फ़ाइल:',
      clock: 'घड़ी', clockFormat: 'समय प्रारूप:', clockFormat24: '24 घंटे (14:30)', clockFormat12: '12 घंटे (02:30 PM)', clockFormatSeconds: 'सेकंड के साथ (14:30:45)', clockColor: 'घड़ी आइकन रंग:',
      fastlink: 'त्वरित लिंक', fastlinkEnable: 'सक्षम करें', fastlinkUrl: 'URL:', fastlinkIcon: 'आइकन:',
      interface: 'इंटरफ़ेस', restoreTab: 'शुरुआत में अंतिम देखा गया टैब पुनर्स्थापित करें', glassEffect: 'ग्लास स्टाइल', glassEffectFrosted: 'फ्रॉस्टेड', glassEffectLiquid: 'लिक्विड',
    },
    language: { title: 'भाषा', select: 'इंटरफ़ेस भाषा:', custom: 'कस्टम (फ़ाइल अपलोड करें)', uploadFile: 'अनुवाद फ़ाइल (.json):', downloadTemplate: 'टेम्पलेट डाउनलोड करें', loaded: 'भाषा लोड हो गई!', error: 'अमान्य अनुवाद फ़ाइल' },
    weather: { title: 'मौसम', show: 'मौसम दिखाएं', city: 'शहर:', apiKey: 'OpenWeatherMap API कुंजी:', apiKeyHint: 'यहाँ से प्राप्त करें', scale: 'पैमाना:', celsius: 'सेल्सियस (°C)', fahrenheit: 'फ़ारेनहाइट (°F)' },
    tabsSection: {
      title: 'टैब', addTab: 'टैब जोड़ें', tabLabel: 'टैब {n}: {name}', name: 'नाम:', accentColor: 'एक्सेंट रंग:', background: 'पृष्ठभूमि (GIF / छवि):',
      deleteTab: 'टैब हटाएं', hideTab: 'टैब छुपाएं', showTab: 'टैब दिखाएं', hidden: 'छुपा हुआ',
      categories: 'श्रेणियाँ', addCategory: 'श्रेणी जोड़ें', categoryName: 'श्रेणी का नाम',
      addLink: 'लिंक जोड़ें', linkShortName: 'छोटा नाम', linkFullName: 'पूरा नाम', linkUrl: 'URL', linkColor: 'रंग',
    },
    about: { version: 'संस्करण {v}', aboutTitle: 'के बारे में', desc: 'xDeady द्वारा React, Vite और CSS Glassmorphism + Neumorphism के साथ बनाया गया। Tartarus और Dawn स्टार्टपेज से प्रेरित।', support: 'समर्थन', stack: 'तकनीकें' },
  },
};
export default hi;
