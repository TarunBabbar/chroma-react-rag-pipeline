import React from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Bot } from 'lucide-react';
import type { Components } from 'react-markdown';

interface AnswerDisplayProps {
  answer: string | null;
  loading: boolean;
  hasQuery: boolean;
}

const components: Components = {
  code({ className, children, ...props }) {
    const match = /language-(\w+)/.exec(className || '');
    const code = String(children).replace(/\n$/, '');
    if (match) {
      return (
        <SyntaxHighlighter style={oneDark} language={match[1]} PreTag="div" customStyle={{ margin: 0, borderRadius: '0.5rem', fontSize: '0.8rem' }}>
          {code}
        </SyntaxHighlighter>
      );
    }
    return (
      <code className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 text-xs font-mono" {...props}>
        {children}
      </code>
    );
  },
  pre({ children }) {
    return <div className="not-prose my-3 rounded-lg overflow-hidden">{children}</div>;
  },
  table({ children }) {
    return <div className="overflow-x-auto my-3"><table className="min-w-full text-sm border-collapse border border-slate-700">{children}</table></div>;
  },
  th({ children }) {
    return <th className="border border-slate-700 px-3 py-2 bg-slate-800 text-slate-300 font-semibold text-left">{children}</th>;
  },
  td({ children }) {
    return <td className="border border-slate-700 px-3 py-2 text-slate-400">{children}</td>;
  },
  blockquote({ children }) {
    return <blockquote className="border-l-4 border-emerald-600/50 pl-4 py-1 my-3 text-slate-400 italic bg-slate-900/50 rounded-r">{children}</blockquote>;
  },
  ul({ children }) {
    return <ul className="list-disc list-inside space-y-1 my-2 text-slate-300">{children}</ul>;
  },
  ol({ children }) {
    return <ol className="list-decimal list-inside space-y-1 my-2 text-slate-300">{children}</ol>;
  },
  a({ href, children }) {
    return <a href={href} className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2" target="_blank" rel="noopener noreferrer">{children}</a>;
  },
  h1({ children }) {
    return <h1 className="text-lg font-bold text-slate-100 mt-5 mb-2">{children}</h1>;
  },
  h2({ children }) {
    return <h2 className="text-base font-bold text-slate-100 mt-4 mb-2">{children}</h2>;
  },
  h3({ children }) {
    return <h3 className="text-sm font-semibold text-slate-200 mt-3 mb-1">{children}</h3>;
  },
  p({ children }) {
    return <p className="text-sm text-slate-300 leading-relaxed my-2">{children}</p>;
  },
  hr() {
    return <hr className="border-slate-800 my-4" />;
  },
};

export function AnswerDisplay({ answer, loading, hasQuery }: AnswerDisplayProps) {
  if (!hasQuery && !loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <Bot size={48} className="text-slate-800 mb-4" />
        <p className="text-sm text-slate-600">Ask a question to explore the RAG pipeline</p>
        <p className="text-xs text-slate-700 mt-1">Results will appear here with retrieved context</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-3 animate-pulse">
        <div className="h-4 bg-slate-800 rounded w-3/4" />
        <div className="h-4 bg-slate-800 rounded w-1/2" />
        <div className="h-4 bg-slate-800 rounded w-5/6" />
        <div className="h-4 bg-slate-800 rounded w-2/3" />
      </div>
    );
  }

  return (
    <div className="max-w-none">
      <ReactMarkdown components={components} rehypePlugins={[rehypeRaw]}>{answer || ''}</ReactMarkdown>
    </div>
  );
}
