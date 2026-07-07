import React, { useState, KeyboardEvent, FormEvent } from 'react';
import { Send, Loader } from 'lucide-react';

interface QueryInputProps {
  onSubmit: (question: string) => void;
  loading: boolean;
}

export function QueryInput({ onSubmit, loading }: QueryInputProps) {
  const [text, setText] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (trimmed && !loading) {
      onSubmit(trimmed);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask a question about your documents..."
        rows={3}
        className="w-full px-4 py-3 pr-12 bg-slate-800/50 border border-slate-700 rounded-lg text-sm text-slate-200 placeholder-slate-600 resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all"
        disabled={loading}
      />
      <button
        type="submit"
        disabled={loading || !text.trim()}
        className="absolute bottom-3 right-3 p-2 rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-600 text-white transition-colors"
      >
        {loading ? <Loader size={16} className="animate-spin" /> : <Send size={16} />}
      </button>
    </form>
  );
}
