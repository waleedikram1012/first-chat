import React from 'react';
import { Message } from '@/src/types';
import { Copy, RefreshCw, FileText, Triangle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Button } from '@/components/ui/button';

export function ChatMessage({ message, isStreaming }: { message: Message; isStreaming?: boolean }) {
  const isAi = message.role === 'assistant';

  return (
    <div className={`px-4 py-4 flex ${isAi ? 'justify-start' : 'justify-end'} group w-full`}>
      <div className={`max-w-4xl w-full flex gap-4 ${isAi ? '' : 'flex-row-reverse'}`}>
        
        {/* Avatar */}
        <div className="flex-shrink-0 mt-1">
          {isAi ? (
            <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Triangle size={14} className="text-white fill-white" />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center font-bold text-[11px] text-white">
              ME
            </div>
          )}
        </div>

        <div className={`flex-1 w-0 min-w-0 flex flex-col ${isAi ? 'items-start' : 'items-end'}`}>
          <div 
            className={`${isAi ? 'bg-[#131722] theme-ai-bg border border-white/5 text-white' : 'bg-gradient-to-r from-[#175CFF] to-[#A334FF] border-0 text-white shadow-lg'} 
            rounded-[20px] ${isAi ? 'rounded-tl-sm p-4 px-5' : 'rounded-tr-sm p-4 px-5'} 
            text-[15px] leading-relaxed max-w-[90%] md:max-w-[85%]
            theme-text-transition`}
          >
            
            {/* Attachments Display user side */}
            {!isAi && message.attachments && message.attachments.length > 0 && (
              <div className={`mb-3 flex gap-2 flex-wrap ${isAi ? 'justify-start' : 'justify-end'}`}>
                {message.attachments.map(att => (
                  <div key={att.id} className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 flex items-center gap-2 max-w-[250px]">
                    <FileText size={12} className="text-slate-400 shrink-0" />
                    <div className="text-[10px] text-slate-300 truncate">{att.name}</div>
                  </div>
                ))}
              </div>
            )}

            <div className={`prose prose-invert max-w-none ${!isAi ? 'text-right' : 'text-left'}`}>
              {message.content ? (
                <div className={`markdown-body text-[15px] leading-relaxed text-white`}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {message.content}
                  </ReactMarkdown>
                </div>
              ) : isStreaming ? (
                <div className="flex items-center gap-1.5 h-6">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              ) : null}
            </div>
          </div>

          {/* Action Bar */}
          {isAi && (
            <div className="flex items-center gap-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button variant="ghost" size="icon" className="h-7 w-7 rounded border border-white/5 bg-white/5 text-slate-400 hover:text-white hover:bg-white/10">
                <Copy size={12} />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7 rounded border border-white/5 bg-white/5 text-slate-400 hover:text-white hover:bg-white/10">
                <RefreshCw size={12} />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
