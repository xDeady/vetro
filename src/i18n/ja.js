const ja = {
  app: { loading: '設定を読み込み中...', error: '設定の読み込みに失敗しました', settingsTooltip: '設定 (Ctrl+,)' },
  search: { placeholder: '検索... (!g Google, !y YouTube, !r Reddit)', searchIn: '{name} で検索', clear: 'クリア' },
  statusBar: { tabHidden: '{name}（非表示 — Alt+{index}）', tabHiddenActive: '{name}（非表示）' },
  tabCard: { noLinks: 'リンクなし' },
  iconPicker: { search: 'アイコンを検索...', showing: '最初の {count} 件を表示 — 絞り込むには入力してください', noResults: 'アイコンが見つかりません' },
  settings: {
    title: '設定',
    nav: { general: '一般', weather: '天気', tabs: 'タブ', about: '概要' },
    buttons: { save: '保存', export: 'エクスポート', import: 'インポート', reset: 'リセット', upload: 'アップロード', saved: '保存しました！', exported: 'エクスポートしました！', imported: 'インポートしました！' },
    general: {
      background: 'ページ背景', backgroundUrl: '背景URLまたはファイル:',
      clock: '時計', clockFormat: '時刻形式:', clockFormat24: '24時間制 (14:30)', clockFormat12: '12時間制 (02:30 PM)', clockFormatSeconds: '秒表示あり (14:30:45)', clockColor: '時計アイコンの色:',
      fastlink: 'クイックリンク', fastlinkEnable: '有効にする', fastlinkUrl: 'URL:', fastlinkIcon: 'アイコン:',
      interface: 'インターフェース', restoreTab: '起動時に最後に開いたタブを復元する', glassEffect: 'ガラスのスタイル', glassEffectFrosted: 'すりガラス', glassEffectLiquid: '液体ガラス',
    },
    language: { title: '言語', select: 'インターフェース言語:', custom: 'カスタム（ファイルをアップロード）', uploadFile: '翻訳ファイル (.json):', downloadTemplate: 'テンプレートをダウンロード', loaded: '言語を読み込みました！', error: '無効な翻訳ファイルです' },
    weather: { title: '天気', show: '天気を表示', city: '都市:', apiKey: 'OpenWeatherMap APIキー:', apiKeyHint: '取得先:', scale: '単位:', celsius: '摂氏 (°C)', fahrenheit: '華氏 (°F)' },
    tabsSection: {
      title: 'タブ', addTab: 'タブを追加', tabLabel: 'タブ {n}: {name}', name: '名前:', accentColor: 'アクセントカラー:', background: '背景 (GIF / 画像):',
      deleteTab: 'タブを削除', hideTab: 'タブを非表示', showTab: 'タブを表示', hidden: '非表示',
      categories: 'カテゴリ', addCategory: 'カテゴリを追加', categoryName: 'カテゴリ名',
      addLink: 'リンクを追加', linkShortName: '短い名前', linkFullName: 'フルネーム', linkUrl: 'URL', linkColor: '色',
    },
    about: { version: 'バージョン {v}', aboutTitle: '概要', desc: 'xDeady が React、Vite、CSS Glassmorphism + Neumorphism を使用して制作。Tartarus および Dawn スタートページにインスパイアされています。', support: 'サポート', stack: '技術スタック' },
  },
};
export default ja;
