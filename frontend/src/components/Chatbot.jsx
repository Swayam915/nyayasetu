import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, Sparkles } from 'lucide-react';
import { apiFetch } from '../services/api';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Namaste! I am **NyayaBot**, your AI legal assistant specialized in Indian statutory law. Describe your legal situation, and I will guide you with relevant acts, sections, and practical steps.'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input.trim();
    setInput('');

    const newHistory = [...messages, { role: 'user', content: userText }];
    setMessages(newHistory);
    setLoading(true);

    try {
      const res = await apiFetch('/chat', {
        method: 'POST',
        body: JSON.stringify({
          messages: newHistory.map(m => ({ role: m.role, content: m.content }))
        })
      });

      if (res.data?.success && res.data?.reply) {
        setMessages(prev => [...prev, { role: 'assistant', content: res.data.reply }]);
      } else {
        setMessages(prev => [
          ...prev,
          { role: 'assistant', content: res.data?.message || 'NyayaBot is temporarily unable to answer. Please try again.' }
        ]);
      }
    } catch (err) {
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: 'Connection error. Please check if your backend server is running.' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const renderInlineBold = (text) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return <strong key={idx}>{part.slice(2, -2)}</strong>;
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  const renderFormattedText = (text) => {
    const lines = String(text || '').split('\n');
    return lines.map((line, i) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
        return (
          <li key={i} style={{ marginLeft: '16px', marginBottom: '4px' }}>
            {renderInlineBold(trimmed.replace(/^[-•]\s*/, ''))}
          </li>
        );
      }
      return (
        <p key={i} style={{ marginBottom: '6px' }}>
          {renderInlineBold(line)}
        </p>
      );
    });
  };

  return (
    <>
      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--gold), #b3821a)',
          color: 'var(--navy)',
          border: 'none',
          boxShadow: '0 8px 24px rgba(201, 153, 42, 0.45)',
          display: 'grid',
          placeItems: 'center',
          cursor: 'pointer',
          zIndex: 1000,
          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
          animation: !isOpen ? 'pulse-gold 2.5s infinite' : 'none'
        }}
        title="Open NyayaBot AI Assistant"
      >
        {isOpen ? <X size={26} strokeWidth={2.4} /> : <MessageSquare size={26} strokeWidth={2.2} />}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div style={{
          position: 'fixed',
          bottom: '92px',
          right: '24px',
          width: '440px',
          maxWidth: 'calc(100vw - 48px)',
          height: '620px',
          maxHeight: 'calc(100vh - 120px)',
          background: 'var(--white)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: '0 20px 50px rgba(10, 22, 40, 0.25)',
          border: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 999,
          overflow: 'hidden'
        }}>
          {/* Header */}
          <div style={{
            background: 'var(--navy)',
            color: '#fff',
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(201, 153, 42, 0.2)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '34px',
                height: '34px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, var(--gold), #b3821a)',
                display: 'grid',
                placeItems: 'center',
                color: 'var(--navy)'
              }}>
                <Bot size={20} strokeWidth={2.2} />
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '15px', color: '#fff' }}>
                  NyayaBot <span style={{ fontSize: '11px', color: 'var(--gold2)' }}>AI</span>
                </div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.6)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
                  Indian Law Specialist
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.7)', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>
          </div>

          {/* Messages list */}
          <div style={{
            flex: 1,
            padding: '16px',
            overflowY: 'auto',
            background: 'var(--cream)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            {messages.map((m, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  gap: '8px',
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '85%'
                }}
              >
                {m.role === 'assistant' && (
                  <div style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    background: 'var(--navy)',
                    color: 'var(--gold2)',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                    marginTop: '2px'
                  }}>
                    <Sparkles size={14} />
                  </div>
                )}
                <div style={{
                  padding: '10px 14px',
                  borderRadius: m.role === 'user' ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                  background: m.role === 'user' ? 'var(--navy)' : 'var(--white)',
                  color: m.role === 'user' ? 'var(--white)' : 'var(--text)',
                  fontSize: '13px',
                  lineHeight: 1.45,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                  border: m.role === 'assistant' ? '1px solid var(--border-light)' : 'none'
                }}>
                  {renderFormattedText(m.content)}
                </div>
              </div>
            ))}

            {loading && (
              <div style={{ display: 'flex', gap: '8px', alignSelf: 'flex-start' }}>
                <div style={{
                  padding: '10px 16px',
                  background: 'var(--white)',
                  borderRadius: '14px',
                  border: '1px solid var(--border-light)',
                  fontSize: '12px',
                  color: 'var(--text-light)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <span>NyayaBot is thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input box */}
          <form
            onSubmit={handleSend}
            style={{
              padding: '12px 16px',
              background: 'var(--white)',
              borderTop: '1px solid var(--border-light)',
              display: 'flex',
              gap: '8px',
              alignItems: 'center'
            }}
          >
            <input
              type="text"
              placeholder="Ask a question about Indian law..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              style={{
                flex: 1,
                padding: '10px 14px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-light)',
                outline: 'none',
                fontSize: '13px'
              }}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="btn btn-primary"
              style={{ padding: '10px 14px', borderRadius: 'var(--radius-sm)' }}
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
