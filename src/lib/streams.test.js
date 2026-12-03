import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildEmbedUrl,
  detectPlatform,
  getSourceUrl,
  parseStreamInput,
  pluralizeStreams,
  resolveColumns,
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
    'Поддерживаются только ссылки Twitch и Kick.',
  )
  assert.equal(
    parseStreamInput('https://twitch.tv/videos/123').error,
    'Нужна ссылка на канал, а не на раздел сайта.',
  )
  assert.equal(
    parseStreamInput('twitch.tv/directory').error,
    'Нужна ссылка на канал, а не на раздел сайта.',
  )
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

test('pluralizeStreams uses Russian plural forms', () => {
  assert.equal(pluralizeStreams(1), '1 стрим')
  assert.equal(pluralizeStreams(2), '2 стрима')
  assert.equal(pluralizeStreams(5), '5 стримов')
  assert.equal(pluralizeStreams(11), '11 стримов')
  assert.equal(pluralizeStreams(21), '21 стрим')
})
