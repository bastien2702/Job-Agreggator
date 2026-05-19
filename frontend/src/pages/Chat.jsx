import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

const SUGGESTIONS = [
  'Comment préparer un entretien ?',
  'Quelle différence entre CDI et CDD ?',
  'Comment rédiger une lettre de motivation ?',
  'Des conseils pour mon CV ?',
];

const Chat = () => {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Bonjour ! Je suis **JobBot**, ton assistant carrière 🚀\nPose-moi toutes tes questions sur l\'emploi, les entretiens, ton CV ou les offres.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    const userText = (text || input).trim();
    if (!userText || loading) return;

    const userMsg = { role: 'user', content: userText };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput('');
    setLoading(true);

    const apiMessages = history.map(m => ({ role: m.role, content: m.content }));

    try {
      const res = await axios.post('http://localhost:3000/chat/message', { messages: apiMessages });
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.reply }]);
    } catch (err) {
      const detail = err.response?.data?.error || 'Erreur de connexion au chatbot.';
      setMessages(prev => [...prev, { role: 'assistant', content: `⚠️ ${detail}` }]);
    } finally {
      setLoading(false);
    }
  };

  const renderText = (text) => {
    return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>');
  };

  return (
    <div style={styles.page}>
      {/* Background layers */}
      <div style={styles.bg} />
      <div style={styles.bgLayer} />

      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerAvatar}>🤖</div>
          <div>
            <div style={styles.headerName}>JobBot</div>
            <div style={styles.headerStatus}>Assistant IA • En ligne</div>
          </div>
        </div>

        {/* Messages */}
        <div style={styles.messagesArea}>
          {messages.map((msg, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', marginBottom: 12 }}>
              {msg.role === 'assistant' && (
                <div style={styles.botAvatar}>🤖</div>
              )}
              <div style={msg.role === 'user' ? styles.userBubble : styles.botBubble}>
                <span dangerouslySetInnerHTML={{ __html: renderText(msg.content) }} />
                <div style={styles.timestamp}>
                  {new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: 12 }}>
              <div style={styles.botAvatar}>🤖</div>
              <div style={styles.botBubble}>
                <div style={styles.typing}>
                  <span style={styles.dot} />
                  <span style={{ ...styles.dot, animationDelay: '0.2s' }} />
                  <span style={{ ...styles.dot, animationDelay: '0.4s' }} />
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Suggestions */}
        {messages.length <= 1 && (
          <div style={styles.suggestions}>
            {SUGGESTIONS.map((s, i) => (
              <button key={i} style={styles.suggestionBtn} onClick={() => sendMessage(s)}>
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input bar */}
        <div style={styles.inputBar}>
          <input
            style={styles.input}
            placeholder="Écris un message..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            disabled={loading}
          />
          <button
            style={{ ...styles.sendBtn, opacity: (!input.trim() || loading) ? 0.5 : 1 }}
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
          >
            ➤
          </button>
        </div>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-6px); }
        }
      `}</style>
    </div>
  );
};

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    position: 'relative',
  },
  bg: {
    position: 'fixed',
    inset: 0,
    background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 50%, #c2e9fb 100%)',
    zIndex: -2,
  },
  bgLayer: {
    position: 'fixed',
    inset: 0,
    background: 'radial-gradient(ellipse 120% 80% at 20% 10%, rgba(255,255,255,0.6) 0%, transparent 60%)',
    zIndex: -1,
  },
  container: {
    width: '100%',
    maxWidth: 720,
    height: 'calc(100vh - 110px)',
    display: 'flex',
    flexDirection: 'column',
    background: 'linear-gradient(160deg, rgba(255,255,255,0.75), rgba(220,248,255,0.6))',
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    border: '1px solid rgba(255,255,255,0.9)',
    borderRadius: 28,
    boxShadow: '0 16px 60px rgba(0,150,220,0.15), inset 0 1px 0 rgba(255,255,255,0.9)',
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: '18px 24px',
    background: 'linear-gradient(135deg, rgba(255,255,255,0.8), rgba(200,242,255,0.65))',
    borderBottom: '1px solid rgba(255,255,255,0.7)',
    flexShrink: 0,
  },
  headerAvatar: {
    width: 46,
    height: 46,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #00AADD, #00CC88)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 22,
    boxShadow: '0 4px 14px rgba(0,170,200,0.3)',
    flexShrink: 0,
  },
  headerName: {
    fontSize: 16,
    fontWeight: 800,
    color: '#0d3a52',
    fontFamily: 'Varela Round, sans-serif',
  },
  headerStatus: {
    fontSize: 12,
    color: '#00C896',
    fontWeight: 600,
    marginTop: 2,
  },
  messagesArea: {
    flex: 1,
    overflowY: 'auto',
    padding: '20px 20px 10px',
    display: 'flex',
    flexDirection: 'column',
  },
  botAvatar: {
    width: 32,
    height: 32,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #00AADD, #00CC88)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 16,
    marginRight: 8,
    flexShrink: 0,
    alignSelf: 'flex-end',
    marginBottom: 4,
  },
  userBubble: {
    maxWidth: '70%',
    background: 'linear-gradient(135deg, #00AADD, #00CC88)',
    color: 'white',
    padding: '12px 16px',
    borderRadius: '20px 4px 20px 20px',
    fontSize: 14,
    lineHeight: 1.5,
    boxShadow: '0 4px 14px rgba(0,170,200,0.25)',
    position: 'relative',
  },
  botBubble: {
    maxWidth: '70%',
    background: 'linear-gradient(160deg, rgba(255,255,255,0.9), rgba(220,248,255,0.8))',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.85)',
    color: '#1a3a4a',
    padding: '12px 16px',
    borderRadius: '4px 20px 20px 20px',
    fontSize: 14,
    lineHeight: 1.6,
    boxShadow: '0 4px 14px rgba(0,0,0,0.06)',
  },
  timestamp: {
    fontSize: 10,
    opacity: 0.6,
    marginTop: 4,
    textAlign: 'right',
  },
  typing: {
    display: 'flex',
    gap: 4,
    padding: '4px 2px',
    alignItems: 'center',
  },
  dot: {
    display: 'inline-block',
    width: 8,
    height: 8,
    borderRadius: '50%',
    background: '#5a9ab5',
    animation: 'bounce 1.2s infinite',
  },
  suggestions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
    padding: '0 20px 12px',
    flexShrink: 0,
  },
  suggestionBtn: {
    background: 'linear-gradient(135deg, rgba(255,255,255,0.7), rgba(200,242,255,0.5))',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.8)',
    borderRadius: 999,
    padding: '7px 14px',
    fontSize: 12,
    fontWeight: 600,
    color: '#0099CC',
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(0,150,220,0.1)',
  },
  inputBar: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '14px 16px',
    background: 'linear-gradient(135deg, rgba(255,255,255,0.8), rgba(200,242,255,0.65))',
    borderTop: '1px solid rgba(255,255,255,0.7)',
    flexShrink: 0,
  },
  input: {
    flex: 1,
    background: 'rgba(255,255,255,0.7)',
    border: '1px solid rgba(255,255,255,0.9)',
    borderRadius: 22,
    padding: '12px 18px',
    fontSize: 14,
    color: '#1a4a6a',
    outline: 'none',
    fontFamily: 'Nunito, sans-serif',
    fontWeight: 600,
    boxShadow: 'inset 0 1px 4px rgba(0,150,220,0.06)',
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #00AADD, #00CC88)',
    border: 'none',
    color: 'white',
    fontSize: 18,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 14px rgba(0,170,200,0.3)',
    transition: 'opacity 0.2s',
    flexShrink: 0,
  },
};

export default Chat;
