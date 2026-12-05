import test from 'node:test';
import assert from 'node:assert/strict';
import {
  collectCategories,
  extractDomain,
  filterBookmarks,
  getFaviconUrl,
  normalizeUrl,
  parseImportedLauncherState,
  sanitizeMediaUrl,
  serializeLauncherState,
  validateBookmarkInput,
} from './launcherLogic';
import { BookmarkItem, INITIAL_LAUNCHER_STATE } from '../types/launcher';

test('normalizeUrl prepends https and rejects unsafe protocols', () => {
  assert.equal(normalizeUrl('github.com'), 'https://github.com/');
  assert.equal(normalizeUrl('https://linear.app/inbox'), 'https://linear.app/inbox');
  assert.equal(normalizeUrl('http://localhost:3000'), 'http://localhost:3000/');
  assert.equal(normalizeUrl('javascript:alert(1)'), null);
  assert.equal(normalizeUrl('not a url'), null);
  assert.equal(normalizeUrl('   '), null);
});

test('extractDomain and getFaviconUrl strip www cleanly', () => {
  assert.equal(extractDomain('https://www.nytimes.com/section/arts'), 'nytimes.com');
  assert.equal(
    getFaviconUrl('https://www.figma.com/files'),
    'https://www.google.com/s2/favicons?domain=figma.com&sz=128'
  );
});

test('sanitizeMediaUrl allows image/GIF URLs and data URLs and rejects unsafe schemes', () => {
  assert.equal(
    sanitizeMediaUrl('https://media.giphy.com/media/abc/giphy.gif'),
    'https://media.giphy.com/media/abc/giphy.gif'
  );
  assert.equal(
    sanitizeMediaUrl('data:image/gif;base64,R0lGODlhAQABAIAAAAUEBAAAACwAAAAAAQABAAACAkQBADs='),
    'data:image/gif;base64,R0lGODlhAQABAIAAAAUEBAAAACwAAAAAAQABAAACAkQBADs='
  );
  assert.equal(sanitizeMediaUrl('javascript:alert(1)'), '');
});

test('validateBookmarkInput validates required fields and normalizes values including customImage', () => {
  const invalid = validateBookmarkInput({ name: '  ', url: 'bad', category: '' });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.url);
  assert.ok(invalid.errors.category);

  const valid = validateBookmarkInput({
    name: '  Notion  ',
    url: 'notion.so',
    category: '  Favorites ',
    customIcon: ' ✦ ',
    customImage: 'media.giphy.com/media/test/giphy.gif',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.normalized, {
    name: 'Notion',
    url: 'https://notion.so/',
    category: 'Favorites',
    customIcon: '✦',
    customImage: 'https://media.giphy.com/media/test/giphy.gif',
  });
});

test('collectCategories preserves defaults without Tools and appends custom user tags', () => {
  const bookmarks: BookmarkItem[] = [
    {
      id: '1',
      name: 'Figma',
      url: 'https://figma.com',
      category: 'Design',
      createdAt: 1,
    },
    {
      id: '2',
      name: 'GitHub',
      url: 'https://github.com',
      category: 'Favorites',
      createdAt: 2,
    },
  ];

  assert.deepEqual(collectCategories(bookmarks), [
    'All',
    'Most Visited',
    'Favorites',
    'Design',
  ]);
});

test('filterBookmarks filters by category and search query', () => {
  const bookmarks: BookmarkItem[] = [
    {
      id: '1',
      name: 'Linear',
      url: 'https://linear.app',
      category: 'Most Visited',
      createdAt: 1,
    },
    {
      id: '2',
      name: 'Are.na',
      url: 'https://www.are.na',
      category: 'Favorites',
      createdAt: 2,
    },
  ];

  assert.equal(filterBookmarks(bookmarks, 'All', '').length, 2);
  assert.equal(filterBookmarks(bookmarks, 'Favorites', '').length, 1);
  assert.equal(filterBookmarks(bookmarks, 'All', 'linear.app')[0]?.id, '1');
  assert.equal(filterBookmarks(bookmarks, 'Favorites', 'linear').length, 0);
});

test('serializeLauncherState and parseImportedLauncherState round-trip and reject malformed JSON', () => {
  assert.equal(INITIAL_LAUNCHER_STATE.bookmarks.length, 0);

  const sample = {
    ...INITIAL_LAUNCHER_STATE,
    profile: {
      ...INITIAL_LAUNCHER_STATE.profile,
      displayName: 'Akira',
      handle: '@akira',
    },
    bookmarks: [
      {
        id: 'b1',
        name: 'Read.cv',
        url: 'https://read.cv',
        category: 'Favorites',
        customImage: 'https://example.com/icon.gif',
        createdAt: 1000,
      },
    ],
  };

  const json = serializeLauncherState(sample);
  const parsed = parseImportedLauncherState(json);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.state?.profile.displayName, 'Akira');
  assert.equal(parsed.state?.bookmarks[0]?.url, 'https://read.cv/');
  assert.equal(
    parsed.state?.bookmarks[0]?.customImage,
    'https://example.com/icon.gif'
  );

  const badJson = parseImportedLauncherState('{broken');
  assert.equal(badJson.ok, false);

  const unsafeBookmark = parseImportedLauncherState(
    JSON.stringify({
      bookmarks: [{ name: 'Bad', url: 'javascript:alert(1)', category: 'Favorites' }],
    })
  );
  assert.equal(unsafeBookmark.ok, false);
});
