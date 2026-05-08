/// <reference types="vite/client" />
import { useState, useCallback, useEffect } from 'react';
import { Message, ChatSession, Attachment } from '../types';

export function useChat() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeSession = sessions.find(s => s.id === activeSessionId) || null;

  // Initialize first chat if none exists
  useEffect(() => {
    if (sessions.length === 0) {
      createNewSession();
    }
  }, []);

  const createNewSession = () => {
    const newSession: ChatSession = {
      id: crypto.randomUUID(),
      title: 'New Conversation',
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    return newSession.id;
  };

  const sendMessage = async (content: string, attachments: Attachment[] = []) => {
    if (!activeSessionId) return;

    let sessionId = activeSessionId;
    
    const userMsgId = crypto.randomUUID();
    const userMessage: Message = {
      id: userMsgId,
      role: 'user',
      content,
      createdAt: new Date(),
      attachments
    };

    setSessions(prev => prev.map(s => {
      if (s.id === sessionId) {
        // Auto-generate title based on first message if not set
        const newTitle = s.messages.length === 0 ? content.slice(0, 30) + (content.length > 30 ? '...' : '') : s.title;
        return {
          ...s,
          title: newTitle,
          messages: [...s.messages, userMessage],
          updatedAt: new Date()
        };
      }
      return s;
    }));

    setIsGenerating(true);
    setError(null);

    // AI Message placeholder for streaming
    const aiMsgId = crypto.randomUUID();
    const aiMessage: Message = {
      id: aiMsgId,
      role: 'assistant',
      content: '',
      createdAt: new Date()
    };

    setSessions(prev => prev.map(s => {
      if (s.id === sessionId) {
        return { ...s, messages: [...s.messages, aiMessage] };
      }
      return s;
    }));

    try {
      // Build context including file contents if available
      let systemPrompt = "You are NAVAT AI, an advanced premium AI assistant. Be helpful, concise, and professional.";
      
      const fileContexts = attachments.map(a => 
        `File Name: ${a.name}\nContent:\n${a.content || 'Binary/Image file (no text extracted)'}`
      ).join('\n\n');

      let fullUserMessage = userMessage.content;
      if (fileContexts) {
        fullUserMessage += `\n\nHere are some files the user uploaded for context:\n${fileContexts}`;
      }

      // Collect complete history for the active session (up to userMessage)
      const currentSessionMessages = sessions.find(s => s.id === sessionId)?.messages || [];
      const apiMessages = [
        { role: 'system', content: systemPrompt },
        ...currentSessionMessages.map(m => ({ role: m.role, content: m.content })),
        { role: 'user', content: fullUserMessage }
      ];

      const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY || "API_KEY";

      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "HTTP-Referer": import.meta.env.VITE_SITE_URL || window.location.origin,
          "X-Title": import.meta.env.VITE_APP_NAME || "Nova Workspace",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-pro",
          messages: apiMessages,
          stream: true,
          max_tokens: 2048
        })
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error?.message || `API Error: ${res.status}`);
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder("utf-8");
      
      if (!reader) throw new Error("Stream not available");

      let currentResponse = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ') && line !== 'data: [DONE]') {
            try {
              const data = JSON.parse(line.slice(6));
              const text = data.choices[0]?.delta?.content || '';
              if (text) {
                currentResponse += text;
                // Update AI message state
                setSessions(prev => prev.map(s => {
                  if (s.id === sessionId) {
                    return {
                      ...s,
                      messages: s.messages.map(m => 
                        m.id === aiMsgId ? { ...m, content: currentResponse } : m
                      )
                    };
                  }
                  return s;
                }));
              }
            } catch (e) {
              console.error("Error parsing stream chunk", e);
            }
          }
        }
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during generation.');
      // Append error message note to AI message
      setSessions(prev => prev.map(s => {
        if (s.id === sessionId) {
          return {
             ...s,
             messages: s.messages.map(m => 
               m.id === aiMsgId ? { ...m, content: m.content + `\\n\\n**Error:** ${err.message}` } : m
             )
          }
        }
        return s;
      }));
    } finally {
      setIsGenerating(false);
    }
  };

  const deleteSession = (id: string) => {
    setSessions(prev => prev.filter(s => s.id !== id));
    if (activeSessionId === id) {
      setActiveSessionId(sessions.find(s => s.id !== id)?.id || null);
    }
  };

  return {
    sessions,
    activeSession,
    activeSessionId,
    setActiveSessionId,
    createNewSession,
    sendMessage,
    isGenerating,
    error,
    deleteSession
  };
}
