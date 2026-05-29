import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Image as ImageIcon, FileText, Mic, ArrowRight } from 'lucide-react';
import { useMeeting } from '../../context/MeetingContext';

const StatusTracker = ({ metrics, onComplete }) => {
    const { setMeetingId } = useMeeting();
    const [currentStep, setCurrentStep] = useState(0);

    const steps = [
        "Uploading files to secure server...",
        "PyMuPDF: Extracting slide text...",
        "OpenCV: Sampling key visual frames...",
        "Whisper AI: Transcribing audio track...",
        "ChromaDB: Vectorizing and indexing knowledge..."
    ];

    // Simulate pipeline progress while waiting for backend, or snap to complete if metrics exist
    useEffect(() => {
        if (metrics) {
            setCurrentStep(steps.length);
            return;
        }
        
        const interval = setInterval(() => {
            setCurrentStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
        }, 2500); // Progress visually every 2.5s until API returns

        return () => clearInterval(interval);
    }, [metrics]);

    const handleEnterWorkspace = () => {
        // This triggers the global state change to move to Phase 4
        if (metrics && metrics.meeting_id) {
            setMeetingId(metrics.meeting_id);
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-xl border border-slate-200 p-8 w-full max-w-2xl animate-in fade-in zoom-in duration-300">
            <h2 className="text-2xl font-bold text-brand-dark mb-6 border-b pb-4">Pipeline Status</h2>
            
            {!metrics ? (
                <div className="space-y-4 mb-8">
                    {steps.map((step, index) => (
                        <div key={index} className="flex items-center">
                            {index < currentStep ? (
                                <CheckCircle2 className="w-5 h-5 text-brand-accent mr-3 shrink-0" />
                            ) : index === currentStep ? (
                                <Loader2 className="w-5 h-5 text-brand-primary mr-3 animate-spin shrink-0" />
                            ) : (
                                <div className="w-5 h-5 rounded-full border-2 border-slate-200 mr-3 shrink-0" />
                            )}
                            <span className={index <= currentStep ? 'text-slate-800 font-medium' : 'text-slate-400'}>
                                {step}
                            </span>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="mb-8">
                    <div className="flex items-center text-brand-accent mb-6 bg-emerald-50 p-4 rounded-lg">
                        <CheckCircle2 className="w-6 h-6 mr-3 shrink-0" />
                        <span className="font-bold text-lg">Ingestion Complete. Modalities Extracted.</span>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg text-center">
                            <FileText className="w-6 h-6 mx-auto mb-2 text-red-500" />
                            <div className="text-2xl font-bold text-slate-800">{metrics.details.pdf_chunks_extracted}</div>
                            <div className="text-xs text-slate-500 uppercase tracking-wide">Slide Chunks</div>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg text-center">
                            <ImageIcon className="w-6 h-6 mx-auto mb-2 text-green-500" />
                            <div className="text-2xl font-bold text-slate-800">{metrics.details.video_frames_extracted}</div>
                            <div className="text-xs text-slate-500 uppercase tracking-wide">Visual Frames</div>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg text-center">
                            <Mic className="w-6 h-6 mx-auto mb-2 text-blue-500" />
                            <div className="text-2xl font-bold text-slate-800">{metrics.details.audio_chunks_extracted}</div>
                            <div className="text-xs text-slate-500 uppercase tracking-wide">Audio Chunks</div>
                        </div>
                    </div>
                </div>
            )}

            <button
                onClick={handleEnterWorkspace}
                disabled={!metrics}
                className={`w-full py-4 rounded-lg font-bold text-lg flex items-center justify-center transition-all ${metrics ? 'bg-brand-primary text-white hover:bg-blue-600 shadow-md' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}
            >
                Enter Intelligence Workspace
                {metrics && <ArrowRight className="w-5 h-5 ml-2" />}
            </button>
        </div>
    );
};

export default StatusTracker;