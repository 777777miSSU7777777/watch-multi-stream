import { useEffect, useMemo, useState } from 'react'
import { AddStreamForm } from './components/AddStreamForm'
import { ConfigTransferDialog } from './components/ConfigTransferDialog'
import { StreamGrid } from './components/StreamGrid'
import {
  ChevronUpIcon,
  CodeIcon,
  GripIcon,
  KickIcon,
  LockIcon,
  PlusIcon,
  TrashIcon,
  TwitchIcon,
  VolumeOffIcon,
} from './components/Icons'
import {
  createTranslator,
  formatStreamCount,
  getLanguageName,
  LANGUAGES,
  loadLanguage,
  saveLanguage,
} from './i18n'
import {
  createStream,
  loadState,
  reorderStreams,
  resolveColumns,
  sameStream,
  saveState,
} from './lib/streams'

const LAYOUT_OPTIONS = ['auto', '1', '2', '3', '4']

function EmptyState({ t, topPanelHidden, onShowPanel }) {
  return (
    <div className="empty-state">
      <div className="empty-visual" aria-hidden="true">
        <span className="empty-visual__screen empty-visual__screen--back" />
        <span className="empty-visual__screen empty-visual__screen--middle" />
        <span className="empty-visual__screen empty-visual__screen--front">
          <span className="empty-visual__play" />
        </span>
      </div>

      <h2>{t('empty.title')}</h2>
      <p>{topPanelHidden ? t('empty.textHidden') : t('empty.text')}</p>

      {topPanelHidden && (
        <button
          type="button"
          className="button button--primary empty-state__action"
          onClick={onShowPanel}
        >
          <PlusIcon className="button__icon" />
          {t('panel.show')}
        </button>
      )}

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
  const [language, setLanguage] = useState(loadLanguage)
  const [transferOpen, setTransferOpen] = useState(false)

  const { streams, layout, topPanelHidden = false } = state
  const columns = resolveColumns(layout, streams.length)
  const parentHost =
    typeof window !== 'undefined' ? window.location.hostname : ''
  const t = useMemo(() => createTranslator(language), [language])

  useEffect(() => {
    setStorageAvailable(saveState(state))
  }, [state])

  useEffect(() => {
    document.documentElement.lang = language
    saveLanguage(language)
  }, [language])

  useEffect(() => {
    document.title = streams.length
      ? `${formatStreamCount(language, streams.length)} · Multistream`
      : t('app.title')

    const description = document.querySelector('meta[name="description"]')
    if (description) {
      description.setAttribute('content', t('app.description'))
    }
  }, [streams.length, language, t])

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

  function handleToggleMuted(id) {
    setState((current) => ({
      ...current,
      streams: current.streams.map((stream) =>
        stream.id === id
          ? { ...stream, muted: !(stream.muted ?? true) }
          : stream,
      ),
    }))
  }

  function handleClear() {
    if (!streams.length) return

    if (!window.confirm(t('clear.confirm'))) return

    setState((current) => ({ ...current, streams: [] }))
  }

  function handleLayoutChange(nextLayout) {
    setState((current) => ({ ...current, layout: nextLayout }))
  }

  function handleReorder(activeId, overId) {
    setState((current) => {
      const nextStreams = reorderStreams(current.streams, activeId, overId)

      if (nextStreams === current.streams) return current
      return { ...current, streams: nextStreams }
    })
  }

  function handleLanguageChange(nextLanguage) {
    if (LANGUAGES.includes(nextLanguage) && nextLanguage !== language) {
      setLanguage(nextLanguage)
    }
  }

  function handleTogglePanel() {
    setState((current) => ({
      ...current,
      topPanelHidden: !current.topPanelHidden,
    }))
  }

  function handleImport(imported) {
    setState(imported.state)

    if (
      imported.language &&
      LANGUAGES.includes(imported.language) &&
      imported.language !== language
    ) {
      setLanguage(imported.language)
    }
  }

  return (
    <div
      className={`app${streams.length > 0 ? ' app--has-streams' : ''}${
        topPanelHidden ? ' app--top-hidden' : ''
      }`}
    >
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
            role="status"
            aria-label={
              storageAvailable
                ? t('storage.available')
                : t('storage.unavailable')
            }
            title={
              storageAvailable
                ? t('storage.availableTitle')
                : t('storage.unavailableTitle')
            }
          >
            <LockIcon className="storage-badge__icon" />
            <span className="storage-badge__text">
              {storageAvailable
                ? t('storage.available')
                : t('storage.unavailable')}
            </span>
          </span>

          <div
            className="language-switch"
            role="group"
            aria-label={t('language.label')}
          >
            {LANGUAGES.map((code) => (
              <button
                key={code}
                className={`language-switch__button${
                  language === code ? ' is-active' : ''
                }`}
                type="button"
                aria-pressed={language === code}
                aria-label={getLanguageName(code)}
                title={getLanguageName(code)}
                onClick={() => handleLanguageChange(code)}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>

          {streams.length > 0 && (
            <button
              className="button button--ghost button--small"
              type="button"
              onClick={handleClear}
              aria-label={t('clear.aria')}
              title={t('clear.aria')}
            >
              <TrashIcon className="button__icon" />
              <span className="button__label">{t('clear.label')}</span>
            </button>
          )}
        </div>
      </header>

      <main className="main">
        <section
          className="hero"
          id="add-panel"
          aria-labelledby="hero-title"
          hidden={topPanelHidden}
        >
          <div className="hero__copy">
            <p className="eyebrow">
              <span className="eyebrow__dot" />
              {t('hero.eyebrow')}
            </p>

            <h1 id="hero-title">
              {t('hero.title1')}
              <br />
              <span>{t('hero.title2')}</span>
            </h1>

            <p className="hero__lead">{t('hero.lead')}</p>

            <ul className="feature-list">
              <li>{t('hero.feature1')}</li>
              <li>{t('hero.feature2')}</li>
              <li>{t('hero.feature3')}</li>
            </ul>
          </div>

          <AddStreamForm streams={streams} onAdd={handleAdd} t={t} />
        </section>

        <section className="streams-section" aria-labelledby="streams-title">
          <div className="section-head">
            <div className="section-head__title">
              <h2 id="streams-title">{t('section.title')}</h2>
              <span className="count-pill" aria-live="polite">
                {streams.length
                  ? formatStreamCount(language, streams.length)
                  : t('count.empty')}
              </span>
            </div>

            <div className="section-head__actions">
              <button
                type="button"
                className="panel-toggle code-trigger"
                aria-haspopup="dialog"
                aria-label={t('transfer.openAria')}
                title={t('transfer.openAria')}
                onClick={() => setTransferOpen(true)}
              >
                <CodeIcon className="panel-toggle__icon" />
                <span className="panel-toggle__label code-trigger__label">
                  {t('transfer.openLabel')}
                </span>
              </button>

              <button
                type="button"
                className={`panel-toggle${
                  topPanelHidden ? ' panel-toggle--accent' : ''
                }`}
                aria-expanded={!topPanelHidden}
                aria-controls="add-panel"
                aria-label={
                  topPanelHidden ? t('panel.showAria') : t('panel.hideAria')
                }
                title={
                  topPanelHidden ? t('panel.showAria') : t('panel.hideAria')
                }
                onClick={handleTogglePanel}
              >
                {topPanelHidden ? (
                  <PlusIcon className="panel-toggle__icon" />
                ) : (
                  <ChevronUpIcon className="panel-toggle__icon" />
                )}
                <span className="panel-toggle__label panel-toggle__label--full">
                  {topPanelHidden ? t('panel.show') : t('panel.hide')}
                </span>
                <span className="panel-toggle__label panel-toggle__label--short">
                  {topPanelHidden
                    ? t('panel.showShort')
                    : t('panel.hideShort')}
                </span>
              </button>

              {streams.length > 0 && (
                <div className="layout-control">
                  <span className="layout-control__label">
                    {t('layout.label')}
                  </span>
                  <div
                    className="layout-switch"
                    role="group"
                    aria-label={t('layout.groupAria')}
                  >
                    {LAYOUT_OPTIONS.map((option) => (
                      <button
                        key={option}
                        type="button"
                        className={`layout-switch__button${
                          layout === option ? ' is-active' : ''
                        }`}
                        aria-pressed={layout === option}
                        aria-label={
                          option === 'auto'
                            ? t('layout.autoAria')
                            : option === '1'
                              ? t('layout.oneColumn')
                              : t('layout.manyColumns', { count: option })
                        }
                        onClick={() => handleLayoutChange(option)}
                      >
                        {option === 'auto' ? t('layout.auto') : option}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {streams.length === 0 ? (
            <EmptyState
              t={t}
              topPanelHidden={topPanelHidden}
              onShowPanel={handleTogglePanel}
            />
          ) : (
            <>
              <div className="streams-notes">
                <p className="streams-note">
                  <VolumeOffIcon className="streams-note__icon" />
                  {t('grid.note')}
                </p>
                <p className="streams-note">
                  <GripIcon className="streams-note__icon" />
                  {t('grid.reorder')}
                </p>
              </div>

              <StreamGrid
                streams={streams}
                columns={columns}
                parentHost={parentHost}
                onRemove={handleRemove}
                onReorder={handleReorder}
                onToggleMuted={handleToggleMuted}
                t={t}
              />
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

      {transferOpen && (
        <ConfigTransferDialog
          state={state}
          language={language}
          onClose={() => setTransferOpen(false)}
          onImport={handleImport}
          t={t}
        />
      )}
    </div>
  )
}
