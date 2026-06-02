const pt = {
  app: { loading: 'Carregando configuração...', error: 'Erro ao carregar configuração', settingsTooltip: 'Configurações (Ctrl+,)' },
  search: { placeholder: 'Pesquisar... (!g google, !y youtube, !r reddit)', searchIn: 'Pesquisar em {name}', clear: 'Limpar' },
  statusBar: { tabHidden: '{name} (oculta — Alt+{index})', tabHiddenActive: '{name} (oculta)' },
  tabCard: { noLinks: 'Sem links' },
  iconPicker: { search: 'Buscar ícones...', showing: 'Mostrando os primeiros {count} — digite para filtrar', noResults: 'Nenhum ícone encontrado' },
  settings: {
    title: 'Configurações',
    nav: { general: 'Geral', weather: 'Clima', tabs: 'Abas', about: 'Sobre' },
    buttons: { save: 'Salvar', export: 'Exportar', import: 'Importar', reset: 'Redefinir', upload: 'Enviar', saved: 'Salvo!', exported: 'Exportado!', imported: 'Importado!' },
    general: {
      background: 'Plano de fundo', backgroundUrl: 'URL ou arquivo de fundo:',
      clock: 'Relógio', clockFormat: 'Formato de hora:', clockFormat24: '24h (14:30)', clockFormat12: '12h (02:30 PM)', clockFormatSeconds: 'Com segundos (14:30:45)', clockColor: 'Cor do ícone do relógio:',
      fastlink: 'Link rápido', fastlinkEnable: 'Ativar', fastlinkUrl: 'URL:', fastlinkIcon: 'Ícone:',
      interface: 'Interface', restoreTab: 'Restaurar última aba visitada ao iniciar', glassEffect: 'Estilo de vidro', glassEffectFrosted: 'Fosco', glassEffectLiquid: 'Líquido',
    },
    language: { title: 'Idioma', select: 'Idioma da interface:', custom: 'Personalizado (enviar arquivo)', uploadFile: 'Arquivo de tradução (.json):', downloadTemplate: 'Baixar modelo', loaded: 'Idioma carregado!', error: 'Arquivo de tradução inválido' },
    weather: { title: 'Clima', show: 'Mostrar clima', city: 'Cidade:', apiKey: 'Chave API OpenWeatherMap:', apiKeyHint: 'Obtenha em', scale: 'Escala:', celsius: 'Celsius (°C)', fahrenheit: 'Fahrenheit (°F)' },
    tabsSection: {
      title: 'Abas', addTab: 'Adicionar aba', tabLabel: 'Aba {n}: {name}', name: 'Nome:', accentColor: 'Cor de destaque:', background: 'Plano de fundo (GIF / imagem):',
      deleteTab: 'Excluir aba', hideTab: 'Ocultar aba', showTab: 'Mostrar aba', hidden: 'oculta',
      categories: 'Categorias', addCategory: 'Adicionar categoria', categoryName: 'Nome da categoria',
      addLink: 'Adicionar link', linkShortName: 'Nome curto', linkFullName: 'Nome completo', linkUrl: 'URL', linkColor: 'Cor',
    },
    about: { version: 'Versão {v}', aboutTitle: 'Sobre', desc: 'Criado por xDeady com React, Vite e CSS Glassmorphism + Neumorphism. Inspirado nas páginas iniciais Tartarus e Dawn.', support: 'Apoio', stack: 'Tecnologias' },
  },
};
export default pt;
