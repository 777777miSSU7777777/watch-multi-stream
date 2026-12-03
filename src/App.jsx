import { useEffect, useState } from 'react'
import { AddStreamForm } from './components/AddStreamForm'
import { StreamCard } from './components/StreamCard'
import {
  KickIcon,
  LockIcon,
  TrashIcon,
  TwitchIcon,
  VolumeOffIcon,
} from './components/Icons'
import {
  createStream,
  loadState,
  pluralizeStreams,
  resolveColumns,
  sameStream,
  saveState,
} from './lib/streams'

const LAYOUT_OPTIONS = [
  { value: 'auto', label: 'Авто' },
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  { value: '3', label: '3' },
  { value: '4', label: '4' },
]

function EmptyState() {
  return (
    <div className="empty-state">
      <div className="empty-visual" aria-hidden="true">
        <span className="empty-visual__screen empty-visual__screen--back" />
        <span className="empty-visual__screen empty-visual__screen--middle" />
        <span className="empty-visual__screen empty-visual__screen--front">
          <span className="empty-visual__play" />
        </span>
      </div>

      <h2>Здесь появятся ваши стримы</h2>
      <p>
        Добавьте канал Twitch или Kick в поле выше. Можно смешивать платформы
        и смотреть всё параллельно.
      </p>

      <div className="empty-platforms" aria-hidden="true">
        <span className="platform-chip platform-chip--twitch">
          <TwitchIcon />
          Twitch
        </span>
        <span className="platform-chip platform-chip--kick">
          <KickIcon />
          Kick
        </span>
      </div>
    </div>
  )
}

export default function App() {
  const [state, setState] = useState(loadState)
  const [storageAvailable, setStorageAvailable] = useState(true)

  const { streams, layout } = state
  const columns = resolveColumns(layout, streams.length)
  const parentHost =
    typeof window !== 'undefined' ? window.location.hostname : ''

  useEffect(() => {
    setStorageAvailable(saveState(state))
  }, [state])

  useEffect(() => {
    document.title = streams.length
      ? `${pluralizeStreams(streams.length)} · Multistream`
      : 'Multistream — Twitch и Kick на одном экране'
  }, [streams.length])

  function handleAdd(parsed) {
    setState((current) => {
      if (current.streams.some((stream) => sameStream(stream, parsed))) {
        return current
      }

      return {
        ...current,
        streams: [
          ...current.streams,
          createStream(parsed.platform, parsed.channel),
        ],
      }
    })
  }

  function handleRemove(id) {
    setState((current) => ({
      ...current,
      streams: current.streams.filter((stream) => stream.id !== id),
    }))
  }

  function handleClear() {
    if (!streams.length) return

    const confirmed = window.confirm(
      'Удалить все стримы из сетки? Настройки раскладки останутся.',
    )
    if (!confirmed) return

    setState((current) => ({ ...current, streams: [] }))
  }

  function handleLayoutChange(nextLayout) {
    setState((current) => ({ ...current, layout: nextLayout }))
  }

  return (
    <div className={`app${streams.length > 0 ? ' app--has-streams' : ''}`}>
      <header className="topbar">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true">
            <span className="brand__pane brand__pane--twitch" />
            <span className="brand__pane brand__pane--kick" />
          </span>
          <span className="brand__copy">
            <span className="brand__name">multistream</span>
            <span className="brand__tagline">twitch + kick</span>
          </span>
        </div>

        <div className="topbar__actions">
          <span
            className={`storage-badge${
              storageAvailable ? '' : ' storage-badge--error'
            }`}
            title={
              storageAvailable
                ? 'Список стримов хранится в localStorage этого браузера'
                : 'Браузер не разрешил доступ к localStorage'
            }
          >
            <LockIcon className="storage-badge__icon" />
            <span className="storage-badge__text storage-badge__text--wide">
              {storageAvailable ? 'Сохраняется локально' : 'Не сохраняется'}
            </span>
            <span className="storage-badge__text storage-badge__text--compact">
              {storageAvailable ? 'Локально' : 'Ошибка'}
            </span>
          </span>

          {streams.length > 0 && (
            <button
              className="button button--ghost button--small"
              type="button"
              onClick={handleClear}
              aria-label="Очистить все стримы"
              title="Очистить все стримы"
            >
              <TrashIcon className="button__icon" />
              <span className="button__label">Очистить</span>
            </button>
          )}
        </div>
      </header>

      <main className="main">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__copy">
            <p className="eyebrow">
              <span className="eyebrow__dot" />
              Ваш мультиэкран для стримов
            </p>

            <h1 id="hero-title">
              Все стримы.
              <br />
              <span>Один экран.</span>
            </h1>

            <p className="hero__lead">
              Добавляйте каналы Twitch и Kick по ссылке или имени, смотрите их
              параллельно и переключайте раскладку под себя.
            </p>

            <ul className="feature-list">
              <li>Без аккаунта и регистрации</li>
              <li>Данные только в вашем браузере</li>
              <li>До четырёх колонок</li>
            </ul>
          </div>

          <AddStreamForm streams={streams} onAdd={handleAdd} />
        </section>

        <section className="streams-section" aria-labelledby="streams-title">
          <div className="section-head">
            <div className="section-head__title">
              <h2 id="streams-title">Ваша сетка</h2>
              <span className="count-pill" aria-live="polite">
                {streams.length
                  ? pluralizeStreams(streams.length)
                  : 'пока пусто'}
              </span>
            </div>

            {streams.length > 0 && (
              <div className="layout-control">
                <span className="layout-control__label">Колонки</span>
                <div
                  className="layout-switch"
                  role="group"
                  aria-label="Количество колонок"
                >
                  {LAYOUT_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={`layout-switch__button${
                        layout === option.value ? ' is-active' : ''
                      }`}
                      aria-pressed={layout === option.value}
                      aria-label={
                        option.value === 'auto'
                          ? 'Автоматическая раскладка'
                          : option.value === '1'
                            ? '1 колонка'
                            : `${option.label} колонки`
                      }
                      onClick={() => handleLayoutChange(option.value)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {streams.length === 0 ? (
            <EmptyState />
          ) : (
            <>
              <p className="streams-note">
                <VolumeOffIcon className="streams-note__icon" />
                Плееры запускаются без звука. Включите его на нужной карточке.
              </p>

              <div
                className={`stream-grid stream-grid--${columns}`}
                style={{ '--grid-columns': columns }}
              >
                {streams.map((stream) => (
                  <StreamCard
                    key={stream.id}
                    stream={stream}
                    parentHost={parentHost}
                    onRemove={handleRemove}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      </main>

      <footer className="footer">
        <span>multistream</span>
        <span className="footer__dot" />
        <span>Twitch + Kick</span>
        <span className="footer__dot" />
        <span>localStorage</span>
      </footer>
    </div>
  )
}
