import React, { useEffect, useRef, useState } from 'react';
import { useChat } from '../hooks/useChat';
import type { ChatMessage } from '../hooks/useChat';
import type { AskSource } from '../types/api';

interface ChatBoxProps {
  systemPrompt?: string;
}

// Component to display sources from RAG responses
const SourcesDisplay: React.FC<{ sources: AskSource[] }> = ({ sources }) => {
  if (!sources || sources.length === 0) return null;

  return (
    <div className="mt-2 border-t border-gray-200 pt-2">
      <div className="text-[10px] font-semibold text-gray-500 mb-1.5">SOURCES</div>
      <div className="space-y-1.5">
        {sources.map((source, idx) => (
          <div
            key={idx}
            className="text-[11px] bg-gray-50/80 border border-gray-200 rounded-lg px-2 py-1.5"
          >
            <div className="flex items-center gap-2 mb-1">
              <span className={
                'inline-block px-1.5 py-0.5 rounded text-[9px] font-mono ' +
                (source.type === 'retrieval'
                  ? 'bg-blue-100 text-blue-700'
                  : source.type === 'file'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-600')
              }>
                {source.type}
              </span>
              {source.document_id && (
                <span className="text-gray-500 font-mono text-[9px]" title={source.document_id}>
                  {source.document_id.slice(0, 8)}...
                </span>
              )}
              {source.similarity !== undefined && (
                <span className="text-gray-500 ml-auto text-[9px]">
                  {(source.similarity * 100).toFixed(1)}% match
                </span>
              )}
            </div>
            {source.text && (
              <div className="text-gray-700 leading-relaxed line-clamp-2">
                "{source.text.trim()}"
              </div>
            )}
            {source.path && (
              <div className="text-gray-400 text-[9px] mt-0.5 font-mono truncate" title={source.path}>
                {source.path}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// Component to display metadata from responses
const MetadataDisplay: React.FC<{ meta: ChatMessage['meta'] }> = ({ meta }) => {
  if (!meta) return null;

  return (
    <div className="mt-2 flex items-center gap-3 text-[9px] text-gray-400">
      <span title="AI Model">{meta.model}</span>
      {meta.token_count && (
        <>
          <span className="text-gray-300">•</span>
          <span title="Tokens used">{meta.token_count} tokens</span>
        </>
      )}
      {meta.has_sources !== undefined && (
        <>
          <span className="text-gray-300">•</span>
          <span title="Has sources?">{meta.has_sources ? '✓ Sources' : '⚠ No sources'}</span>
        </>
      )}
    </div>
  );
};

export const ChatBox: React.FC<ChatBoxProps> = ({ systemPrompt }) => {
  const { messages, send, loading, error } = useChat({ systemPrompt });
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSend = () => {
    const text = input.trim();
    if (!text) return;
    send(text);
    setInput('');
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto space-y-4 p-6">
        {messages.map(m => (
          <div key={m.id} className={"flex gap-3 " + (m.role === 'user' ? 'justify-end' : 'justify-start')}>
            {m.role !== 'user' && <div className="avatar assistant">AI</div>}
            <div className={'max-w-[75%]'}>
              <div className={'chat-bubble ' + (m.role === 'user' ? 'user' : m.role === 'assistant' ? 'assistant' : 'system')}>
                {m.content}
              </div>
              {/* Display sources if available (only for assistant messages) */}
              {m.role === 'assistant' && m.sources && m.sources.length > 0 && (
                <SourcesDisplay sources={m.sources} />
              )}
              {/* Display metadata if available */}
              {m.role === 'assistant' && m.meta && (
                <MetadataDisplay meta={m.meta} />
              )}
            </div>
            {m.role === 'user' && <div className="avatar user">YOU</div>}
          </div>
        ))}
        {messages.length === 0 && (
          <div className="text-center text-gray-400 text-sm mt-20">
            <p className="mb-2">👋 Welcome to Study Buddy!</p>
            <p className="text-xs">Upload documents on the left, then ask questions here.</p>
          </div>
        )}
        <div ref={endRef} />
      </div>
      <div className="border-t border-[hsl(var(--sb-color-border))] p-4 bg-white/80 backdrop-blur">
        {error && <div className="mb-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded px-2 py-1">{error}</div>}
        <div className="flex gap-3 items-end">
          <textarea
            className="flex-1 resize-none rounded-xl border border-[hsl(var(--sb-color-border))] bg-white/90 px-4 py-3 text-[13px] leading-snug shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 disabled:opacity-50"
            placeholder="Ask a question..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            rows={1}
            spellCheck={true}
            disabled={loading}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="h-11 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 text-[13px] font-medium tracking-wide text-white shadow-sm transition hover:bg-blue-600/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <span className="inline-block w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                Sending…
              </>
            ) : (
              'Send'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatBox;
