export const LANGUAGES = ['ru', 'en']
export const LANGUAGE_NAMES = {
  ru: 'Русский',
  en: 'English',
}
export const LANGUAGE_STORAGE_KEY = 'multistream:language'

const messages = {
  ru: {
    'app.title': 'Multistream — Twitch и Kick на одном экране',
    'app.description':
      'Добавляйте каналы Twitch и Kick и смотрите несколько стримов одновременно. Без аккаунта, всё хранится в браузере.',

    'storage.available': 'Сохраняется локально',
    'storage.unavailable': 'Не сохраняется',
    'storage.availableTitle':
      'Список стримов хранится в localStorage этого браузера',
    'storage.unavailableTitle': 'Браузер не разрешил доступ к localStorage',

    'language.label': 'Язык интерфейса',

    'clear.label': 'Очистить',
    'clear.aria': 'Очистить все стримы',
    'clear.confirm':
      'Удалить все стримы из сетки? Настройки раскладки останутся.',

    'transfer.openLabel': 'Код',
    'transfer.openAria': 'Экспорт и импорт конфигурации',
    'transfer.title': 'Экспорт и импорт',
    'transfer.subtitle':
      'Перенесите сетку и настройки на другое устройство с помощью кода.',
    'transfer.exportTitle': 'Ваш код',
    'transfer.exportHint':
      'Скопируйте код. В нём сохранены стримы, их порядок, звук, раскладка, верхняя панель и язык.',
    'transfer.exportAria': 'Код конфигурации для экспорта',
    'transfer.copy': 'Скопировать',
    'transfer.copied': 'Скопировано',
    'transfer.copiedHint': 'Код скопирован в буфер обмена.',
    'transfer.copyFailed':
      'Не удалось скопировать. Выделите код и скопируйте вручную.',
    'transfer.importTitle': 'Вставьте код',
    'transfer.importHint':
      'Импорт заменит текущую сетку, раскладку, верхнюю панель и язык.',
    'transfer.importPlaceholder': 'Вставьте код сюда',
    'transfer.importAria': 'Код конфигурации для импорта',
    'transfer.import': 'Импортировать',
    'transfer.imported': 'Готово. В сетке: {count}.',
    'transfer.errorEmpty': 'Вставьте код.',
    'transfer.errorInvalid':
      'Не удалось прочитать код. Проверьте, что он скопирован целиком.',
    'transfer.errorVersion':
      'Код создан в более новой версии приложения. Обновите страницу.',
    'transfer.confirm':
      'Импортировать эту конфигурацию? Текущая сетка, раскладка, верхняя панель и язык будут заменены.',
    'transfer.close': 'Закрыть',

    'hero.eyebrow': 'Ваш мультиэкран для стримов',
    'hero.title1': 'Все стримы.',
    'hero.title2': 'Один экран.',
    'hero.lead':
      'Добавляйте каналы Twitch и Kick по ссылке или имени, смотрите их параллельно и переключайте раскладку под себя.',
    'hero.feature1': 'Без аккаунта и регистрации',
    'hero.feature2': 'Данные только в вашем браузере',
    'hero.feature3': 'До четырёх колонок',

    'section.title': 'Ваша сетка',
    'count.empty': 'пока пусто',
    'count.one': '{count} стрим',
    'count.few': '{count} стрима',
    'count.many': '{count} стримов',
    'count.other': '{count} стрима',

    'layout.label': 'Колонки',
    'layout.groupAria': 'Количество колонок',
    'layout.auto': 'Авто',
    'layout.autoAria': 'Автоматическая раскладка',
    'layout.oneColumn': '1 колонка',
    'layout.manyColumns': '{count} колонки',

    'grid.note':
      'Плееры запускаются без звука. Включите его на нужной карточке.',
    'grid.reorder':
      'Перетащите карточку за ручку, чтобы изменить порядок.',

    'empty.title': 'Здесь появятся ваши стримы',
    'empty.text':
      'Добавьте канал Twitch или Kick в поле выше. Можно смешивать платформы и смотреть всё параллельно.',
    'empty.textHidden':
      'Откройте форму добавления, чтобы добавить первый канал.',

    'panel.hide': 'Скрыть панель',
    'panel.hideShort': 'Скрыть',
    'panel.show': 'Добавить стрим',
    'panel.showShort': 'Добавить',
    'panel.hideAria': 'Скрыть верхнюю панель с добавлением стримов',
    'panel.showAria': 'Показать верхнюю панель с добавлением стримов',

    'form.title': 'Добавить стрим',
    'form.subtitle': 'Ссылка или имя канала',
    'form.platformGroupAria': 'Платформа для имени канала',
    'form.inputLabel': 'Канал или ссылка на стрим',
    'form.hint': 'Вставьте ссылку с {host} или введите имя канала.',
    'form.noAccount': 'Без аккаунта',
    'form.submit': 'Добавить',
    'form.duplicate': 'Канал {channel} уже есть в сетке.',

    'error.empty': 'Введите название канала или ссылку.',
    'error.invalidUrl':
      'Не получилось разобрать ссылку. Проверьте адрес.',
    'error.unsupported': 'Поддерживаются только ссылки Twitch и Kick.',
    'error.missingChannel': 'В ссылке не найден канал.',
    'error.reserved': 'Нужна ссылка на канал, а не на раздел сайта.',
    'error.invalidChannel':
      'Имя канала может содержать только латиницу, цифры и подчёркивание.',

    'card.soundOn': 'Включить звук',
    'card.soundOff': 'Выключить звук',
    'card.reload': 'Перезагрузить плеер',
    'card.open': 'Открыть {channel} на {platform}',
    'card.openTitle': 'Открыть на {platform}',
    'card.remove': 'Удалить {channel}',
    'card.removeTitle': 'Удалить стрим',
    'card.connecting': 'Подключаем плеер',
    'card.playerTitle': 'Стрим {channel} на {platform}',
    'card.drag': 'Перетащить {channel}, чтобы изменить порядок',
    'card.theaterEnter': 'Открыть в театральном режиме',
    'card.theaterExit': 'Выйти из театрального режима (Esc)',
    'theater.dialog': 'Театральный режим: {channel}',
    'theater.exitShort': 'Выйти',

    'reorder.instructions':
      'Чтобы изменить порядок, нажмите пробел на ручке перетаскивания, переместите карточку стрелками и снова нажмите пробел, чтобы закрепить.',
    'reorder.pickedUp': 'Взяли {channel}.',
    'reorder.moved': '{channel}: позиция {position} из {total}.',
    'reorder.dropped': '{channel} закреплён на позиции {position} из {total}.',
    'reorder.cancelled': 'Перемещение {channel} отменено.',
  },
  en: {
    'app.title': 'Multistream — Twitch and Kick on one screen',
    'app.description':
      'Add Twitch and Kick channels and watch multiple streams at once. No account needed, everything stays in your browser.',

    'storage.available': 'Saved locally',
    'storage.unavailable': 'Not saved',
    'storage.availableTitle':
      "The stream list is stored in this browser's localStorage",
    'storage.unavailableTitle': 'This browser blocked access to localStorage',

    'language.label': 'Interface language',

    'clear.label': 'Clear',
    'clear.aria': 'Remove all streams',
    'clear.confirm':
      'Remove all streams from the grid? Your layout settings will stay.',

    'transfer.openLabel': 'Code',
    'transfer.openAria': 'Export and import configuration',
    'transfer.title': 'Export and import',
    'transfer.subtitle':
      'Move your grid and settings to another device with a code.',
    'transfer.exportTitle': 'Your code',
    'transfer.exportHint':
      'Copy the code. It keeps your streams, their order, sound, layout, top panel, and language.',
    'transfer.exportAria': 'Configuration code to export',
    'transfer.copy': 'Copy',
    'transfer.copied': 'Copied',
    'transfer.copiedHint': 'Code copied to the clipboard.',
    'transfer.copyFailed': "Couldn't copy. Select the code and copy it manually.",
    'transfer.importTitle': 'Paste a code',
    'transfer.importHint':
      'Importing replaces your current grid, layout, top panel, and language.',
    'transfer.importPlaceholder': 'Paste the code here',
    'transfer.importAria': 'Configuration code to import',
    'transfer.import': 'Import',
    'transfer.imported': 'Done. Your grid: {count}.',
    'transfer.errorEmpty': 'Paste a code.',
    'transfer.errorInvalid':
      "Couldn't read that code. Check that it was copied completely.",
    'transfer.errorVersion':
      'This code comes from a newer app version. Reload the page.',
    'transfer.confirm':
      'Import this configuration? Your current grid, layout, top panel, and language will be replaced.',
    'transfer.close': 'Close',

    'hero.eyebrow': 'Your multi-stream screen',
    'hero.title1': 'Every stream.',
    'hero.title2': 'One screen.',
    'hero.lead':
      'Add Twitch and Kick channels by link or name, watch them side by side, and choose the layout that works for you.',
    'hero.feature1': 'No account or sign-up',
    'hero.feature2': 'Everything stays in your browser',
    'hero.feature3': 'Up to four columns',

    'section.title': 'Your grid',
    'count.empty': 'empty for now',
    'count.one': '{count} stream',
    'count.few': '{count} streams',
    'count.many': '{count} streams',
    'count.other': '{count} streams',

    'layout.label': 'Columns',
    'layout.groupAria': 'Number of columns',
    'layout.auto': 'Auto',
    'layout.autoAria': 'Automatic layout',
    'layout.oneColumn': '1 column',
    'layout.manyColumns': '{count} columns',

    'grid.note':
      'Players start muted. Turn on sound on the stream you want to hear.',
    'grid.reorder': 'Drag a card by its handle to reorder.',

    'empty.title': 'Your streams will appear here',
    'empty.text':
      'Add a Twitch or Kick channel above. Mix platforms and watch everything at once.',
    'empty.textHidden':
      'Open the add-stream form to add your first channel.',

    'panel.hide': 'Hide panel',
    'panel.hideShort': 'Hide',
    'panel.show': 'Add stream',
    'panel.showShort': 'Add',
    'panel.hideAria': 'Hide the add-stream panel',
    'panel.showAria': 'Show the add-stream panel',

    'form.title': 'Add a stream',
    'form.subtitle': 'Link or channel name',
    'form.platformGroupAria': 'Platform for a channel name',
    'form.inputLabel': 'Channel or stream link',
    'form.hint': 'Paste a {host} link or enter a channel name.',
    'form.noAccount': 'No account',
    'form.submit': 'Add',
    'form.duplicate': 'Channel {channel} is already in the grid.',

    'error.empty': 'Enter a channel name or link.',
    'error.invalidUrl': "Couldn't parse that link. Check the URL.",
    'error.unsupported': 'Only Twitch and Kick links are supported.',
    'error.missingChannel': 'No channel found in this link.',
    'error.reserved': 'Use a channel link, not a site section.',
    'error.invalidChannel':
      'A channel name can only contain letters, numbers, and underscores.',

    'card.soundOn': 'Turn sound on',
    'card.soundOff': 'Turn sound off',
    'card.reload': 'Reload player',
    'card.open': 'Open {channel} on {platform}',
    'card.openTitle': 'Open on {platform}',
    'card.remove': 'Remove {channel}',
    'card.removeTitle': 'Remove stream',
    'card.connecting': 'Connecting player',
    'card.playerTitle': 'Stream {channel} on {platform}',
    'card.drag': 'Drag {channel} to reorder',
    'card.theaterEnter': 'Open in theater mode',
    'card.theaterExit': 'Exit theater mode (Esc)',
    'theater.dialog': 'Theater mode: {channel}',
    'theater.exitShort': 'Exit',

    'reorder.instructions':
      'To reorder, press space on the drag handle, move the card with the arrow keys, and press space again to drop it.',
    'reorder.pickedUp': 'Picked up {channel}.',
    'reorder.moved': '{channel}: position {position} of {total}.',
    'reorder.dropped': '{channel} dropped at position {position} of {total}.',
    'reorder.cancelled': 'Reordering {channel} cancelled.',
  },
}

function interpolate(template, values) {
  if (!values) return template

  return template.replace(/\{(\w+)\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(values, key)
      ? String(values[key])
      : match,
  )
}

export function createTranslator(language) {
  const catalog = messages[language] ?? messages.en
  const fallback = messages.en

  return function translate(key, values) {
    const template = catalog[key] ?? fallback[key] ?? key
    return interpolate(template, values)
  }
}

export function getLanguageName(language) {
  return LANGUAGE_NAMES[language] ?? LANGUAGE_NAMES.en
}

export function formatStreamCount(language, count) {
  const form = new Intl.PluralRules(
    language === 'ru' ? 'ru-RU' : 'en-US',
  ).select(count)
  const translate = createTranslator(language)
  return translate(`count.${form}`, { count })
}

export function detectLanguage() {
  if (typeof navigator === 'undefined') return 'en'

  const candidates = [
    navigator.language,
    ...(Array.isArray(navigator.languages) ? navigator.languages : []),
  ]

  for (const candidate of candidates) {
    const code = String(candidate ?? '')
      .toLowerCase()
      .split('-')[0]

    if (LANGUAGES.includes(code)) return code
  }

  return 'en'
}

export function loadLanguage() {
  if (typeof window === 'undefined') return 'en'

  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
    if (LANGUAGES.includes(stored)) return stored
  } catch {
    // Fall through to browser detection when storage is unavailable.
  }

  return detectLanguage()
}

export function saveLanguage(language) {
  if (typeof window === 'undefined') return false

  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
    return true
  } catch {
    return false
  }
}
