import { supabase } from '../../../../auth/supabase';

const table = () => supabase.from('romsay_reflections');
const fields = 'id,promptIndex:prompt_index,promptText:prompt_text,note,mood,savedAt:saved_at';

export async function loadReflections(userId) {
  const entries = [];
  const size = 100;
  for (let start = 0; ; start += size) {
    const { data, error } = await table().select(fields).eq('user_id', userId)
      .order('saved_at', { ascending: false }).order('id').range(start, start + size - 1);
    if (error) throw error;
    entries.push(...data);
    if (data.length < size) return entries;
  }
}

export async function insertReflections(userId, entries) {
  const rows = entries.map(entry => ({
    user_id: userId,
    id: entry.id,
    prompt_index: entry.promptIndex,
    prompt_text: entry.promptText,
    note: entry.note,
    mood: entry.mood,
    saved_at: entry.savedAt,
  }));
  const { error } = await table().upsert(rows, {
    onConflict: 'user_id,id',
    ignoreDuplicates: true,
  });
  if (error) throw error;
}

export async function deleteReflections(userId, id) {
  let query = table().delete().eq('user_id', userId);
  if (id != null) query = query.eq('id', id);
  const { error } = await query;
  if (error) throw error;
}
