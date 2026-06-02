const zh = {
  app: { loading: '加载配置中...', error: '配置加载失败', settingsTooltip: '设置 (Ctrl+,)' },
  search: { placeholder: '搜索... (!g 谷歌, !y YouTube, !r Reddit)', searchIn: '在 {name} 中搜索', clear: '清除' },
  statusBar: { tabHidden: '{name}（已隐藏 — Alt+{index}）', tabHiddenActive: '{name}（已隐藏）' },
  tabCard: { noLinks: '暂无链接' },
  iconPicker: { search: '搜索图标...', showing: '显示前 {count} 个 — 输入以筛选', noResults: '未找到图标' },
  settings: {
    title: '设置',
    nav: { general: '常规', weather: '天气', tabs: '标签页', about: '关于' },
    buttons: { save: '保存', export: '导出', import: '导入', reset: '重置', upload: '上传', saved: '已保存！', exported: '已导出！', imported: '已导入！' },
    general: {
      background: '页面背景', backgroundUrl: '背景 URL 或文件：',
      clock: '时钟', clockFormat: '时间格式：', clockFormat24: '24小时制 (14:30)', clockFormat12: '12小时制 (02:30 PM)', clockFormatSeconds: '显示秒数 (14:30:45)', clockColor: '时钟图标颜色：',
      fastlink: '快速链接', fastlinkEnable: '启用', fastlinkUrl: '网址：', fastlinkIcon: '图标：',
      interface: '界面', restoreTab: '启动时恢复上次访问的标签页', glassEffect: '玻璃风格', glassEffectFrosted: '磨砂', glassEffectLiquid: '液态',
    },
    language: { title: '语言', select: '界面语言：', custom: '自定义（上传文件）', uploadFile: '翻译文件 (.json)：', downloadTemplate: '下载模板', loaded: '语言已加载！', error: '无效的翻译文件' },
    weather: { title: '天气', show: '显示天气', city: '城市：', apiKey: 'OpenWeatherMap API 密钥：', apiKeyHint: '获取请访问', scale: '温标：', celsius: '摄氏度 (°C)', fahrenheit: '华氏度 (°F)' },
    tabsSection: {
      title: '标签页', addTab: '添加标签页', tabLabel: '标签页 {n}：{name}', name: '名称：', accentColor: '强调色：', background: '背景（GIF / 图片）：',
      deleteTab: '删除标签页', hideTab: '隐藏标签页', showTab: '显示标签页', hidden: '已隐藏',
      categories: '分类', addCategory: '添加分类', categoryName: '分类名称',
      addLink: '添加链接', linkShortName: '短名称', linkFullName: '完整名称', linkUrl: '网址', linkColor: '颜色',
    },
    about: { version: '版本 {v}', aboutTitle: '关于', desc: '由 xDeady 使用 React、Vite 和 CSS Glassmorphism + Neumorphism 构建。灵感来自 Tartarus 和 Dawn 起始页。', support: '支持', stack: '技术栈' },
  },
};
export default zh;
