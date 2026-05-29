import React, { useState, useEffect } from 'react';
import { useMeeting } from '../../context/MeetingContext';
import { api } from '../../services/api';
import { Loader2, AlertTriangle } from 'lucide-react';

import EvidenceTabs from './EvidenceTabs';
import VideoPlayer from './VideoPlayer';
import PdfViewer from './PdfViewer';
import Transcript from './Transcript';

const EvidencePanel = () => {
    const { meetingId, meetingDetails, setMeetingDetails, activeVideoTime, activeSlideNumber, activeTranscriptTime } = useMeeting();
    
    const [activeTab, setActiveTab] = useState('video');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDetails = async () => {
            if (!meetingId) return;
            try {
                setIsLoading(true);
                const details = await api.getMeetingDetails(meetingId);
                setMeetingDetails(details);
            } catch (err) {
                console.error("Failed to load evidence data", err);
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };
        fetchDetails();
    }, [meetingId, setMeetingDetails]);

    useEffect(() => {
        if (activeVideoTime !== null) setActiveTab('video');
    }, [activeVideoTime]);

    useEffect(() => {
        if (activeSlideNumber !== null) setActiveTab('deck');
    }, [activeSlideNumber]);

    // NEW: Switch to Transcript tab when the transcript button is clicked
    useEffect(() => {
        if (activeTranscriptTime !== null) setActiveTab('transcript');
    }, [activeTranscriptTime]);

    if (isLoading) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center bg-slate-50">
                <Loader2 className="w-10 h-10 text-brand-primary animate-spin mb-4" />
                <p className="text-slate-500 font-medium">Loading Modalities & Grounding Evidence...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center bg-red-50 p-8">
                <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
                <h3 className="text-xl font-bold text-red-800 mb-2">Evidence Retrieval Failed</h3>
                <p className="text-red-600 text-center">{error}</p>
            </div>
        );
    }

    return (
        <div className="flex-1 h-full flex flex-col bg-slate-50 overflow-hidden relative">
            <EvidenceTabs activeTab={activeTab} setActiveTab={setActiveTab} />
            
            <div className="flex-1 overflow-hidden relative">
                {activeTab === 'video' && <VideoPlayer videoUrl={meetingDetails?.video_url} />}
                {activeTab === 'deck' && <PdfViewer pdfUrl={meetingDetails?.pdf_url} />}
                {activeTab === 'transcript' && <Transcript transcriptData={meetingDetails?.transcript} />}
            </div>
        </div>
    );
};

export default EvidencePanel;


