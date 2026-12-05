import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createCustomBadge,
  createDefaultBadges,
  deleteCustomBadge,
  moveBadgeByOffset,
  PRESET_BADGES,
  reorderBadgesByIds,
  sanitizeBadgesList,
  toggleBadgeVisibility,
} from './badgeLogic';

test('createDefaultBadges includes all 6 requested presets in order', () => {
  const badges = createDefaultBadges();
  assert.deepEqual(
    badges.map((b) => b.id),
    ['owner', 'winter', 'blue', 'sak', 'xmas', 'ily']
  );
  assert.equal(badges.find((b) => b.id === 'sak')?.enabled, true);
  assert.equal(badges.length, PRESET_BADGES.length);
});

test('toggleBadgeVisibility flips enabled state only for the target badge', () => {
  const initial = createDefaultBadges();
  const toggled = toggleBadgeVisibility(initial, 'owner');
  assert.equal(toggled.find((b) => b.id === 'owner')?.enabled, true);
  assert.equal(toggled.find((b) => b.id === 'winter')?.enabled, false);
});

test('moveBadgeByOffset and reorderBadgesByIds preserve exact display sequence', () => {
  const initial = createDefaultBadges();
  const movedLeft = moveBadgeByOffset(initial, 'sak', -1);
  assert.deepEqual(
    movedLeft.map((b) => b.id),
    ['owner', 'winter', 'sak', 'blue', 'xmas', 'ily']
  );

  const dragged = reorderBadgesByIds(movedLeft, 'ily', 'owner');
  assert.deepEqual(
    dragged.map((b) => b.id),
    ['ily', 'owner', 'winter', 'sak', 'blue', 'xmas']
  );
});

test('createCustomBadge validates, appends enabled badge, and deleteCustomBadge protects presets', () => {
  const initial = createDefaultBadges();
  const bad = createCustomBadge(initial, { label: '   ', tone: 'gold' });
  assert.equal(bad.ok, false);

  const dup = createCustomBadge(initial, { label: 'Owner', tone: 'gold' });
  assert.equal(dup.ok, false);

  const created = createCustomBadge(initial, {
    label: 'cozy',
    symbol: '☾',
    tone: 'lavender',
  });
  assert.equal(created.ok, true);
  assert.ok(created.badges);
  assert.ok(created.created);
  assert.equal(created.created?.enabled, true);
  assert.equal(created.created?.isPreset, false);

  // Deleting a preset should be a no-op
  const afterPresetDelete = deleteCustomBadge(created.badges!, 'owner');
  assert.equal(afterPresetDelete.length, created.badges!.length);

  // Deleting the custom badge removes it cleanly
  const afterCustomDelete = deleteCustomBadge(
    afterPresetDelete,
    created.created!.id
  );
  assert.equal(afterCustomDelete.length, initial.length);
});

test('sanitizeBadgesList preserves custom order and backfills missing presets', () => {
  const sanitized = sanitizeBadgesList([
    {
      id: 'custom-night',
      label: 'night owl',
      symbol: '☾',
      tone: 'lavender',
      enabled: true,
      isPreset: false,
    },
    {
      id: 'ily',
      label: 'tampered',
      symbol: 'x',
      tone: 'gold',
      enabled: true,
      isPreset: true,
    },
  ]);

  assert.equal(sanitized[0].id, 'custom-night');
  assert.equal(sanitized[1].id, 'ily');
  // Preset integrity preserved
  assert.equal(sanitized[1].label, 'ily');
  assert.equal(sanitized[1].tone, 'rose');
  assert.equal(sanitized[1].enabled, true);
  // Missing presets appended as disabled
  assert.equal(sanitized.length, PRESET_BADGES.length + 1);
  assert.equal(sanitized.find((b) => b.id === 'owner')?.enabled, false);
});
