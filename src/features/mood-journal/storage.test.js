import test from 'node:test';
import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { journalStore, groupChats, getDays } from './storage.js';

test('grouped messages display oldest first within the latest chat', () => {
  const entries = [
    { id: 'b', chatId: 'old', content: '  More\nthoughts  ' },
    { id: 'new', chatId: 'new' },
    { id: 'old', chatId: 'old', content: 'First' },
  ];
  const chats = groupChats(entries);
  assert.deepEqual(chats.map(chat => chat.id), ['old', 'new']);
  assert.deepEqual(chats[0].messages, [entries[2], entries[0]]);
  const createdAt = new Date().toISOString();
  assert.equal(getDays([{ mood: 5, createdAt }, { mood: 1, createdAt }], 7)[6].mood, 5);
});

test('import retains originals on failure and retries with stable account keys', async t => {
  const createdAt = new Date().toISOString();
  const data = new Map([
    ['romsay.moods', JSON.stringify([{ id: 'm', mood: 3, createdAt }])],
    ['romsay.journal', JSON.stringify([{ id: 'e', chatId: 'old', content: 'First', createdAt }])],
  ]);
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  });
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => data.get(key) ?? null, removeItem: key => data.delete(key),
  }});
  const calls = [];
  const db = createClient('https://example.supabase.co', 'test', {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: async (url, options) => {
      calls.push({ url: new URL(url), body: JSON.parse(options.body ?? 'null'), headers: new Headers(options.headers) });
      return calls.length === 2 ? new Response('{}', { status: 400 }) : new Response(null, { status: 201 });
    }},
  });
  const store = journalStore(db, 'owner');
  assert.throws(() => store.saveMood(6));
  assert.throws(() => store.saveEntry('   '));
  assert.throws(() => store.updateEntry('e', '   '));
  await assert.rejects(store.importBrowser());
  assert.equal(data.size, 2);
  await store.importBrowser();
  assert.equal(data.size, 0);
  assert.deepEqual(calls[0].body, calls[2].body);
  assert.equal(calls[0].url.searchParams.get('on_conflict'), 'user_id,legacy_id');
  assert.match(calls[1].headers.get('prefer'), /ignore-duplicates/);
  assert.deepEqual(calls[3].body[0], {
    user_id: 'owner', id: 'e', chat_id: 'old', content: 'First', created_at: createdAt,
  });
  await store.updateEntry('e', '  More\nthoughts  ');
  assert.deepEqual(calls[4].body, { content: '  More\nthoughts  ' });
  assert.equal(calls[4].url.searchParams.get('user_id'), 'eq.owner');
  await store.deleteChat('old');
  assert.equal(calls[5].url.searchParams.get('chat_id'), 'eq.old');
});
