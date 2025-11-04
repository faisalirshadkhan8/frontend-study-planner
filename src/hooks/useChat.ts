import { useCallback, useRef, useState } from 'react';
import type { AskRequest, AskResponse } from '../types/api';
import { api } from '../lib/api';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: number;
  // Enhanced fields from backend
  sources?: AskResponse['sources'];
  meta?: AskResponse['meta'];
}

interface UseChatOptions {
  systemPrompt?: string;
  documentId?: string | null; // Optional: scope queries to specific document
}

export function useChat(opts: UseChatOptions = {}) {
  const { systemPrompt, documentId } = opts;
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    systemPrompt
      ? [
          {
            id: crypto.randomUUID(),
            role: 'system',
            content: systemPrompt,
            createdAt: Date.now(),
          },
        ]
      : []
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const send = useCallback(
    async (text: string, overrideDocumentId?: string) => {
      const content = text.trim();
      if (!content || loading) return;
      
      setError(null);
      
      // Add user message
      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'user',
        content,
        createdAt: Date.now(),
      };
      setMessages((m) => [...m, userMsg]);
      setLoading(true);
      
      const ac = new AbortController();
      abortRef.current = ac;
      
      try {
        // Build request payload
        const payload: AskRequest = { question: content };
        
        // Add document_id if provided (either override or from options)
        const targetDocId = overrideDocumentId ?? documentId;
        if (targetDocId) {
          payload.document_id = targetDocId;
        }
        
        // Call backend API
        const data = await api.ask(payload, ac.signal);
        
        // Create assistant message from response
        const assistant: ChatMessage = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: data.answer,
          createdAt: Date.now(),
          sources: data.sources,
          meta: data.meta,
        };
        
        setMessages((m) => [...m, assistant]);
      } catch (err: any) {
        const message = err?.message || 'Unknown error';
        setError(message);
        
        // Add error message to chat
        setMessages((m) => [
          ...m,
          {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: `⚠️ Error: ${message}`,
            createdAt: Date.now(),
          },
        ]);
      } finally {
        setLoading(false);
        abortRef.current = null;
      }
    },
    [loading, documentId]
  );

  const cancel = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const clearMessages = useCallback(() => {
    setMessages(
      systemPrompt
        ? [
            {
              id: crypto.randomUUID(),
              role: 'system',
              content: systemPrompt,
              createdAt: Date.now(),
            },
          ]
        : []
    );
    setError(null);
  }, [systemPrompt]);

  return { messages, send, loading, error, cancel, clearMessages } as const;
}
