import { useEffect, useState } from 'react';
import {
  getEntries,
  saveMood,
  saveEntry,
  deleteEntry,
  deleteAll,
  lastSevenDays,
} from './storage';
import './mood-journal.css';
import MoodChart from './MoodChart';

const moodNames = ['Very low', 'Low', 'Okay', 'Good', 'Great'];
const saveError = 'Could not save. Check your browser settings.';

export default function MoodJournal() {
  const [days, setDays] = useState(lastSevenDays);
  const [entries, setEntries] = useState(getEntries);
  const [text, setText] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    document.title = 'Mood Tracker & Journal | Romsay';
  }, []);

  function refresh() {
    setDays(lastSevenDays());
    setEntries(getEntries());
  }

  function chooseMood(mood) {
    setMessage(saveMood(mood) ? '' : saveError);
    refresh();
  }

  function submit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    if (saveEntry(text)) {
      setText('');
      setMessage('Entry saved.');
    } else {
      setMessage(saveError);
    }
    refresh();
  }

  function removeEntry(id) {
    if (!window.confirm('Delete this entry?')) return;
    deleteEntry(id);
    refresh();
  }

  function removeAll() {
    if (!window.confirm('Delete all your moods and entries?')) return;
    deleteAll();
    setMessage('');
    refresh();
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
      <p>Saved only in this browser. Anyone who uses this browser can see your entries.</p>
      <p role="status">{message}</p>

      <div className="mood-card">
        <h2>How are you feeling today?</h2>
        <div className="mood-options">
          {moodNames.map((name, i) => (
            <button key={name} aria-pressed={days[6].mood === i + 1} onClick={() => chooseMood(i + 1)}>
              {name}
            </button>
          ))}
        </div>
      </div>

      <MoodChart />
      
      <div className="mood-card">
        <h2>Journal</h2>
        <form onSubmit={submit}>
          <textarea
            rows="5"
            aria-label="Journal entry"
            placeholder="Write what's on your mind..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button className="mood-save" type="submit">
            Save
          </button>
        </form>
        {entries.map((entry) => (
          <article key={entry.id}>
            <small>{new Date(entry.createdAt).toLocaleString('en-GB')}</small>
            <p>{entry.content}</p>
            <button onClick={() => removeEntry(entry.id)}>Delete</button>
          </article>
        ))}
      </div>

      <button className="mood-delete-all" onClick={removeAll}>
        Delete all my data
      </button>
    </section>
  );
}
