import React, { useState, useEffect, useRef } from 'react';
import { createChatSession } from '../services/geminiService';
import { Send, Bot, User, Loader2, AlertCircle } from 'lucide-react';
import type { Chat } from "@google/genai";

interface QAViewProps {
  image: string;
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

const QAView: React.FC<QAViewProps> = ({ image }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: "I've analyzed your study material. What questions do you have?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const chatRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    let isActive = true;

    const initChat = async () => {
      try {
        setIsInitializing(true);
        setError(null);
        
        const chat = await createChatSession(image);
        
        if (isActive && isMounted.current) {
          chatRef.current = chat;
          setIsInitializing(false);
        }
      } catch (err: any) {
        console.error("Failed to init chat", err);
        if (isActive && isMounted.current) {
          setError(err.message || "Failed to connect to AI.");
          setIsInitializing(false);
        }
      }
    };

    initChat();
    
    return () => { 
      isActive = false;
      isMounted.current = false; 
    };
  }, [image]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, isInitializing]);

  const handleSend = async () => {
    if (!input.trim() || !chatRef.current || isLoading || isInitializing) return;

    const userMessage = input.trim();
    setInput('');
    setError(null);
    
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const response = await chatRef.current.sendMessage({ message: userMessage });
      
      if (isMounted.current) {
        const responseText = response.text || "I understand, but I couldn't generate a specific text response.";
        setMessages(prev => [...prev, { role: 'model', text: responseText }]);
      }
    } catch (err: any) {
      console.error("Message sending error:", err);
      if (isMounted.current) {
        setMessages(prev => [...prev, { 
          role: 'model', 
          text: "Sorry, I had trouble processing that request. Please try asking again." 
        }]);
      }
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (error && isInitializing === false && !chatRef.current) {
    return (
      <div className="max-w-2xl mx-auto h-[300px] flex flex-col items-center justify-center bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center">
        <div className="bg-red-50 p-3 rounded-full mb-4">
          <AlertCircle className="w-8 h-8 text-red-500" />
        </div>
        <h3 className="text-lg font-semibold text-slate-900 mb-2">Connection Failed</h3>
        <p className="text-slate-500 mb-6">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto h-[600px] min-h-[50vh] flex flex-col bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
        <div className="p-2 bg-brand-100 rounded-lg text-brand-600">
          <Bot className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-semibold text-slate-900">Study Assistant</h3>
          <p className="text-xs text-slate-500">Ask doubts about your material</p>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {isInitializing ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 text-sm gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-brand-400" />
            <p>Analyzing your document...</p>
          </div>
        ) : (
          <>
            {messages.map((msg, idx) => (
              <div 
                key={idx} 
                className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 
                  ${msg.role === 'user' ? 'bg-slate-900 text-white' : 'bg-brand-100 text-brand-600'}`}
                >
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div 
                  className={`max-w-[80%] p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm
                    ${msg.role === 'user' 
                      ? 'bg-slate-900 text-white rounded-tr-none' 
                      : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
                    }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex items-start gap-3">
                 <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center flex-shrink-0">
                   <Bot className="w-4 h-4" />
                 </div>
                 <div className="bg-white border border-slate-200 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                   <Loader2 className="w-4 h-4 text-brand-600 animate-spin" />
                   <span className="text-xs text-slate-400 font-medium">Thinking...</span>
                 </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-slate-100">
        <div className="flex items-center gap-2 relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder={isInitializing ? "Please wait..." : "Type your question..."}
            disabled={isLoading || isInitializing}
            className="flex-1 pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isLoading || isInitializing}
            className="absolute right-2 p-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors disabled:bg-slate-200 disabled:cursor-not-allowed shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default QAView;