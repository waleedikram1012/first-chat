import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageSquare, Plus, Search, FolderClosed, History, Hash, Triangle, Moon, Sun, ChevronDown, ChevronRight, BookOpen, Sparkles, FileCode2, Terminal, Cpu } from 'lucide-react';
import { ChatSession } from '@/src/types';

interface SidebarLeftProps {
  sessions: ChatSession[];
  activeSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewSession: () => void;
  onDeleteSession: (id: string) => void;
  onToggleTheme?: () => void;
  isLightTheme?: boolean;
  onSelectPrompt?: (prompt: string) => void;
}

export function SidebarLeft({ sessions, activeSessionId, onSelectSession, onNewSession, onDeleteSession, onToggleTheme, isLightTheme, onSelectPrompt }: SidebarLeftProps) {
  const [isProjectsOpen, setIsProjectsOpen] = useState(false);
  const [isResourcesOpen, setIsResourcesOpen] = useState(false);
  
  return (
    <div className="w-[260px] flex-shrink-0 border-r border-white/5 bg-[#0f1115] flex flex-col h-full font-sans">
      {/* Header */}
      <div className="p-5">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center">
            <Triangle className="text-white fill-white" size={16} />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-lg tracking-tight text-white leading-tight">NAVAT AI</span>
            <span className="text-[11px] text-slate-400">Your Intelligent Assistant</span>
          </div>
        </div>

        <button onClick={onNewSession} className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors mb-4 text-sm font-medium text-white shadow-lg shadow-blue-500/20">
          <Plus size={16} />
          New Chat
        </button>

        <div className="relative mb-6">
          <Search size={14} className="absolute left-3 top-2.5 text-slate-400 group-hover:text-violet-400 transition-colors" />
          <input 
            type="text" 
            placeholder="Search Chats" 
            className="w-full bg-[#1b1e24] border border-transparent rounded-lg py-2 pl-9 pr-8 text-xs focus:outline-none focus:border-violet-500/50 text-slate-200 placeholder:text-slate-400 transition-all font-medium"
          />
          <div className="absolute right-3 top-2.5 text-[9px] font-semibold text-slate-400 border border-slate-600 rounded px-1 group-focus-within:border-violet-500/50">⌘K</div>
        </div>

        <button 
          onClick={() => setIsProjectsOpen(!isProjectsOpen)}
          className="w-full flex items-center justify-between py-2.5 px-3 bg-[#1b1e24] hover:bg-white/5 rounded-lg transition-colors text-sm font-medium text-white shadow-sm border border-white/5 group"
        >
          <div className="flex items-center gap-2">
             <Hash size={16} className="text-violet-400 group-hover:text-emerald-400 transition-colors" />
             Projects
          </div>
          {isProjectsOpen ? <ChevronDown size={14} className="text-slate-400" /> : <ChevronRight size={14} className="text-slate-400" />}
        </button>
        
        {isProjectsOpen && (
          <div className="mt-1 pl-1 space-y-1 animate-in slide-in-from-top-1 fade-in duration-200 mb-4">
            <div className="text-xs text-slate-300 py-2 px-3 hover:bg-white/5 rounded-md cursor-pointer flex items-center gap-3 group">
              <FolderClosed size={14} className="text-emerald-400 group-hover:scale-110 transition-transform" />
              Website Redesign
            </div>
            <div className="text-xs text-slate-300 py-2 px-3 hover:bg-white/5 rounded-md cursor-pointer flex items-center gap-3 group">
              <FolderClosed size={14} className="text-violet-400 group-hover:scale-110 transition-transform" />
              Marketing Assets
            </div>
            <div className="text-xs text-slate-300 py-2 px-3 hover:bg-white/5 rounded-md cursor-pointer flex items-center gap-3 group">
              <FolderClosed size={14} className="text-blue-400 group-hover:scale-110 transition-transform" />
              Q3 Planning
            </div>
            <div className="text-xs text-slate-300 py-2 px-3 hover:bg-white/5 rounded-md cursor-pointer flex items-center gap-3 group">
              <Plus size={14} className="text-slate-500 group-hover:text-white transition-colors" />
              <span className="text-slate-400 group-hover:text-white transition-colors">New Project...</span>
            </div>
          </div>
        )}

        <button 
          onClick={() => setIsResourcesOpen(!isResourcesOpen)}
          className="w-full flex items-center justify-between py-2.5 px-3 bg-[#1b1e24] hover:bg-white/5 rounded-lg transition-colors text-sm font-medium text-white shadow-sm border border-white/5 group mt-2"
        >
          <div className="flex items-center gap-2">
             <BookOpen size={16} className="text-blue-400 group-hover:text-emerald-400 transition-colors" />
             Resources
          </div>
          {isResourcesOpen ? <ChevronDown size={14} className="text-slate-400" /> : <ChevronRight size={14} className="text-slate-400" />}
        </button>

        {isResourcesOpen && (
          <div className="mt-1 pl-1 space-y-1 animate-in slide-in-from-top-1 fade-in duration-200 mb-4">
            <div 
              onClick={() => onSelectPrompt?.("Analyze the current market trend for the tech industry and identify key opportunities.")}
              className="text-xs text-slate-300 py-2 px-3 hover:bg-white/5 rounded-md cursor-pointer flex items-center gap-3 group"
            >
              <Sparkles size={14} className="text-emerald-400 group-hover:scale-110 transition-transform" />
              Featured Prompts
            </div>
            <div 
              onClick={() => onSelectPrompt?.("Explain the core architecture of our REST API and how to implement authentication.")}
              className="text-xs text-slate-300 py-2 px-3 hover:bg-white/5 rounded-md cursor-pointer flex items-center gap-3 group"
            >
              <FileCode2 size={14} className="text-violet-400 group-hover:scale-110 transition-transform" />
              API Documentation
            </div>
            <div 
              className="text-xs text-slate-300 py-2 px-3 hover:bg-white/5 rounded-md cursor-pointer flex items-center gap-3 group"
            >
              <Terminal size={14} className="text-blue-400 group-hover:scale-110 transition-transform" />
              CLI Reference
            </div>
            <div 
              className="text-xs text-slate-300 py-2 px-3 hover:bg-white/5 rounded-md cursor-pointer flex items-center gap-3 group"
            >
              <Cpu size={14} className="text-emerald-500 group-hover:scale-110 transition-transform" />
              System Architecture
            </div>
          </div>
        )}
      </div>

      <ScrollArea className="flex-1 px-5 pb-4">
        <div className="mb-6">
          <div className="text-[12px] text-slate-400 flex items-center gap-2 mb-3">
            <History size={14} />
            History
          </div>
          <div className="space-y-1">
            {sessions.map(session => (
              <button
                key={session.id}
                onClick={() => onSelectSession(session.id)}
                className={`w-full text-left p-3 rounded-xl text-sm flex items-start gap-3 transition-colors cursor-pointer ${
                  activeSessionId === session.id 
                    ? 'bg-[#1b1e24] text-white' 
                    : 'text-slate-300 hover:bg-[#1b1e24]/70 border border-transparent'
                }`}
              >
                <MessageSquare size={16} className="text-slate-400 mt-0.5 shrink-0" />
                <div className="flex flex-col overflow-hidden">
                  <span className="truncate flex-1 font-medium">{session.title}</span>
                  <span className="text-[10px] text-slate-500 mt-0.5">
                    {session.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </button>
            ))}
          </div>
          
          <button className="text-[11px] text-slate-500 flex items-center justify-between w-full mt-4 px-2 hover:text-slate-300 transition-colors">
            View all history
            <span className="opacity-70">➔</span>
          </button>
        </div>
      </ScrollArea>
    </div>
  );
}
