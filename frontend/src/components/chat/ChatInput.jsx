import React, { useState, useRef, useEffect } from 'react';
import { Sparkles } from 'lucide-react';

const ChatInput = ({ onSend, disabled }) => {
    const [input, setInput] = useState('');
    const textareaRef = useRef(null);

    // Auto-grow logic
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        }
    }, [input]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!input.trim() || disabled) return;
        onSend(input.trim());
        setInput('');
        // Reset height
        if (textareaRef.current) textareaRef.current.style.height = 'auto';
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="px-5 pb-6 pt-2 bg-white">
            <div className="relative flex items-end bg-slate-50 ring-1 ring-slate-200 rounded-3xl overflow-hidden focus-within:ring-2 focus-within:ring-brand-primary focus-within:bg-white transition-all shadow-sm">
                <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={disabled}
                    placeholder="Ask about the meeting..."
                    className="flex-1 max-h-40 min-h-[56px] px-5 py-4 bg-transparent outline-none resize-none text-slate-800 placeholder-slate-400 text-[15px] leading-relaxed"
                    rows={1}
                />
                <button
                    type="submit"
                    disabled={!input.trim() || disabled}
                    className={`p-2.5 m-2.5 rounded-full flex-shrink-0 transition-all duration-300 self-end ${
                        !input.trim() || disabled 
                            ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                            : 'bg-brand-primary text-white shadow-md hover:scale-105'
                    }`}
                >
                    <Sparkles className="w-5 h-5" />
                </button>
            </div>
            <div className="text-center mt-3">
                <span className="text-[10px] text-slate-400 font-medium tracking-wide">Omni-modal Assistant. Citations are verified.</span>
            </div>
        </form>
    );
};

export default ChatInput;


