const fr = {
  app: { loading: 'Chargement de la configuration...', error: 'Erreur de chargement de la configuration', settingsTooltip: 'Paramètres (Ctrl+,)' },
  search: { placeholder: 'Rechercher... (!g google, !y youtube, !r reddit)', searchIn: 'Rechercher dans {name}', clear: 'Effacer' },
  statusBar: { tabHidden: '{name} (masqué — Alt+{index})', tabHiddenActive: '{name} (masqué)' },
  tabCard: { noLinks: 'Aucun lien' },
  iconPicker: { search: 'Rechercher des icônes...', showing: '{count} premiers affichés — tapez pour filtrer', noResults: 'Aucune icône trouvée' },
  settings: {
    title: 'Paramètres',
    nav: { general: 'Général', weather: 'Météo', tabs: 'Onglets', about: 'À propos' },
    buttons: { save: 'Enregistrer', export: 'Exporter', import: 'Importer', reset: 'Réinitialiser', upload: 'Téléverser', saved: 'Enregistré !', exported: 'Exporté !', imported: 'Importé !' },
    general: {
      background: 'Arrière-plan de la page', backgroundUrl: "URL ou fichier d'arrière-plan :",
      clock: 'Horloge', clockFormat: "Format de l'heure :", clockFormat24: '24h (14:30)', clockFormat12: '12h (02:30 PM)', clockFormatSeconds: 'Avec secondes (14:30:45)', clockColor: "Couleur de l'icône d'horloge :",
      fastlink: 'Lien rapide', fastlinkEnable: 'Activer', fastlinkUrl: 'URL :', fastlinkIcon: 'Icône :',
      interface: 'Interface', restoreTab: 'Restaurer le dernier onglet visité au démarrage', glassEffect: 'Style du verre', glassEffectFrosted: 'Givré', glassEffectLiquid: 'Liquide',
    },
    language: { title: 'Langue', select: "Langue de l'interface :", custom: 'Personnalisé (téléverser un fichier)', uploadFile: 'Fichier de traduction (.json) :', downloadTemplate: 'Télécharger le modèle', loaded: 'Langue chargée !', error: 'Fichier de traduction invalide' },
    weather: { title: 'Météo', show: 'Afficher la météo', city: 'Ville :', apiKey: 'Clé API OpenWeatherMap :', apiKeyHint: 'Obtenez-en une sur', scale: 'Échelle :', celsius: 'Celsius (°C)', fahrenheit: 'Fahrenheit (°F)' },
    tabsSection: {
      title: 'Onglets', addTab: 'Ajouter un onglet', tabLabel: 'Onglet {n} : {name}', name: 'Nom :', accentColor: "Couleur d'accent :", background: 'Arrière-plan (GIF / image) :',
      deleteTab: "Supprimer l'onglet", hideTab: "Masquer l'onglet", showTab: "Afficher l'onglet", hidden: 'masqué',
      categories: 'Catégories', addCategory: 'Ajouter une catégorie', categoryName: 'Nom de la catégorie',
      addLink: 'Ajouter un lien', linkShortName: 'Nom court', linkFullName: 'Nom complet', linkUrl: 'URL', linkColor: 'Couleur',
    },
    about: { version: 'Version {v}', aboutTitle: 'À propos', desc: 'Créé par xDeady avec React, Vite et CSS Glassmorphism + Neumorphism. Inspiré des pages de démarrage Tartarus et Dawn.', support: 'Soutien', stack: 'Technologies' },
  },
};
export default fr;
