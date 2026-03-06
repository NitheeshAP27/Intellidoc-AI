"use client";

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, User, Send, Sparkles, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { askQuestion } from '@/lib/api';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

interface RagAssistantProps {
    documentId?: number;
}

export function RagAssistant({ documentId }: RagAssistantProps) {
    const [messages, setMessages] = useState<Message[]>([
        { role: 'assistant', content: "Hello! I've analyzed this document. What would you like to know about it?" }
    ]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isLoading]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userQuery = input.trim();
        setInput("");
        setMessages(prev => [...prev, { role: 'user', content: userQuery }]);
        setIsLoading(true);

        try {
            const response = await askQuestion(userQuery, documentId ? [documentId] : undefined);
            setMessages(prev => [...prev, { role: 'assistant', content: response.answer }]);
        } catch (error) {
            console.error(error);
            setMessages(prev => [...prev, { role: 'assistant', content: "I'm sorry, I encountered an error. Please ensure the backend is running." }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="glass-card flex flex-col overflow-hidden" style={{ height: '520px' }}>
            {/* Header */}
            <div className="p-5 flex items-center gap-3 relative z-10" style={{ borderBottom: '1px solid var(--border-subtle)', background: 'rgba(99,102,241,0.05)' }}>
                <div className="btn-glow p-2 rounded-xl">
                    <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Document Q&A</h2>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Ask questions directly against the document context</p>
                </div>
                <div className="ml-auto hidden sm:flex items-center gap-1.5 text-xs" style={{ color: '#6ee7b7' }}>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    RAG Active
                </div>
            </div>

            {/* Chat Area */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-5 space-y-4"
                style={{ background: 'rgba(0,0,0,0.15)' }}
            >
                <AnimatePresence initial={false}>
                    {messages.map((msg, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 10, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ duration: 0.2 }}
                            className={cn(
                                "flex items-end gap-2.5 max-w-[82%]",
                                msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                            )}
                        >
                            <div className={cn(
                                "w-7 h-7 rounded-full flex items-center justify-center shrink-0",
                                msg.role === 'user'
                                    ? "bg-indigo-600 text-white"
                                    : "text-indigo-300"
                            )} style={{ background: msg.role === 'user' ? undefined : 'rgba(99,102,241,0.2)', border: '1px solid rgba(99,102,241,0.3)' }}>
                                {msg.role === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                            </div>
                            <div
                                className="px-4 py-3 rounded-2xl text-sm leading-relaxed"
                                style={msg.role === 'user' ? {
                                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                    color: '#fff',
                                    borderBottomRightRadius: '4px',
                                    boxShadow: '0 4px 20px rgba(99,102,241,0.35)'
                                } : {
                                    background: 'rgba(255,255,255,0.05)',
                                    border: '1px solid var(--border-subtle)',
                                    color: 'var(--text-secondary)',
                                    borderBottomLeftRadius: '4px'
                                }}
                            >
                                {msg.content}
                            </div>
                        </motion.div>
                    ))}
                    {isLoading && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex items-end gap-2.5 max-w-[82%] mr-auto"
                        >
                            <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0" style={{ background: 'rgba(99,102,241,0.2)', border: '1px solid rgba(99,102,241,0.3)', color: '#a5b4fc' }}>
                                <Bot className="w-3.5 h-3.5" />
                            </div>
                            <div className="px-5 py-3.5 rounded-2xl flex items-center gap-1.5" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-subtle)' }}>
                                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Input */}
            <div className="p-4 z-10" style={{ borderTop: '1px solid var(--border-subtle)', background: 'rgba(8,12,20,0.6)' }}>
                <form onSubmit={handleSubmit} className="relative flex items-center">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask something about the document..."
                        className="input-dark w-full pl-5 pr-14 py-3.5 text-sm"
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || isLoading}
                        className="absolute right-2 p-2.5 rounded-full text-white transition-all disabled:opacity-40"
                        style={{ background: input.trim() && !isLoading ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'rgba(99,102,241,0.3)' }}
                    >
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    </button>
                </form>
            </div>
        </div>
    );
}
