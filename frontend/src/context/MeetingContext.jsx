import React, { createContext, useState, useContext } from 'react';

const MeetingContext = createContext();

export const useMeeting = () => {
    const context = useContext(MeetingContext);
    if (!context) {
        throw new Error("useMeeting must be used within a MeetingProvider");
    }
    return context;
};

export const MeetingProvider = ({ children }) => {
    const [meetingId, setMeetingId] = useState(null);
    const [meetingDetails, setMeetingDetails] = useState(null);
    
    const [chatHistory, setChatHistory] = useState([]);
    const [isThinking, setIsThinking] = useState(false);

    const [activeVideoTime, setActiveVideoTime] = useState(null);
    const [activeSlideNumber, setActiveSlideNumber] = useState(null);
    const [activeTranscriptTime, setActiveTranscriptTime] = useState(null);

    const addMessageToHistory = (role, text, sources = []) => {
        setChatHistory(prev => [...prev, { role, text, sources }]);
    };

    const triggerVideoSync = (timestampStr) => {
        if (!timestampStr) return;
        const [mins, secs] = timestampStr.split(':').map(Number);
        const totalSeconds = (mins * 60) + secs;
        setActiveVideoTime(totalSeconds);
    };

    const triggerSlideSync = (slideNumber) => {
        if (!slideNumber) return;
        setActiveSlideNumber(slideNumber);
    };

    const triggerTranscriptSync = (timestampStr) => {
        if (!timestampStr) return;
        setActiveTranscriptTime(timestampStr);
    };

    const resetSession = () => {
        setMeetingId(null);
        setMeetingDetails(null);
        setChatHistory([]);
        setActiveVideoTime(null);
        setActiveSlideNumber(null);
        setActiveTranscriptTime(null);
    };

    const value = {
        meetingId, setMeetingId,
        meetingDetails, setMeetingDetails,
        chatHistory, addMessageToHistory,
        isThinking, setIsThinking,
        activeVideoTime, triggerVideoSync,
        activeSlideNumber, triggerSlideSync,
        activeTranscriptTime, triggerTranscriptSync,
        resetSession
    };

    return (
        <MeetingContext.Provider value={value}>
            {children}
        </MeetingContext.Provider>
    );
};


