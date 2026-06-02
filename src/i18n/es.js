const es = {
  app: { loading: 'Cargando configuración...', error: 'Error al cargar la configuración', settingsTooltip: 'Ajustes (Ctrl+,)' },
  search: { placeholder: 'Buscar... (!g google, !y youtube, !r reddit)', searchIn: 'Buscar en {name}', clear: 'Limpiar' },
  statusBar: { tabHidden: '{name} (oculta — Alt+{index})', tabHiddenActive: '{name} (oculta)' },
  tabCard: { noLinks: 'Sin enlaces' },
  iconPicker: { search: 'Buscar iconos...', showing: 'Mostrando los primeros {count} — escribe para filtrar', noResults: 'No se encontraron iconos' },
  settings: {
    title: 'Ajustes',
    nav: { general: 'General', weather: 'Clima', tabs: 'Pestañas', about: 'Acerca de' },
    buttons: { save: 'Guardar', export: 'Exportar', import: 'Importar', reset: 'Restablecer', upload: 'Subir', saved: '¡Guardado!', exported: '¡Exportado!', imported: '¡Importado!' },
    general: {
      background: 'Fondo de página', backgroundUrl: 'URL o archivo de fondo:',
      clock: 'Reloj', clockFormat: 'Formato de hora:', clockFormat24: '24h (14:30)', clockFormat12: '12h (02:30 PM)', clockFormatSeconds: 'Con segundos (14:30:45)', clockColor: 'Color del icono del reloj:',
      fastlink: 'Enlace rápido', fastlinkEnable: 'Activar', fastlinkUrl: 'URL:', fastlinkIcon: 'Icono:',
      interface: 'Interfaz', restoreTab: 'Restaurar última pestaña visitada al iniciar', glassEffect: 'Estilo de vidrio', glassEffectFrosted: 'Esmerilado', glassEffectLiquid: 'Líquido',
    },
    language: { title: 'Idioma', select: 'Idioma de la interfaz:', custom: 'Personalizado (subir archivo)', uploadFile: 'Archivo de traducción (.json):', downloadTemplate: 'Descargar plantilla', loaded: '¡Idioma cargado!', error: 'Archivo de traducción inválido' },
    weather: { title: 'Clima', show: 'Mostrar clima', city: 'Ciudad:', apiKey: 'Clave API de OpenWeatherMap:', apiKeyHint: 'Obtén una en', scale: 'Escala:', celsius: 'Celsius (°C)', fahrenheit: 'Fahrenheit (°F)' },
    tabsSection: {
      title: 'Pestañas', addTab: 'Agregar pestaña', tabLabel: 'Pestaña {n}: {name}', name: 'Nombre:', accentColor: 'Color de acento:', background: 'Fondo (GIF / imagen):',
      deleteTab: 'Eliminar pestaña', hideTab: 'Ocultar pestaña', showTab: 'Mostrar pestaña', hidden: 'oculta',
      categories: 'Categorías', addCategory: 'Agregar categoría', categoryName: 'Nombre de categoría',
      addLink: 'Agregar enlace', linkShortName: 'Nombre corto', linkFullName: 'Nombre completo', linkUrl: 'URL', linkColor: 'Color',
    },
    about: { version: 'Versión {v}', aboutTitle: 'Acerca de', desc: 'Creado por xDeady con React, Vite y CSS Glassmorphism + Neumorphism. Inspirado en las páginas de inicio Tartarus y Dawn.', support: 'Apoyo', stack: 'Tecnologías' },
  },
};
export default es;
