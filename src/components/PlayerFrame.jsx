import { memo } from 'react'
import { PLATFORM_META } from '../lib/streams'
import { KickIcon, TwitchIcon } from './Icons'

const PLATFORM_ICONS = {
  twitch: TwitchIcon,
  kick: KickIcon,
}

function PlayerFrame({
  src,
  title,
  iframeKey,
  platform,
  connectingLabel,
}) {
  const meta = PLATFORM_META[platform]
  const PlatformIcon = PLATFORM_ICONS[platform]

  return (
    <div className="player-shell">
      <div className="player-placeholder" aria-hidden="true">
        <span
          className="player-placeholder__icon"
          style={{ '--platform-color': meta.color }}
        >
          <PlatformIcon />
        </span>
        <span>{connectingLabel}</span>
      </div>

      <iframe
        key={iframeKey}
        className="player-frame"
        src={src}
        title={title}
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  )
}

/**
 * React.memo keeps the iframe subtree out of parent re-renders. This is
 * important for third-party players: remounting or unnecessarily reconciling
 * an iframe resets the player's own volume and playback controls.
 */
export const MemoizedPlayerFrame = memo(PlayerFrame)

