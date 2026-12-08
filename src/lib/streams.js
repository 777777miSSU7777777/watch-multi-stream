export const STORAGE_KEY = 'multistream:v1'
export const LAYOUTS = ['auto', '1', '2', '3', '4']

export const PLATFORM_META = {
  twitch: {
    label: 'Twitch',
    host: 'twitch.tv',
    color: '#a970ff',
  },
  kick: {
    label: 'Kick',
    host: 'kick.com',
    color: '#53fc18',
  },
}

const CHANNEL_RE = /^[a-z0-9_]{1,30}$/i
const URL_PLATFORM_RE =
  /^(?:https?:\/\/)?(?:www\.|m\.)?(twitch\.tv|kick\.com)(?:[/:?#]|$)/i
const URL_LIKE_RE =
  /^(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?:[/?#]|$)/i

const RESERVED_SEGMENTS = {
  twitch: new Set([
    'browse',
    'directory',
    'download',
    'drops',
    'following',
    'friends',
    'inventory',
    'jobs',
    'p',
    'search',
    'settings',
    'store',
    'subscriptions',
    'teams',
    'turbo',
    'videos',
    'wallet',
  ]),
  kick: new Set([
    'browse',
    'categories',
    'category',
    'dashboard',
    'following',
    'messages',
    'notifications',
    'search',
    'settings',
    'subscriptions',
    'video',
    'videos',
    'wallet',
  ]),
}

function cleanHost(hostname) {
  return hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '')
}

function platformFromHost(hostname) {
  const host = cleanHost(hostname)
  if (host === 'twitch.tv') return 'twitch'
  if (host === 'kick.com') return 'kick'
  return null
}

function withProtocol(value) {
  return /^https?:\/\//i.test(value) ? value : `https://${value}`
}

export function detectPlatform(value) {
  const match = String(value ?? '').trim().match(URL_PLATFORM_RE)
  if (!match) return null
  return match[1].toLowerCase() === 'twitch.tv' ? 'twitch' : 'kick'
}

/**
 * Accepts a channel name or a Twitch/Kick URL and returns a normalized stream.
 * A pasted URL always wins over the currently selected platform.
 */
export function parseStreamInput(value, fallbackPlatform = 'twitch') {
  const raw = String(value ?? '').trim()

  if (!raw) {
    return { error: 'empty' }
  }

  const detected = detectPlatform(raw)
  const looksLikeUrl = URL_LIKE_RE.test(raw)
  let platform = detected || fallbackPlatform
  let channel = raw

  if (detected || looksLikeUrl) {
    let url

    try {
      url = new URL(withProtocol(raw))
    } catch {
      return { error: 'invalidUrl' }
    }

    const hostPlatform = platformFromHost(url.hostname)
    if (!hostPlatform) {
      return { error: 'unsupported' }
    }
    platform = hostPlatform

    const segments = url.pathname.split('/').filter(Boolean)
    const firstSegment = segments[0] ?? ''

    try {
      channel = decodeURIComponent(firstSegment).replace(/^@/, '')
    } catch {
      channel = firstSegment.replace(/^@/, '')
    }

    if (!channel) {
      return { error: 'missingChannel' }
    }

    if (RESERVED_SEGMENTS[platform]?.has(channel.toLowerCase())) {
      return { error: 'reserved' }
    }
  } else {
    channel = channel.replace(/^@/, '')
  }

  if (!CHANNEL_RE.test(channel)) {
    return { error: 'invalidChannel' }
  }

  return {
    platform,
    channel: channel.toLowerCase(),
  }
}

function getTwitchParents(hostname) {
  const host = String(hostname ?? '').trim().toLowerCase()

  if (
    !host ||
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host === '[::1]'
  ) {
    return ['localhost', '127.0.0.1']
  }

  return [host]
}

export function buildEmbedUrl(stream, { muted = true, parentHost = '' } = {}) {
  if (stream.platform === 'twitch') {
    const params = new URLSearchParams()
    params.set('channel', stream.channel)
    for (const parent of getTwitchParents(parentHost)) {
      params.append('parent', parent)
    }
    params.set('autoplay', 'true')
    params.set('muted', String(muted))
    params.set('controls', 'true')
    return `https://player.twitch.tv/?${params.toString()}`
  }

  const params = new URLSearchParams({
    autoplay: 'true',
    muted: String(muted),
  })
  return `https://player.kick.com/${encodeURIComponent(stream.channel)}?${params.toString()}`
}

export function getSourceUrl(stream) {
  return stream.platform === 'twitch'
    ? `https://www.twitch.tv/${stream.channel}`
    : `https://kick.com/${stream.channel}`
}

export function createStream(platform, channel) {
  return {
    id:
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`,
    platform,
    channel,
    muted: true,
    addedAt: Date.now(),
  }
}

export function sameStream(a, b) {
  return a.platform === b.platform && a.channel === b.channel
}

export function reorderStreams(streams, activeId, overId) {
  const oldIndex = streams.findIndex((stream) => stream.id === activeId)
  const newIndex = streams.findIndex((stream) => stream.id === overId)

  if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) {
    return streams
  }

  const next = [...streams]
  const [moved] = next.splice(oldIndex, 1)
  next.splice(newIndex, 0, moved)
  return next
}

export function resolveColumns(layout, streamCount) {
  if (layout !== 'auto') {
    return Math.min(Math.max(Number(layout) || 1, 1), 4)
  }

  if (streamCount <= 1) return 1
  if (streamCount <= 4) return 2
  if (streamCount <= 9) return 3
  return 4
}

function sanitizeStream(value) {
  if (!value || typeof value !== 'object') return null

  const platform = value.platform
  if (platform !== 'twitch' && platform !== 'kick') return null

  const channel = String(value.channel ?? '').trim().toLowerCase()
  if (!CHANNEL_RE.test(channel)) return null

  return {
    id:
      typeof value.id === 'string' && value.id
        ? value.id
        : `${platform}-${channel}`,
    platform,
    channel,
    muted: value.muted !== false,
    addedAt: Number.isFinite(value.addedAt) ? value.addedAt : Date.now(),
  }
}

/**
 * Turns untrusted saved data into a safe app state: unknown streams are
 * dropped, duplicates are collapsed and invalid options fall back to defaults.
 */
export function normalizeState(value) {
  const parsed = value && typeof value === 'object' ? value : null
  const seen = new Set()
  const streams = []

  if (Array.isArray(parsed?.streams)) {
    for (const item of parsed.streams) {
      const stream = sanitizeStream(item)
      if (!stream) continue

      const key = `${stream.platform}:${stream.channel}`
      if (seen.has(key)) continue
      seen.add(key)
      streams.push(stream)
    }
  }

  return {
    version: 1,
    streams,
    layout: LAYOUTS.includes(parsed?.layout) ? parsed.layout : 'auto',
    topPanelHidden: parsed?.topPanelHidden === true,
  }
}

export function loadState() {
  if (typeof window === 'undefined') return normalizeState(null)

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return normalizeState(null)

    return normalizeState(JSON.parse(raw))
  } catch {
    return normalizeState(null)
  }
}

export function saveState(state) {
  if (typeof window === 'undefined') return false

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
