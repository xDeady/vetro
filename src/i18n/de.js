const de = {
  app: { loading: 'Konfiguration wird geladen...', error: 'Fehler beim Laden der Konfiguration', settingsTooltip: 'Einstellungen (Ctrl+,)' },
  search: { placeholder: 'Suchen... (!g Google, !y YouTube, !r Reddit)', searchIn: 'In {name} suchen', clear: 'Löschen' },
  statusBar: { tabHidden: '{name} (ausgeblendet — Alt+{index})', tabHiddenActive: '{name} (ausgeblendet)' },
  tabCard: { noLinks: 'Keine Links' },
  iconPicker: { search: 'Icons suchen...', showing: 'Erste {count} angezeigt — tippen zum Filtern', noResults: 'Keine Icons gefunden' },
  settings: {
    title: 'Einstellungen',
    nav: { general: 'Allgemein', weather: 'Wetter', tabs: 'Tabs', about: 'Über' },
    buttons: { save: 'Speichern', export: 'Exportieren', import: 'Importieren', reset: 'Zurücksetzen', upload: 'Hochladen', saved: 'Gespeichert!', exported: 'Exportiert!', imported: 'Importiert!' },
    general: {
      background: 'Seitenhintergrund', backgroundUrl: 'Hintergrund-URL oder Datei:',
      clock: 'Uhr', clockFormat: 'Zeitformat:', clockFormat24: '24h (14:30)', clockFormat12: '12h (02:30 PM)', clockFormatSeconds: 'Mit Sekunden (14:30:45)', clockColor: 'Farbe des Uhr-Icons:',
      fastlink: 'Schnelllink', fastlinkEnable: 'Aktivieren', fastlinkUrl: 'URL:', fastlinkIcon: 'Icon:',
      interface: 'Oberfläche', restoreTab: 'Letzten besuchten Tab beim Start wiederherstellen', glassEffect: 'Glas-Stil', glassEffectFrosted: 'Mattiert', glassEffectLiquid: 'Flüssig',
    },
    language: { title: 'Sprache', select: 'Oberflächensprache:', custom: 'Benutzerdefiniert (Datei hochladen)', uploadFile: 'Übersetzungsdatei (.json):', downloadTemplate: 'Vorlage herunterladen', loaded: 'Sprache geladen!', error: 'Ungültige Übersetzungsdatei' },
    weather: { title: 'Wetter', show: 'Wetter anzeigen', city: 'Stadt:', apiKey: 'OpenWeatherMap API-Schlüssel:', apiKeyHint: 'Erhalten bei', scale: 'Skala:', celsius: 'Celsius (°C)', fahrenheit: 'Fahrenheit (°F)' },
    tabsSection: {
      title: 'Tabs', addTab: 'Tab hinzufügen', tabLabel: 'Tab {n}: {name}', name: 'Name:', accentColor: 'Akzentfarbe:', background: 'Hintergrund (GIF / Bild):',
      deleteTab: 'Tab löschen', hideTab: 'Tab ausblenden', showTab: 'Tab einblenden', hidden: 'ausgeblendet',
      categories: 'Kategorien', addCategory: 'Kategorie hinzufügen', categoryName: 'Kategoriename',
      addLink: 'Link hinzufügen', linkShortName: 'Kurzname', linkFullName: 'Vollständiger Name', linkUrl: 'URL', linkColor: 'Farbe',
    },
    about: { version: 'Version {v}', aboutTitle: 'Über', desc: 'Erstellt von xDeady mit React, Vite und CSS Glassmorphism + Neumorphism. Inspiriert von den Startseiten Tartarus und Dawn.', support: 'Unterstützung', stack: 'Technologien' },
  },
};
export default de;
