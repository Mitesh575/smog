import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { useChat } from '../hooks/useChat';
import { getTranslations } from '../lib/i18n';

/**
 * Grounded follow-up Q&A chat using plain text rendering only (no HTML injection).
 */
export default function Chat() {
  const { state } = useAppContext();
  const t = useMemo(() => getTranslations(state.preferredLanguage), [state.preferredLanguage]);
  const { messages, isSending, send } = useChat();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView?.({ behavior: 'auto' });
  }, [messages]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!input.trim() || isSending) return;
      send(input);
      setInput('');
    },
    [input, isSending, send],
  );

  const handleSuggestionClick = useCallback(
    (suggestion: string) => {
      if (!isSending) {
        send(suggestion);
      }
    },
    [isSending, send],
  );

  return (
    <section className="flex flex-col min-h-[65vh]" aria-label={t.chat.title}>
      <div className="mb-3">
        <h2 className="text-2xl font-bold text-gray-900">{t.chat.title}</h2>
        <p className="text-sm text-gray-700">{t.chat.subtitle}</p>
      </div>

      <div
        className="flex-1 overflow-y-auto space-y-3 mb-4"
        role="log"
        aria-label="Chat messages"
        aria-live="polite"
      >
        {messages.length === 0 && (
          <div className="card bg-blue-50 border-blue-200 space-y-3">
            <p className="text-blue-950 text-sm">{t.chat.greeting}</p>
            <div className="flex flex-wrap gap-2">
              {t.chat.quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="text-xs font-medium bg-white text-blue-900 border border-blue-300 px-3 py-2 rounded-full hover:bg-blue-100 min-h-[44px]"
                  onClick={() => handleSuggestionClick(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-xl px-4 py-3 ${
                msg.role === 'user'
                  ? 'bg-blue-700 text-white'
                  : 'bg-white border border-gray-300 text-gray-900'
              }`}
            >
              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              {msg.suggestions && msg.suggestions.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {msg.suggestions.map((s, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="text-xs font-medium bg-blue-50 text-blue-900 border border-blue-200 px-3 py-1.5 rounded-full hover:bg-blue-100 min-h-[44px]"
                      onClick={() => handleSuggestionClick(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {isSending && (
          <div className="flex justify-start">
            <div className="bg-gray-100 border border-gray-200 rounded-xl px-4 py-3">
              <p className="text-sm text-gray-800">{t.chat.thinking}</p>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <label htmlFor="chat-input" className="sr-only">
          {t.chat.placeholder}
        </label>
        <input
          id="chat-input"
          type="text"
          className="input-field flex-1"
          placeholder={t.chat.placeholder}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isSending || !state.aqiData}
          maxLength={1000}
        />
        <button
          type="submit"
          className="btn-primary"
          disabled={!input.trim() || isSending || !state.aqiData}
          aria-label={t.chat.send}
        >
          {t.chat.send}
        </button>
      </form>
    </section>
  );
}
