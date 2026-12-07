const config = {
  globalBackground: 'https://i.gifer.com/xK.gif',

  locale: {
    language: 'en',
    customTranslations: null,
  },

  weather: {
    enabled: true,
    location: 'Blagoveshchensk, Russia',
    apiKey: '', // введите свой ключ OpenWeatherMap в Настройки → Погода
    scale: 'C',
  },

  // Настройки часов
  clock: {
    format: 'H:i', // H:i (24ч) или h:i A (12ч)
    iconColor: '#ea6962',
  },

  // Поисковые движки
  search: {
    engines: {
      g: ['https://google.com/search?q=', 'Google'],
      y: ['https://youtube.com/results?search_query=', 'Youtube'],
      r: ['https://reddit.com/search/?q=', 'Reddit'],
      w: ['https://en.wikipedia.org/wiki/', 'Wikipedia'],
    },
    defaultEngine: 'g',
  },

  // Быстрая ссылка (кнопка в статус-баре)
  fastlink: {
    enabled: true,
    url: 'https://chat.openai.com',
    icon: 'Sparkles',
  },

  // Настройки интерфейса
  interface: {
    openLastVisitedTab: true,
    glassEffect: 0,
    tabAnimation: 'fade',
  },

  // Тема оформления (пресет + шрифт)
  theme: {
    preset: 'default',
    font: 'Roboto',
  },

  // Пользовательский макет страницы (null = дефолтный вид)
  layout: null,

  // Вкладки
  tabs: [
    {
      id: 'social',
      name: 'social',
      flavour: '#7daea3', // Бирюзовый
      background_url: 'https://i.gifer.com/ZLnU.gif',
      categories: [
        {
          name: 'Social Media',
          links: [
            {
              name: 'WhatsApp',
              fullName: 'WhatsApp',
              url: 'https://web.whatsapp.com',
              icon: 'MessageCircle',
              iconColor: '#a9b665',
            },
            {
              name: 'tw',
              fullName: 'Twitter',
              url: 'https://twitter.com',
              icon: 'Twitter',
              iconColor: '#7daea3',
            },
            {
              name: 'rd',
              fullName: 'Reddit',
              url: 'https://reddit.com',
              icon: 'MessageSquare',
              iconColor: '#ea6962',
            },
            {
              name: 'yt',
              fullName: 'YouTube',
              url: 'https://youtube.com',
              icon: 'Youtube',
              iconColor: '#e78a4e',
            },
            {
              name: 'twitch',
              fullName: 'Twitch',
              url: 'https://twitch.tv',
              icon: 'Twitch',
              iconColor: '#d3869b',
            },
          ],
        },
        {
          name: 'Games',
          links: [
            {
              name: 'chess',
              fullName: 'Chess.com',
              url: 'https://chess.com',
              icon: 'Crown',
              iconColor: '#a9b665',
            },
            {
              name: 'monkey',
              fullName: 'Monkeytype',
              url: 'https://monkeytype.com',
              icon: 'Keyboard',
              iconColor: '#e78a4e',
            },
            {
              name: 'tetris',
              fullName: 'Tetris',
              url: 'https://tetris.com',
              icon: 'Gamepad2',
              iconColor: '#ea6962',
            },
          ],
        },
        {
          name: 'Video',
          links: [
            {
              name: 'disney+',
              fullName: 'Disney+',
              url: 'https://disneyplus.com',
              icon: 'Film',
              iconColor: '#7daea3',
            },
            {
              name: 'prime',
              fullName: 'Amazon Prime',
              url: 'https://primevideo.com',
              icon: 'Amazon',
              iconColor: '#7daea3',
            },
          ],
        },
      ],
    },
    {
      id: 'design',
      name: 'design',
      flavour: '#e78a4e', // Оранжевый
      background_url: 'https://i.gifer.com/Paw.gif',
      categories: [
        {
          name: 'inspiration',
          links: [
            {
              name: 'pinterest',
              fullName: 'Pinterest',
              url: 'https://pinterest.com',
              icon: 'Palette',
              iconColor: '#ea6962',
            },
            {
              name: 'artstation',
              fullName: 'ArtStation',
              url: 'https://artstation.com',
              icon: 'Brush',
              iconColor: '#7daea3',
            },
            {
              name: 'dribbble',
              fullName: 'Dribbble',
              url: 'https://dribbble.com',
              icon: 'Dribbble',
              iconColor: '#d3869b',
            },
          ],
        },
        {
          name: 'resources',
          links: [
            {
              name: 'figma',
              fullName: 'Figma',
              url: 'https://figma.com',
              icon: 'Figma',
              iconColor: '#d3869b',
            },
            {
              name: 'colorhunt',
              fullName: 'Color Hunt',
              url: 'https://colorhunt.co',
              icon: 'Palette',
              iconColor: '#ea6962',
            },
            {
              name: 'adobe',
              fullName: 'Adobe Color',
              url: 'https://color.adobe.com',
              icon: 'Eye',
              iconColor: '#7daea3',
            },
          ],
        },
      ],
    },
    {
      id: 'dev',
      name: 'dev',
      flavour: '#ea6962', // Красный
      background_url: 'https://i.gifer.com/cp.gif',
      categories: [
        {
          name: 'repositories',
          links: [
            {
              name: 'github',
              fullName: 'GitHub',
              url: 'https://github.com',
              icon: 'Github',
              iconColor: '#7daea3',
            },
            {
              name: 'gitlab',
              fullName: 'GitLab',
              url: 'https://gitlab.com',
              icon: 'Gitlab',
              iconColor: '#e78a4e',
            },
          ],
        },
        {
          name: 'resources',
          links: [
            {
              name: 'phind',
              fullName: 'Phind',
              url: 'https://phind.com',
              icon: 'Brain',
              iconColor: '#89b482',
            },
            {
              name: 'hacktricks',
              fullName: 'HackTricks',
              url: 'https://book.hacktricks.xyz',
              icon: 'BookOpen',
              iconColor: '#ea6962',
            },
            {
              name: 'vscode',
              fullName: 'VSCode',
              url: 'https://vscode.dev',
              icon: 'Code2',
              iconColor: '#7daea3',
            },
          ],
        },
      ],
    },
    {
      id: 'myself',
      name: 'myself',
      flavour: '#d3869b', // Розовый
      background_url: 'https://i.gifer.com/XOsX.gif',
      categories: [
        {
          name: 'mails',
          links: [
            {
              name: 'gmail',
              fullName: 'Gmail',
              url: 'https://mail.google.com',
              icon: 'Mail',
              iconColor: '#ea6962',
            },
          ],
        },
        {
          name: 'storage',
          links: [
            {
              name: 'drive',
              fullName: 'Google Drive',
              url: 'https://drive.google.com',
              icon: 'HardDrive',
              iconColor: '#e78a4e',
            },
            {
              name: 'dropbox',
              fullName: 'Dropbox',
              url: 'https://dropbox.com',
              icon: 'Box',
              iconColor: '#7daea3',
            },
          ],
        },
      ],
    },
  ],
};

export default config;