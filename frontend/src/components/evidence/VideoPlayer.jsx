import React, { useRef, useEffect } from 'react';
import { useMeeting } from '../../context/MeetingContext';
import { AlertCircle } from 'lucide-react';

const VideoPlayer = ({ videoUrl }) => {
    const videoRef = useRef(null);
    const { activeVideoTime } = useMeeting();

    // 1. Sanitize the URL for secure Cloudflare deployment
    const isSecure = window.location.protocol === 'https:' || window.location.port === '5000';
    const safeVideoUrl = isSecure && videoUrl ? videoUrl.replace('http://127.0.0.1:5000', '') : videoUrl;

    useEffect(() => {
        if (activeVideoTime !== null && videoRef.current) {
            videoRef.current.currentTime = activeVideoTime;
            
            // 2. Safely handle the browser's Autoplay AbortError without crashing
            const playPromise = videoRef.current.play();
            if (playPromise !== undefined) {
                playPromise.catch(error => {
                    console.warn("Autoplay requires user interaction:", error);
                });
            }
        }
    }, [activeVideoTime]);

    if (!safeVideoUrl) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 bg-slate-100">
                <AlertCircle className="w-10 h-10 mb-4 opacity-50" />
                <p>Video file not found or still processing.</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center h-full bg-slate-900 w-full p-4 relative">
            <div className="relative w-full max-w-4xl aspect-video bg-black rounded-lg shadow-2xl overflow-hidden border border-slate-700 ring-1 ring-white/10">
                <video 
                    ref={videoRef}
                    src={safeVideoUrl}
                    controls
                    controlsList="nodownload"
                    className="w-full h-full object-contain"
                >
                    Your browser does not support the video tag.
                </video>
            </div>
            
            {activeVideoTime !== null && (
                <div className="mt-4 px-4 py-2 bg-slate-800 text-sky-400 rounded-full text-sm flex items-center shadow-lg border border-slate-700 animate-in fade-in slide-in-from-bottom-4 absolute bottom-8">
                    <span className="w-2 h-2 rounded-full bg-sky-500 mr-2 animate-pulse"></span>
                    Synced to timestamp
                </div>
            )}
        </div>
    );
};

export default VideoPlayer;



