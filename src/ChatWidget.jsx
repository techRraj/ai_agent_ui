/**
 * 💬 Floating chat assistant — professional project consultant look.
 * No robot icons. Clean SVG avatar. Amber FAB with chat bubble icon.
 */
import { useState, useEffect, useRef } from 'react';
import './ChatWidget.css';

const WELCOME = {
  eng: (b) =>
    `Welcome to ${b}! I'm your project consultant. May I know what you're planning — new construction, interior, or renovation?`,
  hin: (b) =>
    `${b} mein aapka swagat! Main aapka project consultant hu. Aap kya banwana chahte hain — naya ghar, interior, ya renovation?`,
  'hin-eng': (b) =>
    `${b} mein aapka swagat! Main aapka project consultant hu. Bataiye — naya construction, interior, ya renovation chahiye?`,
};

const PLACEHOLDERS = {
  eng: 'Type your message...',
  hin: 'अपना संदेश लिखें...',
  'hin-eng': 'Apna message type karein...',
};

const LANGS = [
  { value: 'hin-eng', label: 'Hinglish' },
  { value: 'eng', label: 'English' },
  { value: 'hin', label: 'हिंदी' },
];

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/* Clean SVG icons */
const IconChatFAB = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
  </svg>
);

const IconSend = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const IconClose = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
);

const IconBuildingMark = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 21h18" />
    <path d="M5 21V7l7-4 7 4v14" />
    <path d="M9 9h.01M9 13h.01M9 17h.01M15 9h.01M15 13h.01M15 17h.01" />
  </svg>
);

export default function ChatWidget({ isOpen, onClose, businessName = 'our team' }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [typing, setTyping] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [language, setLanguage] = useState('hin-eng');
  const [error, setError] = useState(null);

  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const saved = localStorage.getItem('chatLanguage') || 'hin-eng';
    setLanguage(saved);
  }, []);

  useEffect(() => {
    localStorage.setItem('chatLanguage', language);
  }, [language]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 250);
  }, [isOpen]);
/* Lock body scroll while chat is open */
useEffect(() => {
  if (isOpen) {
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }
}, [isOpen]);
  useEffect(() => {
    if (!isOpen) return;
    if (messages.length > 0) return;

    setMessages([{ sender: 'ai', text: WELCOME[language](businessName), ts: Date.now() }]);
    setError(null);

    (async () => {
      try {
        const r = await fetch(`${API_URL}/api/session/init`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ preferredLanguage: language }),
        });
        const d = await r.json();
        if (r.ok) setSessionId(d.sessionId);
        else setError('Could not start chat');
      } catch {
        setError('Connection error');
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    if (messages.length > 0 && messages.every((m) => m.sender === 'ai')) {
      setMessages([{ sender: 'ai', text: WELCOME[language](businessName), ts: Date.now() }]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading || !sessionId) return;

    setMessages((p) => [...p, { sender: 'user', text, ts: Date.now() }]);
    setInput('');
    setLoading(true);
    setTyping(true);
    setError(null);

    try {
      const r = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, sessionId, preferredLanguage: language }),
      });
      const d = await r.json();
      setTyping(false);

      if (r.ok) {
        setMessages((p) => [...p, { sender: 'ai', text: d.reply, ts: Date.now() }]);
        if (d.sessionId) setSessionId(d.sessionId);
      } else {
        setMessages((p) => [
          ...p,
          { sender: 'ai', text: d.error || 'Something went wrong. Please try again.', ts: Date.now() },
        ]);
      }
    } catch {
      setTyping(false);
      setMessages((p) => [
        ...p,
        { sender: 'ai', text: 'Connection error. Please check your internet.', ts: Date.now() },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const fmtTime = (ts) =>
    new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  if (!isOpen) {
    return (
      <button className="cw-fab" onClick={() => window.__openChat?.()} aria-label="Open chat">
        <IconChatFAB />
      </button>
    );
  }

  return (
    <>
      <div className="cw-overlay" onClick={onClose} />
      <div className="cw-panel" role="dialog" aria-label="Project Consultation Chat">
        <header className="cw-header">
          <div className="cw-header-left">
            <div className="cw-avatar">
              <IconBuildingMark />
            </div>
            <div>
              <div className="cw-title">{businessName}</div>
              <div className="cw-sub">
                <span className="cw-dot" /> Project Consultant · Online
              </div>
            </div>
          </div>
          <div className="cw-header-actions">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="cw-lang"
              aria-label="Language"
            >
              {LANGS.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
            <button className="cw-close" onClick={onClose} aria-label="Close chat">
              <IconClose />
            </button>
          </div>
        </header>

        <div className="cw-messages" role="log" aria-live="polite">
          {messages.map((m, i) => (
            <div key={i} className={`cw-msg ${m.sender}`}>
              <div className="cw-bubble">
                {m.text.split('\n').map((line, j) => (
                  <p key={j}>{line}</p>
                ))}
              </div>
              <div className="cw-time">{fmtTime(m.ts)}</div>
            </div>
          ))}

          {typing && (
            <div className="cw-msg ai">
              <div className="cw-bubble cw-typing">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          )}

          {error && <div className="cw-error">{error}</div>}
          <div ref={endRef} />
        </div>

        <div className="cw-input-area">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={PLACEHOLDERS[language]}
            disabled={loading || !sessionId}
            className="cw-input"
            autoComplete="off"
          />
          <button
            className="cw-send"
            onClick={send}
            disabled={loading || !input.trim() || !sessionId}
            aria-label="Send"
          >
            {loading ? <span className="cw-spinner" /> : <IconSend />}
          </button>
        </div>
      </div>
    </>
  );
}