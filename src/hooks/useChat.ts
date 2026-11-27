import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { sendChatMessage } from '../lib/gemini';
import { getTranslations } from '../lib/i18n';

/** Individual chat message item. */
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  suggestions?: string[];
}

/**
 * Hook for follow-up Q&A grounded in current AQI and household profile.
 */
export function useChat() {
  const { state } = useAppContext();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, []);

  const send = useCallback(
    async (userMessage: string) => {
      if (!state.profile || !state.aqiData || !userMessage.trim()) return;

      if (abortRef.current) {
        abortRef.current.abort();
      }
      abortRef.current = new AbortController();

      const userMsg: ChatMessage = {
        id: `${Date.now()}-user`,
        role: 'user',
        content: userMessage.trim(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setIsSending(true);

      try {
        const householdSummary = `${state.profile.adults} adults, ${state.profile.children} children, ${state.profile.elderly} elderly. Commute: ${state.profile.commuteMode} (${state.profile.commuteDistanceKm} km). Purifier: ${state.profile.hasPurifier ? 'yes' : 'no'}. Cooking: ${state.profile.cookingFuel}.`;

        const response = await sendChatMessage(
          {
            message: userMessage.trim(),
            city: state.profile.city,
            aqi: state.aqiData.usAqi,
            pm25: state.aqiData.pm25,
            language: state.profile.language,
            householdSummary,
          },
          abortRef.current.signal,
        );

        const assistantMsg: ChatMessage = {
          id: `${Date.now()}-assistant`,
          role: 'assistant',
          content: response.message,
          suggestions: response.suggestions,
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          const t = getTranslations(state.profile.language);
          setMessages((prev) => [
            ...prev,
            {
              id: `${Date.now()}-error`,
              role: 'assistant',
              content: t.chat.error,
            },
          ]);
        }
      } finally {
        setIsSending(false);
      }
    },
    [state.profile, state.aqiData],
  );

  const clearChat = useCallback(() => {
    setMessages([]);
  }, []);

  return { messages, isSending, send, clearChat };
}
