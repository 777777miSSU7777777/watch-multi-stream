import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildEmbedUrl,
  detectPlatform,
  getSourceUrl,
  loadState,
  parseStreamInput,
  reorderStreams,
  resolveColumns,
  saveState,
  STORAGE_KEY,
} from './streams.js'

test('parseStreamInput normalizes channel names', () => {
  assert.deepEqual(parseStreamInput('xQc', 'twitch'), {
    platform: 'twitch',
    channel: 'xqc',
  })
  assert.deepEqual(parseStreamInput('@Forsen', 'kick'), {
    platform: 'kick',
    channel: 'forsen',
  })
})

test('parseStreamInput detects the platform from a URL', () => {
  assert.deepEqual(
    parseStreamInput('https://www.twitch.tv/xqc?filter=all', 'kick'),
    { platform: 'twitch', channel: 'xqc' },
  )
  assert.deepEqual(parseStreamInput('kick.com/xqc/', 'twitch'), {
    platform: 'kick',
    channel: 'xqc',
  })
  assert.deepEqual(parseStreamInput('m.twitch.tv/xqc', 'twitch'), {
    platform: 'twitch',
    channel: 'xqc',
  })
})

test('parseStreamInput rejects unsupported and non-channel URLs', () => {
  assert.equal(
    parseStreamInput('https://youtube.com/watch?v=1').error,
    'unsupported',
  )
  assert.equal(
    parseStreamInput('https://twitch.tv/videos/123').error,
    'reserved',
  )
  assert.equal(parseStreamInput('twitch.tv/directory').error, 'reserved')
  assert.ok(parseStreamInput('bad channel!', 'kick').error)
  assert.ok(parseStreamInput('', 'kick').error)
})

test('detectPlatform only recognizes exact platform hosts', () => {
  assert.equal(detectPlatform('https://www.twitch.tv/foo'), 'twitch')
  assert.equal(detectPlatform('kick.com/foo'), 'kick')
  assert.equal(detectPlatform('notwitch.tv/foo'), null)
  assert.equal(detectPlatform('twitch.tv.evil.example/foo'), null)
})

test('buildEmbedUrl creates official player URLs', () => {
  const twitch = new URL(
    buildEmbedUrl(
      { platform: 'twitch', channel: 'xqc' },
      { muted: false, parentHost: 'example.com' },
    ),
  )
  assert.equal(twitch.origin, 'https://player.twitch.tv')
  assert.equal(twitch.searchParams.get('channel'), 'xqc')
  assert.equal(twitch.searchParams.get('muted'), 'false')
  assert.equal(twitch.searchParams.get('autoplay'), 'true')
  assert.deepEqual(twitch.searchParams.getAll('parent'), ['example.com'])

  assert.equal(
    buildEmbedUrl(
      { platform: 'kick', channel: 'xqc' },
      { muted: true, parentHost: 'example.com' },
    ),
    'https://player.kick.com/xqc?autoplay=true&muted=true',
  )
})

test('Twitch local parent list supports localhost and 127.0.0.1', () => {
  const local = new URL(
    buildEmbedUrl(
      { platform: 'twitch', channel: 'xqc' },
      { parentHost: 'localhost' },
    ),
  )
  assert.deepEqual(local.searchParams.getAll('parent'), [
    'localhost',
    '127.0.0.1',
  ])
})

test('getSourceUrl points to the channel page', () => {
  assert.equal(
    getSourceUrl({ platform: 'twitch', channel: 'xqc' }),
    'https://www.twitch.tv/xqc',
  )
  assert.equal(
    getSourceUrl({ platform: 'kick', channel: 'xqc' }),
    'https://kick.com/xqc',
  )
})

test('resolveColumns uses a balanced auto layout', () => {
  assert.equal(resolveColumns('auto', 0), 1)
  assert.equal(resolveColumns('auto', 4), 2)
  assert.equal(resolveColumns('auto', 5), 3)
  assert.equal(resolveColumns('auto', 10), 4)
  assert.equal(resolveColumns('3', 2), 3)
})

test('loadState restores saved layout and top-panel visibility', () => {
  const previousWindow = globalThis.window
  globalThis.window = {
    localStorage: {
      getItem: () =>
        JSON.stringify({
          version: 1,
          layout: '3',
          topPanelHidden: true,
          streams: [
            {
              id: 'a',
              platform: 'twitch',
              channel: 'xqc',
              addedAt: 1,
            },
          ],
        }),
    },
  }

  try {
    const state = loadState()
    assert.equal(state.layout, '3')
    assert.equal(state.topPanelHidden, true)
    assert.equal(state.streams.length, 1)
  } finally {
    globalThis.window = previousWindow
  }
})

test('loadState keeps old saved data compatible', () => {
  const previousWindow = globalThis.window
  globalThis.window = {
    localStorage: {
      getItem: () =>
        JSON.stringify({
          version: 1,
          layout: '2',
          streams: [
            {
              id: 'a',
              platform: 'kick',
              channel: 'xqc',
              addedAt: 1,
            },
          ],
        }),
    },
  }

  try {
    const state = loadState()
    assert.equal(state.layout, '2')
    assert.equal(state.topPanelHidden, false)
  } finally {
    globalThis.window = previousWindow
  }
})

test('saveState writes the complete app state', () => {
  const previousWindow = globalThis.window
  let saved = null
  globalThis.window = {
    localStorage: {
      setItem: (key, value) => {
        assert.equal(key, STORAGE_KEY)
        saved = JSON.parse(value)
      },
    },
  }

  try {
    const state = {
      version: 1,
      streams: [],
      layout: 'auto',
      topPanelHidden: true,
    }
    assert.equal(saveState(state), true)
    assert.deepEqual(saved, state)
  } finally {
    globalThis.window = previousWindow
  }
})

test('reorderStreams moves a stream to a new position', () => {
  const streams = [
    { id: 'a', channel: 'alpha' },
    { id: 'b', channel: 'bravo' },
    { id: 'c', channel: 'charlie' },
  ]

  assert.deepEqual(
    reorderStreams(streams, 'a', 'c').map((stream) => stream.id),
    ['b', 'c', 'a'],
  )
  assert.deepEqual(
    reorderStreams(streams, 'c', 'a').map((stream) => stream.id),
    ['c', 'a', 'b'],
  )
})

test('reorderStreams keeps the same array for no-op and missing ids', () => {
  const streams = [
    { id: 'a', channel: 'alpha' },
    { id: 'b', channel: 'bravo' },
  ]

  assert.equal(reorderStreams(streams, 'a', 'a'), streams)
  assert.equal(reorderStreams(streams, 'a', 'missing'), streams)
  assert.equal(reorderStreams(streams, 'missing', 'b'), streams)
})

test('loadState restores per-stream mute preferences', () => {
  const previousWindow = globalThis.window
  globalThis.window = {
    localStorage: {
      getItem: () =>
        JSON.stringify({
          version: 1,
          layout: '2',
          streams: [
            {
              id: 'a',
              platform: 'twitch',
              channel: 'alpha',
              muted: false,
              addedAt: 1,
            },
            {
              id: 'b',
              platform: 'kick',
              channel: 'bravo',
              addedAt: 2,
            },
          ],
        }),
    },
  }

  try {
    const state = loadState()
    assert.equal(state.streams[0].muted, false)
    assert.equal(state.streams[1].muted, true)
  } finally {
    globalThis.window = previousWindow
  }
})
