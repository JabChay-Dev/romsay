import { useState } from 'react';
import { ArrowUp } from 'lucide-react';
export default function ChatInput({ onSend, loading }) {
  const [value, setValue] = useState('');
  function submit(event) {
    event.preventDefault();
    const text = value.trim();
    if (!text || loading) return;
    onSend(text, () => {
      setValue(current => current === value ? '' : current);
    });
  }
  return (
    <form className="sora-composer" onSubmit={submit}>
      <label className="sora-sr-only" htmlFor="sora-input">
        Message Sora
      </label>
      <input
        id="sora-input"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Message Sora…"
        maxLength={4000}
        autoComplete="off"
      />
      <button type="submit" disabled={loading || !value.trim()} aria-label="Send message">
        <ArrowUp size={21} aria-hidden="true" />
        <span>Send</span>
      </button>
    </form>
  );
}
