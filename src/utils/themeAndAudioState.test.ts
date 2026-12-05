import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampVolume,
  DEFAULT_AMBIENT_VOLUME,
  parseStoredVolume,
  parseThemeMode,
} from './themeAndAudioState';

test('parseThemeMode defaults to day and accepts night', () => {
  assert.equal(parseThemeMode('night'), 'night');
  assert.equal(parseThemeMode('day'), 'day');
  assert.equal(parseThemeMode(null), 'day');
  assert.equal(parseThemeMode('invalid'), 'day');
});

test('clampVolume bounds values cleanly between 0 and 1', () => {
  assert.equal(clampVolume(-0.4), 0);
  assert.equal(clampVolume(1.5), 1);
  assert.equal(clampVolume(0.356), 0.36);
  assert.equal(clampVolume(Number.NaN), DEFAULT_AMBIENT_VOLUME);
});

test('parseStoredVolume parses valid stored numbers and falls back safely', () => {
  assert.equal(parseStoredVolume('0.7'), 0.7);
  assert.equal(parseStoredVolume('2'), 1);
  assert.equal(parseStoredVolume(null), DEFAULT_AMBIENT_VOLUME);
  assert.equal(parseStoredVolume('abc'), DEFAULT_AMBIENT_VOLUME);
});
