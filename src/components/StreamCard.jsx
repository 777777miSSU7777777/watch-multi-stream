import { useMemo, useState } from 'react'
import {
  buildEmbedUrl,
  getSourceUrl,
  PLATFORM_META,
} from '../lib/streams'
import {
  CollapseIcon,
  ExpandIcon,
  ExternalIcon,
  GripIcon,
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

export function StreamCard({
  stream,
  parentHost,
  onRemove,
  t,
  dragHandleProps,
  isTheater = false,
  onToggleTheater,
}) {
  const [muted, setMuted] = useState(true)
  const [reloadToken, setReloadToken] = useState(0)

  const meta = PLATFORM_META[stream.platform]
  const PlatformIcon = PLATFORM_ICONS[stream.platform]
  const {
    ref: dragHandleRef,
    attributes: dragHandleAttributes,
    listeners: dragHandleListeners,
  } = dragHandleProps ?? {}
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
          {dragHandleProps && (
            <button
              ref={dragHandleRef}
              type="button"
              className="drag-handle"
              {...dragHandleAttributes}
              {...dragHandleListeners}
              aria-label={t('card.drag', { channel: stream.channel })}
              title={t('card.drag', { channel: stream.channel })}
            >
              <GripIcon />
            </button>
          )}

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
          {onToggleTheater && (
            <button
              type="button"
              className={`icon-button icon-button--theater${
                isTheater ? ' is-active' : ''
              }`}
              onClick={onToggleTheater}
              aria-label={
                isTheater ? t('card.theaterExit') : t('card.theaterEnter')
              }
              aria-pressed={isTheater}
              title={
                isTheater ? t('card.theaterExit') : t('card.theaterEnter')
              }
            >
              {isTheater ? <CollapseIcon /> : <ExpandIcon />}
            </button>
          )}

          <button
            type="button"
            className={`icon-button icon-button--sound${
              muted ? '' : ' is-active'
            }`}
            onClick={() => setMuted((current) => !current)}
            aria-label={muted ? t('card.soundOn') : t('card.soundOff')}
            aria-pressed={!muted}
            title={muted ? t('card.soundOn') : t('card.soundOff')}
          >
            {muted ? <VolumeOffIcon /> : <VolumeOnIcon />}
          </button>

          <button
            type="button"
            className="icon-button"
            onClick={reloadPlayer}
            aria-label={t('card.reload')}
            title={t('card.reload')}
          >
            <RefreshIcon />
          </button>

          <a
            className="icon-button"
            href={getSourceUrl(stream)}
            target="_blank"
            rel="noreferrer"
            aria-label={t('card.open', {
              channel: stream.channel,
              platform: meta.label,
            })}
            title={t('card.openTitle', { platform: meta.label })}
          >
            <ExternalIcon />
          </a>

          <button
            type="button"
            className="icon-button icon-button--danger"
            onClick={() => onRemove(stream.id)}
            aria-label={t('card.remove', { channel: stream.channel })}
            title={t('card.removeTitle')}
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
          <span>{t('card.connecting')}</span>
        </div>

        <iframe
          key={`${stream.id}-${muted ? 'muted' : 'sound'}-${reloadToken}`}
          className="player-frame"
          src={src}
          title={t('card.playerTitle', {
            channel: stream.channel,
            platform: meta.label,
          })}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    </article>
  )
}
