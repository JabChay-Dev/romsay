import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../../auth/AuthContext';
import { conversationWindow, sendSoraMessages } from '../services/soraService';
import { getConversation, loadMessages, saveMessage, setMessageStatus, clearMessages } from '../services/conversationStore';

export default function useSoraChat() {
  const { user, session } = useAuth();
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const busy = useRef(false);
  const activeUser = useRef(user.id);
  activeUser.current = user.id;
  useEffect(() => {
    let alive = true;
    busy.current = false;
    setMessages([]); setConversationId(null); setLoading(true); setError('');
    (async () => {
      try {
        const id = await getConversation(user.id);
        const rows = await loadMessages(id);
        if (alive) { setConversationId(id); setMessages(rows); }
      } catch { if (alive) setError('Could not load your private chat. Please refresh and try again.'); }
      finally { if (alive) setLoading(false); }
    })();
    return () => { alive = false; };
  }, [user.id]);
  async function sendMessage(text, onSaved) {
    if (!text.trim() || busy.current || !conversationId || !session?.access_token) return;
    busy.current = true; setError(''); setLoading(true);
    const userMessage = { id: crypto.randomUUID(), role: 'user', content: text.trim(), status: 'pending' };
    const responseId = crypto.randomUUID();
    let saved = false;
    try {
      await saveMessage(conversationId, userMessage); saved = true;
      if (activeUser.current !== user.id) return;
      setMessages(previous => [...previous, userMessage]);
      onSaved?.();
      // Keep only complete user/assistant pairs. Failed or interrupted turns remain visible
      // but must not violate the server's alternating-message validation.
      const history = [];
      for (let i = 0; i < messages.length - 1; i++) {
        const first = messages[i], second = messages[i + 1];
        if (first.role === 'user' && !first.failed && first.status !== 'pending' && second.role === 'assistant' && !second.failed) {
          history.push(first, second); i++;
        }
      }
      const active = [...history, userMessage];
      const { recent, recap } = conversationWindow(active);
      let last = { id: responseId, role: 'assistant', content: '' };
      await sendSoraMessages(recent, { recap, accessToken: session.access_token }, (content, safety, page) => {
        last = { ...last, content, safety: safety ?? last.safety, page: page ?? last.page };
        if (activeUser.current !== user.id) return;
        setMessages(previous => [...previous.filter(m => m.id !== responseId), last]);
      });
      if (activeUser.current !== user.id) return;
      await setMessageStatus(userMessage.id, conversationId, 'complete');
      await saveMessage(conversationId, last);
      if (activeUser.current !== user.id) return;
      setMessages(previous => previous.map(m => m.id === userMessage.id ? { ...m, status: 'complete' } : m));
    } catch (err) {
      if (activeUser.current !== user.id) return;
      if (saved) { try { await setMessageStatus(userMessage.id, conversationId, 'failed'); } catch { /* Pending is treated as failed when reloaded. */ } }
      setMessages(previous => previous.filter(m => m.id !== responseId).map(m => m.id === userMessage.id ? { ...m, failed: true, status: 'failed' } : m));
      setError(saved ? 'The reply could not be completed or saved. Your message is kept; please try again.' : 'Your message could not be saved. Please check your connection and try again.');
    } finally { if (activeUser.current === user.id) { busy.current = false; setLoading(false); } }
    return saved;
  }
  async function clearChat() {
    if (busy.current || !conversationId || !window.confirm('Clear all messages in your current Sora conversation? This cannot be undone.')) return;
    busy.current = true; setLoading(true); setError('');
    try { await clearMessages(conversationId); if (activeUser.current === user.id) setMessages([]); }
    catch { if (activeUser.current === user.id) setError('Could not clear this conversation. Please try again.'); }
    finally { if (activeUser.current === user.id) { busy.current = false; setLoading(false); } }
  }
  return { messages, loading: loading || !conversationId, error, sendMessage, clearChat };
}
