import assert from 'node:assert/strict'
import test from 'node:test'
import {
  createShareCode,
  parseShareCode,
  SHARE_CODE_PREFIX,
  SHARE_CODE_VERSION,
} from './shareCode.js'

const state = {
  version: 1,
  streams: [
    {
      id: 'a',
      platform: 'twitch',
      channel: 'xqc',
      muted: true,
      addedAt: 1,
    },
    {
      id: 'b',
      platform: 'kick',
      channel: 'forsen',
      muted: false,
      addedAt: 2,
    },
  ],
  layout: '3',
  topPanelHidden: true,
}

test('createShareCode round-trips the whole configuration', () => {
  const code = createShareCode(state, 'ru')

  assert.ok(code.startsWith(`${SHARE_CODE_PREFIX}${SHARE_CODE_VERSION}.`))
  assert.match(code, /^[A-Za-z0-9._-]+$/)

  const result = parseShareCode(code)
  assert.equal(result.language, 'ru')
  assert.equal(result.state.layout, '3')
  assert.equal(result.state.topPanelHidden, true)
  assert.deepEqual(
    result.state.streams.map(({ platform, channel, muted }) => ({
      platform,
      channel,
      muted,
    })),
    [
      { platform: 'twitch', channel: 'xqc', muted: true },
      { platform: 'kick', channel: 'forsen', muted: false },
    ],
  )
})

test('createShareCode keeps sound preferences and zero streams valid', () => {
  const emptyState = {
    version: 1,
    streams: [],
    layout: '4',
    topPanelHidden: false,
  }
  const result = parseShareCode(createShareCode(emptyState, 'en'))

  assert.deepEqual(result.state, emptyState)
  assert.equal(result.language, 'en')
})

test('parseShareCode tolerates line breaks and spaces from a paste', () => {
  const code = createShareCode(state, 'en')
  const chunked = code.match(/.{1,24}/g).join('\n  ')

  const result = parseShareCode(chunked)
  assert.equal(result.state.layout, state.layout)
  assert.equal(result.state.streams.length, state.streams.length)
  assert.equal(result.language, 'en')
})

test('parseShareCode reports empty and unreadable input', () => {
  assert.deepEqual(parseShareCode(''), { error: 'empty' })
  assert.deepEqual(parseShareCode('  \n\t '), { error: 'empty' })
  assert.deepEqual(parseShareCode(null), { error: 'empty' })
  assert.deepEqual(parseShareCode(undefined), { error: 'empty' })
  assert.deepEqual(parseShareCode('hello there'), { error: 'invalid' })
  assert.deepEqual(parseShareCode('MS1.not base64!'), { error: 'invalid' })
})

test('parseShareCode rejects truncated and future-version codes', () => {
  const code = createShareCode(state, 'ru')

  assert.deepEqual(parseShareCode(code.slice(0, -6)), { error: 'invalid' })
  assert.deepEqual(parseShareCode('MS2.abc'), { error: 'version' })
})

test('parseShareCode rejects codes whose streams are all invalid', () => {
  const code = createShareCode(
    {
      version: 1,
      streams: [
        { id: 'a', platform: 'youtube', channel: 'xqc', addedAt: 1 },
      ],
      layout: 'auto',
      topPanelHidden: false,
    },
    'en',
  )

  assert.deepEqual(parseShareCode(code), { error: 'invalid' })
})

test('parseShareCode keeps the valid part of a partially broken code', () => {
  const raw = JSON.stringify({
    v: 1,
    s: [
      ['twitch', 'xqc', 1],
      ['youtube', 'video', 1],
    ],
    l: '2',
    h: 0,
    g: 'ru',
  })

  const result = parseShareCode(raw)
  assert.equal(result.state.streams.length, 1)
  assert.equal(result.state.streams[0].channel, 'xqc')
})

test('parseShareCode collapses duplicates and applies defaults', () => {
  const raw = JSON.stringify({
    v: 1,
    s: [
      ['twitch', 'XQC', 1],
      ['twitch', 'xqc', 0],
    ],
  })

  const result = parseShareCode(raw)
  assert.equal(result.state.streams.length, 1)
  assert.equal(result.state.streams[0].channel, 'xqc')
  assert.equal(result.state.streams[0].muted, true)
  assert.equal(result.state.layout, 'auto')
  assert.equal(result.state.topPanelHidden, false)
  assert.equal(result.language, null)
})

test('parseShareCode accepts a raw saved-state JSON document', () => {
  const raw = JSON.stringify({
    version: 1,
    streams: [
      {
        id: 'saved',
        platform: 'kick',
        channel: 'forsen',
        muted: false,
        addedAt: 42,
      },
    ],
    layout: '4',
    topPanelHidden: true,
    language: 'ru',
  })

  const result = parseShareCode(raw)
  assert.equal(result.language, 'ru')
  assert.equal(result.state.layout, '4')
  assert.equal(result.state.topPanelHidden, true)
  assert.equal(result.state.streams[0].muted, false)
  assert.equal(result.state.streams[0].addedAt, 42)
})

test('createShareCode falls back to English for an unknown language', () => {
  const result = parseShareCode(createShareCode(state, 'de'))
  assert.equal(result.language, 'en')
})
