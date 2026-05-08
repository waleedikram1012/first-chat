import React, { useRef, useEffect, useState } from 'react';
import { SidebarLeft } from './components/layout/SidebarLeft';
import { ChatInput } from './components/chat/ChatInput';
import { ChatMessage } from './components/chat/ChatMessage';
import { useChat } from './hooks/useChat';
import { MessageSquare, FileText, Mic, Brain } from 'lucide-react';

export default function App() {
  const {
    sessions,
    activeSession,
    activeSessionId,
    setActiveSessionId,
    createNewSession,
    sendMessage,
    isGenerating,
    deleteSession
  } = useChat();

  const scrollRef = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Auto scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeSession?.messages, isGenerating]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
    // In a real app we'd also toggle a class on the document body here if we
    // actually implemented the light mode colors across tailwind.
    // For now we'll just keep the variable for the requested button.
  };

  return (
    <div className={`flex h-screen w-full bg-[#050814] text-slate-200 overflow-hidden font-sans ${theme === 'light' ? 'theme-light !bg-slate-50' : ''}`}>
      
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 md:hidden" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 md:relative md:flex flex-shrink-0 h-full transform transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <SidebarLeft 
          sessions={sessions}
          activeSessionId={activeSessionId}
          onSelectSession={(id) => { setActiveSessionId(id); setSidebarOpen(false); }}
          onNewSession={() => { createNewSession(); setSidebarOpen(false); }}
          onDeleteSession={deleteSession}
          onToggleTheme={toggleTheme}
          isLightTheme={theme === 'light'}
          onSelectPrompt={(prompt) => { sendMessage(prompt, []); setSidebarOpen(false); }}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 p-3 md:p-6 overflow-hidden max-w-full">
        
        {/* Main Header */}
        <header className="mb-4 md:mb-6 shrink-0 z-10 flex justify-between items-start">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="md:hidden text-slate-400 hover:text-white transition-colors p-2 -ml-2"
            >
               <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
            </button>
            <div>
              <h2 className="text-xs md:text-sm text-slate-300 mb-0.5 md:mb-1">Welcome 👋</h2>
              <h1 className="text-xl md:text-2xl font-medium text-white tracking-tight leading-tight">
                How can I help you today?
              </h1>
            </div>
          </div>
          <button 
            onClick={toggleTheme}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium hover:bg-white/10 transition-colors"
          >
            {theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode'}
          </button>
        </header>

        {/* Chat Feed / Main Container */}
        <div className="flex-1 overflow-hidden relative flex flex-col bg-transparent rounded-xl md:rounded-2xl">
          <div className="flex-1 overflow-auto relative no-scrollbar" ref={scrollRef}>
            {activeSession?.messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center p-4 md:p-8 max-w-3xl mx-auto text-center animate-fade-in">
                
                <div className="w-12 h-12 md:w-16 md:h-16 mb-4 md:mb-6 inline-flex">
                   <svg width="100%" height="100%" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="32" cy="32" r="24" stroke="#3b82f6" strokeWidth="3" fill="none" opacity="0.8"/>
                      <path d="M12 32 Q32 12 52 32 Q32 52 12 32 Z" stroke="#3b82f6" strokeWidth="3" fill="none" opacity="0.8" />
                      <circle cx="32" cy="32" r="8" fill="#3b82f6" opacity="0.4" className="animate-pulse" />
                   </svg>
                </div>
                
                <h2 className="text-xl md:text-2xl font-semibold mb-2 tracking-tight text-white px-2">Start a conversation with NAVAT AI</h2>
                <p className="text-slate-400 text-xs md:text-sm mb-8 md:mb-12 px-4">Ask questions, get insights, analyze files, and more.</p>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 w-full px-2 md:px-4">
                  <button onClick={() => sendMessage("I need a smart answer regarding...", [])} className="p-5 rounded-xl border border-transparent bg-[#171b24] hover:bg-[#1f242e] transition-all group flex flex-col items-center text-center">
                    <MessageSquare size={20} className="text-slate-400 mb-3" />
                    <p className="text-sm font-semibold text-white mb-2">Smart Answers</p>
                    <p className="text-[11px] text-slate-400 leading-relaxed">Get accurate, context-aware responses</p>
                  </button>
                  <button onClick={() => sendMessage("Please analyze this document", [])} className="p-5 rounded-xl border border-transparent bg-[#171b24] hover:bg-[#1f242e] transition-all group flex flex-col items-center text-center">
                    <FileText size={20} className="text-slate-400 mb-3" />
                    <p className="text-sm font-semibold text-white mb-2">File Analysis</p>
                    <p className="text-[11px] text-slate-400 leading-relaxed">Upload and analyze documents in seconds</p>
                  </button>
                  <button onClick={() => sendMessage("Let's talk using voice", [])} className="p-5 rounded-xl border border-transparent bg-[#171b24] hover:bg-[#1f242e] transition-all group flex flex-col items-center text-center">
                    <Mic size={20} className="text-slate-400 mb-3" />
                    <p className="text-sm font-semibold text-white mb-2">Voice Interaction</p>
                    <p className="text-[11px] text-slate-400 leading-relaxed">Speak naturally and get instant replies</p>
                  </button>
                  <button onClick={() => sendMessage("What can I find in the knowledge hub?", [])} className="p-5 rounded-xl border border-transparent bg-[#171b24] hover:bg-[#1f242e] transition-all group flex flex-col items-center text-center">
                    <Brain size={20} className="text-slate-400 mb-3" />
                    <p className="text-sm font-semibold text-white mb-2">Knowledge Hub</p>
                    <p className="text-[11px] text-slate-400 leading-relaxed">Explore topic-wise prompts and insights</p>
                  </button>
                </div>
              </div>
            ) : (
              <div className="pb-8">
                {activeSession?.messages.map((msg, index) => (
                  <ChatMessage 
                    key={msg.id} 
                    message={msg} 
                    isStreaming={isGenerating && index === activeSession.messages.length - 1} 
                  />
                ))}
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="shrink-0 p-4 pt-2">
            <ChatInput onSend={sendMessage} disabled={isGenerating} />
          </div>
        </div>
      </div>
    </div>
  );
}

