import React, { useEffect, useRef } from 'react';
import { Bot, User, AlertCircle } from 'lucide-react';
import CitationBadge from './CitationBadge';

const MessageList = ({ messages, isThinking }) => {
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isThinking]);

    const parseTextWithCitations = (text) => {
        if (!text) return null;
        
        const regex = /([\[\(]\s*slide\s*\d+\s*[\]\)]|[\[\(]\s*audio\s*\d{1,2}:\d{2}\s*[\]\)]|[\[\(]\s*visual\s*[\]\)])/gi;
        const parts = text.split(regex);

        return parts.map((part, index) => {
            const lowerPart = part.toLowerCase();
            
            if (lowerPart.includes('slide')) {
                const match = part.match(/\d+/);
                const slideNum = match ? match[0] : null;
                if (slideNum) return <CitationBadge key={index} type="pdf" value={slideNum} />;
            }
            
            if (lowerPart.includes('audio')) {
                const match = part.match(/\d{1,2}:\d{2}/);
                const timeStr = match ? match[0] : null;
                if (timeStr) {
                    return (
                        <span key={index} className="inline-flex gap-1 align-middle mx-1">
                            <CitationBadge type="transcript" value={timeStr} />
                            <CitationBadge type="video" value={timeStr} />
                        </span>
                    );
                }
            }

            if (lowerPart.includes('visual')) {
                return <CitationBadge key={index} type="visual" value="Frame" />;
            }
            
            return <span key={index}>{part}</span>;
        });
    };

    return (
        <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6 scroll-smooth h-full">
            {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center">
                    <div className="bg-slate-100 p-4 rounded-full mb-4">
                        <Bot className="w-8 h-8 text-slate-400" />
                    </div>
                    <p className="text-lg font-semibold text-slate-700">Workspace Active</p>
                    <p className="text-sm text-slate-500 mt-1">Ask questions across slides, video, and audio.</p>
                </div>
            )}

            {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`flex max-w-[88%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                        
                        <div className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center mt-1 ${
                            msg.role === 'user' ? 'bg-slate-200 text-slate-600 ml-3' : 
                            msg.role === 'error' ? 'bg-red-100 text-red-500 mr-3' : 'bg-brand-primary text-white mr-3 shadow-sm'
                        }`}>
                            {msg.role === 'user' ? <User size={14} /> : msg.role === 'error' ? <AlertCircle size={14} /> : <Bot size={14} />}
                        </div>

                        <div className={`px-5 py-3.5 rounded-2xl ${
                            msg.role === 'user' ? 'bg-slate-900 text-white rounded-tr-[4px]' : 
                            msg.role === 'error' ? 'bg-red-50 text-red-700 rounded-tl-[4px] ring-1 ring-red-100' :
                            'bg-slate-50 text-slate-800 rounded-tl-[4px] ring-1 ring-slate-200/50'
                        }`}>
                            <div className="leading-relaxed whitespace-pre-wrap text-[15px]">
                                {msg.role === 'user' ? msg.text : parseTextWithCitations(msg.text)}
                            </div>
                        </div>
                    </div>
                </div>
            ))}

            {isThinking && (
                <div className="flex justify-start">
                    <div className="flex flex-row max-w-[85%]">
                        <div className="flex-shrink-0 w-7 h-7 rounded-full bg-brand-primary text-white mr-3 flex items-center justify-center mt-1 shadow-sm">
                            <Bot size={14} />
                        </div>
                        <div className="px-5 py-4 rounded-2xl rounded-tl-[4px] bg-slate-50 ring-1 ring-slate-200/50 flex items-center gap-1.5">
                            <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-pulse" />
                            <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-pulse delay-150" />
                            <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-pulse delay-300" />
                        </div>
                    </div>
                </div>
            )}
            <div ref={bottomRef} className="h-4" />
        </div>
    );
};

export default MessageList;


