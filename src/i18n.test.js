import assert from 'node:assert/strict'
import test from 'node:test'
import {
  createTranslator,
  formatStreamCount,
  getLanguageName,
  LANGUAGE_NAMES,
} from './i18n.js'

test('createTranslator returns localized interface strings', () => {
  assert.equal(createTranslator('ru')('form.submit'), 'Добавить')
  assert.equal(createTranslator('en')('form.submit'), 'Add')
  assert.equal(createTranslator('en')('section.title'), 'Your grid')
})

test('createTranslator interpolates values', () => {
  const translate = createTranslator('en')
  assert.equal(
    translate('form.hint', { host: 'twitch.tv' }),
    'Paste a twitch.tv link or enter a channel name.',
  )
  assert.equal(
    translate('form.duplicate', { channel: 'xqc' }),
    'Channel xqc is already in the grid.',
  )
})

test('createTranslator falls back to English and then to the key', () => {
  const translate = createTranslator('unknown')
  assert.equal(translate('form.submit'), 'Add')
  assert.equal(translate('missing.key'), 'missing.key')
})

test('formatStreamCount applies Russian plural rules', () => {
  assert.equal(formatStreamCount('ru', 1), '1 стрим')
  assert.equal(formatStreamCount('ru', 2), '2 стрима')
  assert.equal(formatStreamCount('ru', 5), '5 стримов')
  assert.equal(formatStreamCount('ru', 11), '11 стримов')
  assert.equal(formatStreamCount('ru', 21), '21 стрим')
})

test('formatStreamCount applies English plural rules', () => {
  assert.equal(formatStreamCount('en', 1), '1 stream')
  assert.equal(formatStreamCount('en', 2), '2 streams')
  assert.equal(formatStreamCount('en', 11), '11 streams')
})

test('language names stay recognizable in their own language', () => {
  assert.equal(getLanguageName('ru'), LANGUAGE_NAMES.ru)
  assert.equal(getLanguageName('en'), LANGUAGE_NAMES.en)
})
