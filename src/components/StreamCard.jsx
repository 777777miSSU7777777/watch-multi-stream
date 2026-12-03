import { useMemo, useState } from 'react'
import {
  buildEmbedUrl,
  getSourceUrl,
  PLATFORM_META,
} from '../lib/streams'
import {
  ExternalIcon,
  KickIcon,
  RefreshIcon,
  TrashIcon,
  TwitchIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from './Icons'

const PLATFORM_ICONS = {
  twitch: TwitchIcon,
  kick: KickIcon,
}

export function StreamCard({ stream, parentHost, onRemove }) {
  const [muted, setMuted] = useState(true)
  const [reloadToken, setReloadToken] = useState(0)

  const meta = PLATFORM_META[stream.platform]
  const PlatformIcon = PLATFORM_ICONS[stream.platform]
  const src = useMemo(
    () => buildEmbedUrl(stream, { muted, parentHost }),
    [stream, muted, parentHost],
  )

  function reloadPlayer() {
    setReloadToken((token) => token + 1)
  }

  return (
    <article className={`stream-card stream-card--${stream.platform}`}>
      <div className="stream-card__bar">
        <div className="stream-card__identity">
          <span
            className="stream-card__platform-icon"
            style={{ '--platform-color': meta.color }}
          >
            <PlatformIcon />
          </span>
          <span className="stream-card__channel" title={stream.channel}>
            {stream.channel}
          </span>
          <span className="stream-card__platform">{meta.label}</span>
        </div>

        <div className="stream-card__actions">
          <button
            type="button"
            className={`icon-button icon-button--sound${
              muted ? '' : ' is-active'
            }`}
            onClick={() => setMuted((current) => !current)}
            aria-label={muted ? 'Включить звук' : 'Выключить звук'}
            aria-pressed={!muted}
            title={muted ? 'Включить звук' : 'Выключить звук'}
          >
            {muted ? <VolumeOffIcon /> : <VolumeOnIcon />}
          </button>

          <button
            type="button"
            className="icon-button"
            onClick={reloadPlayer}
            aria-label="Перезагрузить плеер"
            title="Перезагрузить плеер"
          >
            <RefreshIcon />
          </button>

          <a
            className="icon-button"
            href={getSourceUrl(stream)}
            target="_blank"
            rel="noreferrer"
            aria-label={`Открыть ${stream.channel} на ${meta.label}`}
            title={`Открыть на ${meta.label}`}
          >
            <ExternalIcon />
          </a>

          <button
            type="button"
            className="icon-button icon-button--danger"
            onClick={() => onRemove(stream.id)}
            aria-label={`Удалить ${stream.channel}`}
            title="Удалить стрим"
          >
            <TrashIcon />
          </button>
        </div>
      </div>

      <div className="player-shell">
        <div className="player-placeholder" aria-hidden="true">
          <span
            className="player-placeholder__icon"
            style={{ '--platform-color': meta.color }}
          >
            <PlatformIcon />
          </span>
          <span>Подключаем плеер</span>
        </div>

        <iframe
          key={`${stream.id}-${muted ? 'muted' : 'sound'}-${reloadToken}`}
          className="player-frame"
          src={src}
          title={`Стрим ${stream.channel} на ${meta.label}`}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    </article>
  )
}
