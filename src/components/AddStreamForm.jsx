import { useId, useRef, useState } from 'react'
import {
  detectPlatform,
  parseStreamInput,
  PLATFORM_META,
  sameStream,
} from '../lib/streams'
import {
  KickIcon,
  LinkIcon,
  LockIcon,
  PlusIcon,
  TwitchIcon,
} from './Icons'

const PLATFORM_ICONS = {
  twitch: TwitchIcon,
  kick: KickIcon,
}

export function AddStreamForm({ streams, onAdd, t }) {
  const [platform, setPlatform] = useState('twitch')
  const [value, setValue] = useState('')
  const [error, setError] = useState(null)
  const inputRef = useRef(null)
  const inputId = useId()
  const messageId = useId()
  const meta = PLATFORM_META[platform]

  function handleValueChange(event) {
    const nextValue = event.target.value
    setValue(nextValue)

    if (error) setError(null)

    const detected = detectPlatform(nextValue)
    if (detected && detected !== platform) {
      setPlatform(detected)
    }
  }

  function handlePlatformChange(nextPlatform) {
    if (nextPlatform === platform) return

    // A full URL carries its own platform. Turn it into a plain channel name
    // when the user explicitly picks the other platform.
    const currentValue = value.trim()
    if (currentValue && detectPlatform(currentValue) !== nextPlatform) {
      const parsed = parseStreamInput(currentValue, nextPlatform)
      if (!parsed.error) setValue(parsed.channel)
    }

    setPlatform(nextPlatform)
    setError(null)
    inputRef.current?.focus()
  }

  function handleSubmit(event) {
    event.preventDefault()

    const parsed = parseStreamInput(value, platform)
    if (parsed.error) {
      setError({ key: `error.${parsed.error}` })
      inputRef.current?.focus()
      return
    }

    if (streams.some((stream) => sameStream(stream, parsed))) {
      setError({
        key: 'form.duplicate',
        values: { channel: parsed.channel },
      })
      inputRef.current?.select()
      return
    }

    onAdd(parsed)
    setValue('')
    setError(null)
    inputRef.current?.focus()
  }

  return (
    <form className="add-card" onSubmit={handleSubmit} noValidate>
      <div className="add-card__head">
        <div>
          <h2>{t('form.title')}</h2>
          <p>{t('form.subtitle')}</p>
        </div>

        <div
          className="platform-tabs"
          role="group"
          aria-label={t('form.platformGroupAria')}
        >
          {Object.entries(PLATFORM_META).map(([key, item]) => {
            const PlatformIcon = PLATFORM_ICONS[key]

            return (
              <button
                key={key}
                type="button"
                className={`platform-tab platform-tab--${key}${
                  platform === key ? ' is-active' : ''
                }`}
                aria-pressed={platform === key}
                onClick={() => handlePlatformChange(key)}
              >
                <PlatformIcon className="platform-tab__icon" />
                {item.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className={`stream-input${error ? ' stream-input--error' : ''}`}>
        <label className="sr-only" htmlFor={inputId}>
          {t('form.inputLabel')}
        </label>
        <LinkIcon className="stream-input__icon" />
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          value={value}
          onChange={handleValueChange}
          placeholder={`${meta.host}/username`}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={Boolean(error)}
          aria-describedby={messageId}
        />
      </div>

      <p
        id={messageId}
        className={`add-card__message${error ? ' add-card__message--error' : ''}`}
        role={error ? 'alert' : undefined}
      >
        {error
          ? t(error.key, error.values)
          : t('form.hint', { host: meta.host })}
      </p>

      <div className="add-card__actions">
        <span className="local-hint">
          <LockIcon className="local-hint__icon" />
          {t('form.noAccount')}
        </span>

        <button className="button button--primary" type="submit">
          {t('form.submit')}
          <PlusIcon className="button__icon" />
        </button>
      </div>
    </form>
  )
}
