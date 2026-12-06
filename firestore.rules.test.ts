import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  sanitizeBookmarkDocInput,
  sanitizeUserProfileDocInput,
  SCHEMA_LIMITS,
} from './src/utils/firestoreData';

test('firestore.rules enforces default-deny, verified/password auth, strict keys, badges bounds, and no blanket list', () => {
  const rules = fs.readFileSync(new URL('./firestore.rules', import.meta.url), 'utf8');
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  assert.match(rules, /request\.auth\.token\.firebase\.sign_in_provider == 'password'/);
  assert.match(rules, /allow list:\s*if false;/);
  assert.match(rules, /resource\.data\.ownerId == request\.auth\.uid/);
  assert.match(rules, /exists\(\/databases\/\$\(database\)\/documents\/users\/\$\(userId\)\)/);
  assert.match(rules, /affectedKeys\(\)\.hasOnly/);
  assert.match(rules, /data\.badges is list\s*&& data\.badges\.size\(\) <= 24/);
  assert.match(rules, /data\.bannerUrl is string\s*&& data\.bannerUrl\.size\(\) <= 150000/);
});

test('Dirty Dozen payload bounds match firebase-blueprint.json schema limits including bannerUrl and badges', () => {
  const longName = 'x'.repeat(150);
  const longImage = 'data:image/png;base64,' + 'A'.repeat(SCHEMA_LIMITS.MAX_MEDIA_LENGTH + 50);
  const longBanner = 'data:image/png;base64,' + 'B'.repeat(SCHEMA_LIMITS.MAX_BANNER_LENGTH + 50);

  const profilePayload = sanitizeUserProfileDocInput('userA', {
    displayName: longName,
    handle: '@sora',
    bio: 'b'.repeat(300),
    avatarUrl: longImage,
    bannerUrl: longBanner,
    statusText: 'In Focus',
    statusEnabled: true,
    theme: 'day',
    ambientVolume: 2.5,
  });

  assert.equal(profilePayload.displayName.length, SCHEMA_LIMITS.DISPLAY_NAME_MAX);
  assert.equal(profilePayload.bio.length, SCHEMA_LIMITS.BIO_MAX);
  assert.equal(profilePayload.avatarUrl, '');
  assert.equal(profilePayload.bannerUrl, '');
  assert.equal(profilePayload.ambientVolume, 1);
  assert.ok(Array.isArray(profilePayload.badges));
  assert.equal(profilePayload.badges.length, 6);

  const bookmarkPayload = sanitizeBookmarkDocInput('userA', {
    name: longName,
    url: 'https://linear.app',
    category: 'Work',
    customIcon: '✦',
    customImage: longImage,
    clientCreatedAt: 1700000000000,
  });

  assert.equal(bookmarkPayload.name.length, SCHEMA_LIMITS.BOOKMARK_NAME_MAX);
  assert.equal(bookmarkPayload.customImage, '');
  assert.equal(bookmarkPayload.ownerId, 'userA');
});
