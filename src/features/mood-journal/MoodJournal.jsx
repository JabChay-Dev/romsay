import { useEffect, useState } from 'react';
import { journalStore, getDays, hasBrowserHistory } from './storage';
import { useAuth } from '../../auth/AuthContext';
import { supabase } from '../../auth/supabase';
import './mood-journal.css';
import MoodChart from './MoodChart';

const moodNames = ['Very low', 'Low', 'Okay', 'Good', 'Great'];
const saveError = 'Could not save. Check your connection and try again.';

function JournalMessage({ entry, run, store }) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');

  async function save(e) {
    e.preventDefault();
    const text = e.currentTarget.elements.content.value;
    if (!text.trim()) return setError('Enter some text before saving.');
    if (!await run(() => store.updateEntry(entry.id, text))) return setError(saveError);
    setEditing(false);
  }

  if (editing) return (
    <form onSubmit={save}>
      <textarea name="content" aria-label="Edit message" rows="4"
        defaultValue={entry.content} autoFocus required />
      {error && <p role="alert">{error}</p>}
      <div className="journal-actions">
        <button type="submit" className="mood-save">Save changes</button>
        <button type="button" onClick={() => setEditing(false)}>Cancel</button>
      </div>
    </form>
  );

  return (
    <article>
      <p>{entry.content}</p>
      <div className="journal-actions">
        <small>{new Date(entry.createdAt).toLocaleString('en-GB')}</small>
        <button type="button" onClick={() => { setError(''); setEditing(true); }}>Edit</button>
      </div>
    </article>
  );
}

export default function MoodJournal() {
  const { user, loading, authError } = useAuth();
  if (loading) return <p role="status">Loading...</p>;
  if (!user) return (
    <section className="mood-journal container">
      <h1>Mood tracker &amp; journal</h1>
      {authError || <a className="button" href="/login?next=/mood">Sign in to access your journal</a>}
    </section>
  );
  return <AccountJournal key={user.id} user={user} />;
}

function AccountJournal({ user }) {
  const [store] = useState(() => journalStore(supabase, user.id));
  const [history, setHistory] = useState({ moods: [], chats: [] });
  const [busy, setBusy] = useState(true);
  const [status, setStatus] = useState('');
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);
  const [legacy, setLegacy] = useState(hasBrowserHistory);
  const days = getDays(history.moods, 30);

  useEffect(() => {
    document.title = 'Mood Tracker & Journal | Romsay';
    let active = true;
    store.load().then(data => {
      if (active) setHistory(data);
    }).catch(() => {
      if (active) setFailed(true);
    }).finally(() => {
      if (active) setBusy(false);
    });
    return () => { active = false; };
  }, [store]);

  async function run(action) {
    if (busy) return false;
    setBusy(true);
    setMessage('');
    setStatus('');
    try {
      if (action) await action();
      try {
        setHistory(await store.load());
        setFailed(false);
      } catch {
        setFailed(true);
      }
      return true;
    } catch {
      setMessage('Could not complete the change. Refresh to check your saved data.');
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const text = form.elements.content.value;
    if (text.trim() && await run(() => store.saveEntry(text))) {
      form.reset();
      setStatus('Saved.');
    }
  }

  async function importHistory() {
    if (!window.confirm('Move all moods and journal entries from this browser to ' +
      (user.email || 'your account') + ' and remove the browser copies? Only continue if all records are yours.')) return;
    if (await run(store.importBrowser)) setLegacy(hasBrowserHistory());
  }

  function removeChat(id) {
    if (window.confirm('Delete this entry and all its messages?')) run(() => store.deleteChat(id));
  }

  function removeAll() {
    if (window.confirm('Delete all moods and journal entries in your account?')) run(store.deleteAll);
  }

  return (
    <section className="mood-journal container" aria-labelledby="mood-title">
      <p className="eyebrow">
        <span className="eyebrow-line" />
        YOUR SPACE
      </p>
      <h1 id="mood-title">
        Mood tracker & <em>journal</em>
      </h1>
      <p role="status">{busy ? 'Syncing...' : message}</p>
      {failed && <button disabled={busy} onClick={() => run()}>Could not load your journal. Retry</button>}
      <fieldset disabled={busy || failed} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
      {legacy && <button onClick={importHistory}>Import older records from this browser</button>}

      <div className="mood-card">
        <h2>How are you feeling today?</h2>
        <div className="mood-options">
          {moodNames.map((name, i) => (
            <button key={name} aria-pressed={days[29].mood === i + 1} onClick={() => run(() => store.saveMood(i + 1))}>
              {name}
            </button>
          ))}
        </div>
      </div>

      <MoodChart days={days} />
      
      <div className="mood-card">
        <h2>Journal</h2>
        <form onSubmit={submit}>
          <textarea name="content" rows="3" aria-label="Journal entry"
            placeholder="What's on your mind?" required onInput={() => setStatus('')} />
          <div className="journal-actions">
            <button className="mood-save" type="submit">Save</button>
            <small role="status">{status || 'Saved to your account'}</small>
          </div>
        </form>
        {history.chats.map(chat => (
          <details className="journal-entry" key={chat.id}>
            <summary>
              <span>{chat.messages[0].content}</span>
              <small>{new Date(chat.messages[0].createdAt).toLocaleDateString('en-GB', {
                day: 'numeric', month: 'short', year: 'numeric',
              })}</small>
            </summary>
            {chat.messages.map(entry => (
              <JournalMessage key={entry.id} entry={entry} run={run} store={store} />
            ))}
            <button type="button" onClick={() => removeChat(chat.id)}>Delete entry</button>
          </details>
        ))}
      </div>

      <button className="mood-delete-all" onClick={removeAll}>
        Delete all my moods and journal entries
      </button>
      </fieldset>
    </section>
  );
}
