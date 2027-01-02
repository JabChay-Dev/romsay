export function groupChats(entries) {
  const chats = new Map();
  for (const entry of entries) {
    const id = entry.chatId;
    if (!chats.has(id)) chats.set(id, { id, messages: [] });
    chats.get(id).messages.push(entry);
  }
  for (const chat of chats.values()) chat.messages.reverse();
  return [...chats.values()];
}

export function journalStore(db, userId) {
  const journal = 'romsay_journal';
  const moods = 'romsay_moods';
  const owned = query => query.eq('user_id', userId);
  const owner = { user_id: userId };

  async function history(table, fields) {
    const rows = [];
    for (;;) {
      const { data, error } = await owned(db.from(table).select(fields))
        .order('created_at', { ascending: false }).order('id', { ascending: false })
        .range(rows.length, rows.length + 499);
      if (error) throw error;
      rows.push(...data);
      if (data.length < 500) return rows;
    }
  }

  return {
    async load() {
      const [ratings, entries] = await Promise.all([
        history(moods, 'mood,createdAt:created_at'),
        history(journal, 'id,chatId:chat_id,content,createdAt:created_at'),
      ]);
      return { moods: ratings, chats: groupChats(entries) };
    },
    saveMood(mood) {
      if (!Number.isInteger(mood) || mood < 1 || mood > 5) throw Error('Invalid mood');
      return db.from(moods).insert({ ...owner, mood }).throwOnError();
    },
    saveEntry(content) {
      if (!content.trim()) throw Error('Empty entry');
      const id = crypto.randomUUID();
      return db.from(journal).insert({ ...owner, id, chat_id: id, content }).throwOnError();
    },
    updateEntry(id, content) {
      if (!content.trim()) throw Error('Empty entry');
      return owned(db.from(journal).update({ content })).eq('id', id)
        .select('id').single().throwOnError();
    },
    deleteChat(id) {
      return owned(db.from(journal).delete()).eq('chat_id', id).throwOnError();
    },
    deleteAll() {
      return db.rpc('clear_mood_journal', { owner_id: userId }).throwOnError();
    },
    async importBrowser() {
      const snapshots = browserKeys.map(key => localStorage.getItem(key));
      const [ratings, entries] = snapshots.map(raw => {
        const items = raw === null ? [] : JSON.parse(raw);
        const ids = new Set();
        for (const item of items) {
          if (!item.id || ids.has(item.id) || !Number.isFinite(Date.parse(item.createdAt)))
            throw Error('Invalid browser history');
          ids.add(item.id);
        }
        return items;
      });
      // Keep both originals on failure. Repeating an import never overwrites edits.
      if (ratings.length) await db.from(moods).upsert(ratings.map(item => ({
        ...owner, legacy_id: item.id, mood: item.mood, created_at: item.createdAt,
      })), { onConflict: 'user_id,legacy_id', ignoreDuplicates: true }).throwOnError();
      if (entries.length) await db.from(journal).upsert(entries.map(item => ({
        ...owner, id: item.id, chat_id: item.chatId ?? item.id,
        content: item.content, created_at: item.createdAt,
      })), { onConflict: 'user_id,id', ignoreDuplicates: true }).throwOnError();
      browserKeys.forEach((key, i) => {
        if (localStorage.getItem(key) === snapshots[i]) localStorage.removeItem(key);
      });
    },
  };
}

const browserKeys = ['romsay.moods', 'romsay.journal'];
export function hasBrowserHistory() {
  try {
    return browserKeys.some(key => !!localStorage.getItem(key));
  } catch {
    return false;
  }
}

// One item per day, oldest first, using the latest mood of each day
export function getDays(moods, count) {
  return Array.from({ length: count }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (count - 1 - i));
    const found = moods.find(
      (m) => new Date(m.createdAt).toDateString() === date.toDateString(),
    );
    return { date, mood: found ? found.mood : null };
  });
}
