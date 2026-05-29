import React from 'react';
import MessageList from './MessageList';
import ChatInput from './ChatInput';
import { useMeeting } from '../../context/MeetingContext';
import { api } from '../../services/api';

const ChatWindow = () => {
    const { meetingId, chatHistory, addMessageToHistory, isThinking, setIsThinking } = useMeeting();

    const handleSendMessage = async (text) => {
        if (!text || isThinking) return;

        // Add user message to UI immediately
        addMessageToHistory('user', text);
        setIsThinking(true);

        try {
            // Hit the FastAPI backend
            const response = await api.askQuestion(text, meetingId);
            
            // Add AI response to UI
            addMessageToHistory('bot', response.answer, response.sources);
        } catch (error) {
            // Fallback edge case: API fails, model crashes, or timeout
            addMessageToHistory('error', `Connection Error: ${error.message}`);
        } finally {
            setIsThinking(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-slate-50 border-l border-slate-200 shadow-xl z-10 relative">
            {/* Chat Header */}
            <div className="h-14 bg-white border-b border-slate-200 flex items-center px-6 shrink-0">
                <div className="w-2 h-2 bg-brand-accent rounded-full animate-pulse mr-2"></div>
                <h3 className="font-semibold text-slate-800">Omni-Modal Assistant</h3>
            </div>
            
            <MessageList messages={chatHistory} isThinking={isThinking} />
            <ChatInput onSend={handleSendMessage} disabled={isThinking} />
        </div>
    );
};

export default ChatWindow;