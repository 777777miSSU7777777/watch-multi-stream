// Explicit extensions keep this module importable by `node --test` as well.
import { LANGUAGES } from '../i18n.js'
import { normalizeState } from './streams.js'

export const SHARE_CODE_PREFIX = 'MS'
export const SHARE_CODE_VERSION = 1

const BASE64URL_ALPHABET =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const BASE64URL_INDEX = new Map(
  Array.from(BASE64URL_ALPHABET, (char, index) => [char, index]),
)
// A code with hundreds of streams stays far below this; the limit only keeps
// a pasted blob from being decoded into a huge in-memory object.
const MAX_CODE_LENGTH = 20000

function encodeBase64Url(text) {
  const bytes = new TextEncoder().encode(text)
  let output = ''

  for (let index = 0; index < bytes.length; index += 3) {
    const first = bytes[index]
    const second = bytes[index + 1]
    const third = bytes[index + 2]

    output += BASE64URL_ALPHABET[first >> 2]
    output += BASE64URL_ALPHABET[((first & 0b11) << 4) | ((second ?? 0) >> 4)]

    if (second === undefined) break

    output += BASE64URL_ALPHABET[((second & 0b1111) << 2) | ((third ?? 0) >> 6)]

    if (third === undefined) break

    output += BASE64URL_ALPHABET[third & 0b111111]
  }

  return output
}

function decodeBase64Url(value) {
  const bytes = []
  let buffer = 0
  let bits = 0

  for (const char of value) {
    const sextet = BASE64URL_INDEX.get(char)
    if (sextet === undefined) return null

    buffer = (buffer << 6) | sextet
    bits += 6

    if (bits >= 8) {
      bits -= 8
      bytes.push((buffer >> bits) & 0xff)
      buffer &= (1 << bits) - 1
    }
  }

  try {
    return new TextDecoder().decode(Uint8Array.from(bytes))
  } catch {
    return null
  }
}

function parseJson(text) {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

/**
 * Compact payload: streams as [platform, channel, muted] triples. Short keys
 * and numbers keep the code short enough to paste into a chat message.
 */
function toSharePayload(state, language) {
  return {
    v: SHARE_CODE_VERSION,
    s: state.streams.map((stream) => [
      stream.platform,
      stream.channel,
      stream.muted === false ? 0 : 1,
    ]),
    l: state.layout,
    h: state.topPanelHidden ? 1 : 0,
    g: LANGUAGES.includes(language) ? language : 'en',
  }
}

export function createShareCode(state, language) {
  const payload = toSharePayload(state, language)
  return `${SHARE_CODE_PREFIX}${SHARE_CODE_VERSION}.${encodeBase64Url(
    JSON.stringify(payload),
  )}`
}

function payloadToState(payload) {
  return {
    version: SHARE_CODE_VERSION,
    streams: payload.s.map((entry) => {
      if (!Array.isArray(entry)) return entry

      const [platform, channel, muted] = entry
      return { platform, channel, muted: muted !== 0 && muted !== false }
    }),
    layout: payload.l,
    topPanelHidden: payload.h === 1 || payload.h === true,
  }
}

function pickLanguage(payload) {
  const value = payload.g ?? payload.language ?? payload.lang
  return LANGUAGES.includes(value) ? value : null
}

function resultFromPayload(payload) {
  if (!payload || typeof payload !== 'object') return { error: 'invalid' }

  const isSharePayload = 's' in payload || 'v' in payload

  if (isSharePayload) {
    if (payload.v !== undefined && Number(payload.v) !== SHARE_CODE_VERSION) {
      return { error: 'version' }
    }
    if (!Array.isArray(payload.s)) return { error: 'invalid' }
  } else if (!Array.isArray(payload.streams)) {
    return { error: 'invalid' }
  }

  const state = normalizeState(
    isSharePayload ? payloadToState(payload) : payload,
  )

  if (state.streams.length === 0) {
    // An empty configuration is valid, but a code that names streams and loses
    // every one of them is a broken code, not an empty grid.
    const declared = isSharePayload ? payload.s.length : payload.streams.length
    if (declared > 0) return { error: 'invalid' }
  }

  return { state, language: pickLanguage(payload) }
}

/**
 * Reads a configuration code (or a raw saved-state JSON) and returns
 * `{ state, language }`, where `language` is null when the code has none.
 * `{ error: 'empty' }`, `'invalid'` or `'version'` is returned otherwise.
 */
export function parseShareCode(input) {
  if (input === null || input === undefined) return { error: 'empty' }

  // Chat apps and code editors insert line breaks into long strings.
  const raw = String(input).replace(/\s+/g, '')
  if (!raw) return { error: 'empty' }
  if (raw.length > MAX_CODE_LENGTH) return { error: 'invalid' }

  if (raw.startsWith('{')) {
    const payload = parseJson(raw)
    if (!payload) return { error: 'invalid' }
    return resultFromPayload(payload)
  }

  const match = /^MS(\d+)\.([A-Za-z0-9_-]+)$/i.exec(raw)
  if (!match) return { error: 'invalid' }
  if (Number(match[1]) !== SHARE_CODE_VERSION) return { error: 'version' }

  const json = decodeBase64Url(match[2])
  if (json === null) return { error: 'invalid' }

  const payload = parseJson(json)
  if (!payload) return { error: 'invalid' }

  return resultFromPayload(payload)
}
