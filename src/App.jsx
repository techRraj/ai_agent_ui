
import { useState, useEffect, useRef, useCallback } from 'react';
import './App.css';

const WELCOME_MESSAGES = {
  eng: "👋 Hello! I'm Rajkumar, your AI assistant. How can I help you today?",
  hin: '👋 नमस्ते! मैं राजकुमार हूँ, आपका AI असिस्टेंट। मैं आपकी कैसे मदद कर सकता हूँ?',
  'hin-eng': '👋 Namaste! Main Rajkumar hu, aapka AI assistant. 😊 Kaise help kar sakta hu?',
};

const getWelcome = (lang) => WELCOME_MESSAGES[lang] || WELCOME_MESSAGES['hin-eng'];

const PLACEHOLDERS = {
  eng: 'Type your message...',
  hin: 'अपना संदेश लिखें...',
  'hin-eng': 'Apna message type karein...',
};

const HINTS = {
  eng: 'Press Enter ↵ to send',
  hin: 'भेजने के लिए Enter ↵ दबाएं',
  'hin-eng': 'Send karne ke liye Enter ↵ dabayein',
};

const LANGUAGE_OPTIONS = [
  { value: 'hin-eng', label: '🇮🇳 Hinglish', emoji: '🗣️' },
  { value: 'eng', label: '🇬🇧 English', emoji: '🅰️' },
  { value: 'hin', label: '🇮🇳 हिंदी', emoji: 'अ' },
];

function App() {
  const [serverStatus, setServerStatus] = useState('checking');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [typingIndicator, setTypingIndicator] = useState(false);
  const [showLeads, setShowLeads] = useState(false);
  const [recentLeads, setRecentLeads] = useState([]);
  const [leadsError, setLeadsError] = useState(null);
  const [theme, setTheme] = useState('light');
  const [wakeProgress, setWakeProgress] = useState(0);
  const [connectionError, setConnectionError] = useState(null);
  const [preferredLanguage, setPreferredLanguage] = useState('hin-eng');

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const keepAliveInterval = useRef(null);
  const wakeCheckInterval = useRef(null);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const WAKE_TOKEN = import.meta.env.VITE_WAKE_TOKEN || 'change-me';

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, typingIndicator, scrollToBottom]);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    const savedLang = localStorage.getItem('preferredLanguage') || 'hin-eng';
    setTheme(savedTheme);
    setPreferredLanguage(savedLang);
    document.documentElement.setAttribute('data-theme', savedTheme);
  }, []);

  useEffect(() => {
    localStorage.setItem('preferredLanguage', preferredLanguage);
  }, [preferredLanguage]);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    localStorage.setItem('theme', next);
    document.documentElement.setAttribute('data-theme', next);
  };

  /* ========== HEALTH + WAKE ========== */
  const checkServerHealth = async () => {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const response = await fetch(`${API_URL}/api/health`, {
        method: 'GET',
        headers: { 'Cache-Control': 'no-cache' },
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (response.ok) {
        if (serverStatus !== 'ready') setServerStatus('ready');
        return true;
      }
    } catch {
      /* ignore */
    }
    return false;
  };

  const sendKeepAlive = async () => {
    if (serverStatus !== 'ready') return;
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      await fetch(`${API_URL}/api/keep-alive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
      });
      clearTimeout(timeout);
    } catch {
      if (serverStatus === 'ready') {
        setServerStatus('checking');
        wakeUpServer();
      }
    }
  };

  const triggerWakeUp = async () => {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      const r = await fetch(`${API_URL}/api/wake`, { method: 'GET', signal: controller.signal });
      clearTimeout(timeout);
      if (r.ok) return true;
    } catch {
      try {
        const r = await fetch(`${API_URL}/api/trigger-wake?token=${WAKE_TOKEN}`, {
          method: 'GET',
        });
        if (r.ok) return true;
      } catch {
        /* ignore */
      }
    }
    return false;
  };

  const wakeUpServer = async () => {
    setConnectionError(null);
    setWakeProgress(0);

    const maxRetries = 5;
    const baseDelay = 3000;

    for (let retries = 0; retries < maxRetries; retries++) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        const healthRes = await fetch(`${API_URL}/api/health`, {
          method: 'GET',
          headers: { 'Cache-Control': 'no-cache' },
          signal: controller.signal,
        });
        clearTimeout(timeout);

        if (healthRes.ok) {
          setServerStatus('ready');
          setWakeProgress(100);
          return true;
        }
      } catch {
        if (retries === 0) {
          setServerStatus('waking');
          await triggerWakeUp();
        }
      }

      if (retries < maxRetries - 1) {
        setWakeProgress(((retries + 1) / maxRetries) * 100);
        setConnectionError(`Wake attempt ${retries + 1}/${maxRetries}...`);
        await new Promise((r) => setTimeout(r, baseDelay * 2 ** retries));
      }
    }

    setServerStatus('error');
    setConnectionError('Server wake failed after multiple attempts');
    return false;
  };

  /* ========== LIFECYCLE ========== */
  useEffect(() => {
    wakeUpServer();
    return () => {
      if (keepAliveInterval.current) clearInterval(keepAliveInterval.current);
      if (wakeCheckInterval.current) clearInterval(wakeCheckInterval.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (serverStatus !== 'ready') return;

    keepAliveInterval.current = setInterval(sendKeepAlive, 10 * 60 * 1000);
    wakeCheckInterval.current = setInterval(checkServerHealth, 5 * 60 * 1000);

    return () => {
      if (keepAliveInterval.current) clearInterval(keepAliveInterval.current);
      if (wakeCheckInterval.current) clearInterval(wakeCheckInterval.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverStatus]);

  /* ========== SESSION INIT (also handles language change) ========== */
  useEffect(() => {
    if (serverStatus !== 'ready') return;

    let cancelled = false;

    const run = async () => {
      // fresh UI state so language change is coherent on both sides
      setMessages([
        { sender: 'ai', text: getWelcome(preferredLanguage), timestamp: new Date().toISOString() },
      ]);
      setSessionId(null);
      setConnectionError(null);

      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 10000);
        const response = await fetch(`${API_URL}/api/session/init`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ preferredLanguage }),
          signal: controller.signal,
        });
        clearTimeout(timeout);
        const data = await response.json();
        if (cancelled) return;
        if (!response.ok) throw new Error(data.error || 'Session init failed');
        setSessionId(data.sessionId);
      } catch (e) {
        if (!cancelled) {
          console.error('Session init error:', e.message);
          setConnectionError('Failed to start session');
        }
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [serverStatus, preferredLanguage, API_URL]);

  /* ========== SEND ========== */
  const sendMessage = async () => {
    if (!input.trim() || serverStatus !== 'ready' || loading || !sessionId) return;

    const current = input.trim();
    setMessages((prev) => [
      ...prev,
      { sender: 'user', text: current, timestamp: new Date().toISOString() },
    ]);
    setInput('');
    setLoading(true);
    setTypingIndicator(true);

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30000);

      const response = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: current, sessionId, preferredLanguage }),
        signal: controller.signal,
      });
      clearTimeout(timeout);
      const data = await response.json();
      setTypingIndicator(false);

      if (response.ok) {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'ai',
            text: data.reply,
            timestamp: new Date().toISOString(),
            responseTime: data.responseTime,
          },
        ]);
        if (data.sessionId) setSessionId(data.sessionId);
      } else {
        const map = {
          401: '🔐 API key error. Please contact developer.',
          402: '💳 Out of credits. Please contact developer.',
          404: '🤖 Model not found. Please contact developer.',
          429: '⏱️ Rate limit reached. Please wait a moment and try again.',
          503: '😴 Server sleeping. Waking up... Please wait 30 seconds.',
          504: '😴 Server timeout. Waking up... Please wait 30 seconds.',
        };
        const text =
          map[response.status] || `❌ ${data.error || 'Something went wrong'}`;
        setMessages((prev) => [
          ...prev,
          { sender: 'ai', text, timestamp: new Date().toISOString() },
        ]);
        if (response.status === 503 || response.status === 504) {
          setServerStatus('waking');
          wakeUpServer();
        }
      }
    } catch (error) {
      setTypingIndicator(false);
      if (error.name === 'AbortError' || error.message.includes('Failed to fetch')) {
        setServerStatus('waking');
        setMessages((prev) => [
          ...prev,
          {
            sender: 'ai',
            text: '😴 Server so raha hai. Wake up kar raha hu... 30 sec wait karein.',
            timestamp: new Date().toISOString(),
          },
        ]);
        wakeUpServer();
      } else {
        setMessages((prev) => [
          ...prev,
          { sender: 'ai', text: '❌ Connection error. Please check your internet.', timestamp: new Date().toISOString() },
        ]);
      }
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  /* ========== LEADS ========== */
  const loadRecentLeads = async () => {
    setLeadsError(null);
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      const response = await fetch(`${API_URL}/api/leads/recent`, { signal: controller.signal });
      clearTimeout(timeout);
      const data = await response.json();
      if (response.ok) {
        setRecentLeads(data.leads || []);
        setShowLeads(true);
      } else {
        setLeadsError(data.error || 'Could not load leads');
        setRecentLeads([]);
        setShowLeads(true);
      }
    } catch {
      setLeadsError('Network error — could not load leads');
      setRecentLeads([]);
      setShowLeads(true);
    }
  };

  const formatTime = (ts) =>
    new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  const manualWakeUp = () => {
    setServerStatus('waking');
    wakeUpServer();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  /* ========== SCREENS ========== */
  if (serverStatus === 'checking') {
    return (
      <div className="app">
        <button onClick={toggleTheme} className="theme-toggle" aria-label="Toggle theme">
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
        <div className="loading-screen">
          <div className="loader-wrapper">
            <div className="loader">
              <div className="loader-circle" />
              <div className="loader-circle" />
              <div className="loader-circle" />
            </div>
            <span className="loader-text">🤖</span>
          </div>
          <h2>AI Agent</h2>
          <p className="status-text">Server check kar raha hu...</p>
          <div className="progress-bar">
            <div className="progress-fill" />
          </div>
          {connectionError && <p className="error-text small">{connectionError}</p>}
        </div>
      </div>
    );
  }

  if (serverStatus === 'waking') {
    return (
      <div className="app">
        <button onClick={toggleTheme} className="theme-toggle" aria-label="Toggle theme">
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
        <div className="loading-screen">
          <div className="loader-wrapper pulse">
            <span className="sleep-emoji">😴</span>
          </div>
          <h2>AI Agent Soya Hua Hai</h2>
          <p className="status-text">Wake up ho raha hai... (30 sec max)</p>
          <div className="coffee-message">
            <span>☕</span>
            <p>Chai piyo, main aa raha hu!</p>
          </div>
          <div className="progress-bar">
            <div className="progress-fill waking" style={{ width: `${wakeProgress}%` }} />
          </div>
          {connectionError && <p className="error-text small">{connectionError}</p>}
          <button onClick={manualWakeUp} className="retry-button-small">
            🔄 Retry Wake
          </button>
        </div>
      </div>
    );
  }

  if (serverStatus === 'error') {
    return (
      <div className="app">
        <button onClick={toggleTheme} className="theme-toggle" aria-label="Toggle theme">
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
        <div className="error-screen">
          <div className="error-icon">
            <span>🔌</span>
            <div className="error-pulse" />
          </div>
          <h2>Connection Error</h2>
          <p>Server connect nahi ho pa raha</p>
          {connectionError && <p className="error-text">{connectionError}</p>}
          <button onClick={manualWakeUp} className="retry-button">
            <span>🔄</span> Retry Wake Up
          </button>
          <p className="small">Manual wake up try karein</p>
        </div>
      </div>
    );
  }

  /* ========== MAIN ========== */
  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <div className="logo-container">
            <span className="logo" role="img" aria-label="AI Robot">
              🤖
            </span>
            <span className="status-badge" aria-label="Server online" />
          </div>
          <h1>AI Agent</h1>
        </div>
        <div className="header-right">
          <div className="language-selector">
            <select
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value)}
              className="lang-select"
              aria-label="Select language"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.emoji} {opt.label}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={loadRecentLeads}
            className="icon-button"
            title="View Recent Leads"
            aria-label="View leads"
          >
            📋
          </button>
          <button
            onClick={toggleTheme}
            className="icon-button"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>
      </header>

      <div className="keep-alive-indicator" title="Server is awake" aria-hidden="true">
        <span className="alive-dot" />
      </div>

      {showLeads && (
        <div className="modal-overlay" onClick={() => setShowLeads(false)} role="dialog" aria-modal="true">
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Recent Leads 📋</h3>
              <button className="modal-close" onClick={() => setShowLeads(false)} aria-label="Close">
                ×
              </button>
            </div>
            <div className="modal-body">
              {leadsError && <p className="error-text">{leadsError}</p>}
              {!leadsError && recentLeads.length > 0 ? (
                <div className="leads-grid" role="list">
                  {recentLeads.map((lead, idx) => (
                    <div key={idx} className="lead-card" role="listitem">
                      <div className="lead-card-header">
                        <strong>{lead.name}</strong>
                        <span className="lead-time">{formatTime(lead.timestamp)}</span>
                      </div>
                      <div className="lead-details">
                        <span className="lead-phone">📞 {lead.phone}</span>
                        {lead.email !== 'Not provided' && (
                          <span className="lead-email">✉️ {lead.email}</span>
                        )}
                        <span className="lead-interest">🏷️ {lead.interest}</span>
                      </div>
                      <p className="lead-message">{lead.message}</p>
                    </div>
                  ))}
                </div>
              ) : !leadsError ? (
                <div className="no-leads">
                  <span role="img" aria-label="No messages">
                    📭
                  </span>
                  <p>No leads yet</p>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}

      <div className="chat-container">
        <div className="messages-container" role="log" aria-live="polite">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`message ${msg.sender}`}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="message-bubble">
                <div className="message-header">
                  <span className="avatar" role="img" aria-label={msg.sender === 'user' ? 'You' : 'AI'}>
                    {msg.sender === 'user' ? '👤' : '🤖'}
                  </span>
                  <span className="name">{msg.sender === 'user' ? 'You' : 'AI Agent'}</span>
                  <span className="time">{formatTime(msg.timestamp)}</span>
                </div>
                <div className="message-content">
                  {msg.text.split('\n').map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>
                {msg.responseTime && <span className="response-badge">{msg.responseTime}ms</span>}
              </div>
            </div>
          ))}

          {typingIndicator && (
            <div className="message ai typing">
              <div className="message-bubble">
                <div className="message-header">
                  <span className="avatar" role="img" aria-label="AI">
                    🤖
                  </span>
                  <span className="name">AI Agent</span>
                </div>
                <div className="typing-indicator" aria-label="AI is typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="input-area">
          <div className="input-container">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={PLACEHOLDERS[preferredLanguage] || PLACEHOLDERS['hin-eng']}
              disabled={loading || !sessionId}
              className="chat-input"
              aria-label="Type your message"
              autoComplete="off"
            />
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim() || !sessionId}
              className="send-button"
              aria-label="Send message"
            >
              {loading ? <div className="button-loader" aria-label="Loading" /> : <span>➤</span>}
            </button>
          </div>
          <div className="input-hint">
            <span>{HINTS[preferredLanguage] || HINTS['hin-eng']}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;