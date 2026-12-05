import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTIVE_SESSION_KEY,
  createAccount,
  getActiveSessionAccount,
  signInAccount,
  signOutSession,
  StorageBackend,
  updateAccountData,
  USERS_STORAGE_KEY,
} from './accountStore';

function createMemoryStorage(): StorageBackend {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

test('createAccount validates inputs, rejects duplicates, and logs user in with empty bookmarks', () => {
  const storage = createMemoryStorage();

  const shortUser = createAccount('a', 'secret', 'day', storage);
  assert.equal(shortUser.ok, false);

  const shortPass = createAccount('sora', '12', 'day', storage);
  assert.equal(shortPass.ok, false);

  const created = createAccount('Sora', 'sakura123', 'night', storage);
  assert.equal(created.ok, true);
  assert.equal(created.account?.normalizedUsername, 'sora');
  assert.equal(created.account?.data.bookmarks.length, 0);
  assert.equal(created.account?.data.theme, 'night');
  assert.equal(storage.getItem(ACTIVE_SESSION_KEY), 'sora');

  // Case-insensitive duplicate check
  const duplicate = createAccount('sora', 'otherpass', 'day', storage);
  assert.equal(duplicate.ok, false);
});

test('signInAccount verifies credentials and restores exact user profile, PFP, bookmarks, and theme', () => {
  const storage = createMemoryStorage();

  const res = createAccount('Mika', 'moonlight', 'day', storage);
  assert.equal(res.ok, true);
  assert.ok(res.account);

  // Persist custom profile, Base64 PFP, bookmark, and Night theme
  const updatedOk = updateAccountData(
    'mika',
    {
      version: 1,
      profile: {
        displayName: 'Mika Tan',
        handle: '@mika',
        bio: 'Curated design links',
        avatarUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJ',
        statusText: 'Night Owl',
        statusEnabled: true,
      },
      bookmarks: [
        {
          id: 'b1',
          name: 'Are.na',
          url: 'https://are.na',
          category: 'Favorites',
          createdAt: 100,
        },
      ],
      theme: 'night',
      ambientVolume: 0.65,
    },
    storage
  );
  assert.equal(updatedOk, true);

  // Simulate page reload via getActiveSessionAccount
  const reloaded = getActiveSessionAccount(storage);
  assert.equal(reloaded?.data.profile.displayName, 'Mika Tan');
  assert.equal(reloaded?.data.profile.bio, 'Curated design links');
  assert.ok(reloaded?.data.profile.avatarUrl.startsWith('data:image/png;base64,'));
  assert.equal(reloaded?.data.bookmarks.length, 1);
  assert.equal(reloaded?.data.theme, 'night');

  // Sign out, verify session cleared while users remain stored
  signOutSession(storage);
  assert.equal(getActiveSessionAccount(storage), null);
  assert.ok(storage.getItem(USERS_STORAGE_KEY));

  // Wrong password fails
  const badLogin = signInAccount('mika', 'wrongpass', storage);
  assert.equal(badLogin.ok, false);

  // Correct password restores full data
  const goodLogin = signInAccount('MIKA', 'moonlight', storage);
  assert.equal(goodLogin.ok, true);
  assert.equal(goodLogin.account?.data.profile.displayName, 'Mika Tan');
  assert.equal(goodLogin.account?.data.bookmarks[0]?.name, 'Are.na');
});
