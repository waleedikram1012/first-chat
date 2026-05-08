import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Mic, X, FileText, Plus, Image as ImageIcon } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { Attachment } from '@/src/types';

interface ChatInputProps {
  onSend: (message: string, attachments: Attachment[]) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [content, setContent] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isListening, setIsListening] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setContent(prev => prev + (prev.length > 0 ? ' ' : '') + finalTranscript);
        }
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };
      
      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const onDrop = async (acceptedFiles: File[]) => {
    const newAttachments: Attachment[] = [];
    for (const file of acceptedFiles) {
      let textContent = '';
      if (file.type === 'text/plain' || file.type === 'application/json' || file.type.includes('javascript') || file.type.includes('markdown')) {
         textContent = await file.text();
      }
      
      newAttachments.push({
        id: crypto.randomUUID(),
        name: file.name,
        type: file.type,
        size: file.size,
        content: textContent,
        url: URL.createObjectURL(file) 
      });
    }
    setAttachments(prev => [...prev, ...newAttachments]);
  };

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({ 
    onDrop,
    noClick: true,
    noKeyboard: true
  });

  const handleSend = () => {
    if ((content.trim() || attachments.length > 0) && !disabled) {
      onSend(content, attachments);
      setContent('');
      setAttachments([]);
      if (isListening && recognitionRef.current) {
        recognitionRef.current.stop();
        setIsListening(false);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return <ImageIcon size={14} className="text-white" />;
    return <FileText size={14} className="text-white" />;
  };

  return (
    <div {...getRootProps()} className="relative px-4 pb-4 mx-auto max-w-4xl w-full">
      {isDragActive && (
        <div className="absolute inset-0 z-50 rounded-2xl bg-blue-500/10 backdrop-blur-sm border-2 border-blue-500 border-dashed flex items-center justify-center m-4">
          <div className="bg-[#1c2431]/90 text-white px-6 py-3 rounded-full font-medium shadow-2xl flex items-center gap-2">
            <Paperclip className="h-5 w-5 text-blue-400" />
            Drop files here to upload
          </div>
        </div>
      )}

      <div className="relative bg-[#0c1021] border border-blue-500/30 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.15)] flex flex-col p-2 px-3 transition-colors">
        
        {/* Attachments Preview */}
        {attachments.length > 0 && (
          <div className="flex items-center gap-2 p-2 px-3 flex-wrap">
            {attachments.map(att => (
              <div key={att.id} className="relative group/att bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 flex items-center gap-2 max-w-[200px]">
                {getFileIcon(att.type)}
                <div className="truncate text-[11px] text-white">
                  {att.name}
                </div>
                <button 
                  onClick={() => setAttachments(prev => prev.filter(a => a.id !== att.id))}
                  className="text-slate-400 hover:text-white transition-colors ml-1"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-1">
             <button 
               type="button"
               onClick={(e) => { e.preventDefault(); open(); }}
               className="w-10 h-10 rounded-full flex items-center justify-center text-slate-300 hover:bg-white/5 transition-colors group relative"
             >
               <Plus size={20} className="text-blue-400 group-hover:rotate-90 transition-transform" />
             </button>
             
             <label className="cursor-pointer h-10 rounded-full flex items-center justify-center px-2 gap-2 text-sm text-slate-300 hover:bg-white/5 transition-colors group">
               <input {...getInputProps()} className="hidden" />
               <Paperclip size={18} className="opacity-70 group-hover:text-white" />
             </label>

             <button 
               onClick={toggleListening}
               className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${isListening ? 'text-red-500 animate-pulse' : 'text-slate-300 hover:bg-white/5'}`}
             >
               <Mic size={18} className="group-hover:text-white" />
             </button>
          </div>
          
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            className="flex-1 bg-transparent border-none focus-visible:outline-none px-4 py-2 text-[15px] text-white placeholder:text-slate-400 h-[40px] max-h-[120px] resize-none overflow-y-auto"
            rows={1}
            disabled={disabled}
          />

          <button 
            onClick={handleSend}
            disabled={disabled || (!content.trim() && attachments.length === 0)}
            className="w-10 h-10 rounded-full bg-[#1E5DFF] hover:bg-blue-600 text-white flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed my-auto shrink-0"
          >
            <Send size={16} className="-ml-0.5" />
          </button>
        </div>
      </div>
      
      <p className="text-[12px] text-center text-slate-500 mt-3 font-medium">
        NAVAT AI can make mistakes. Please verify important information.
      </p>
    </div>
  );
}
