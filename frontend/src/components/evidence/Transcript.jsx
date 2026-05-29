import React, { useEffect } from 'react';
import { useMeeting } from '../../context/MeetingContext';
import { Play, FileX } from 'lucide-react';

const Transcript = ({ transcriptData }) => {
    const { triggerVideoSync, activeTranscriptTime } = useMeeting();

    useEffect(() => {
        if (activeTranscriptTime) {
            const element = document.getElementById(`chunk-${activeTranscriptTime}`);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                element.classList.add('bg-indigo-50/50', 'ring-1', 'ring-indigo-100');
                setTimeout(() => {
                    element.classList.remove('bg-indigo-50/50', 'ring-1', 'ring-indigo-100');
                }, 2500);
            }
        }
    }, [activeTranscriptTime]);

    if (!transcriptData || transcriptData.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full w-full text-slate-400 bg-slate-50 absolute inset-0 pt-16">
                <FileX className="w-10 h-10 mb-4 opacity-50" />
                <p className="font-medium text-slate-500">No transcript available.</p>
            </div>
        );
    }

    return (
        <div className="h-full w-full overflow-y-auto bg-slate-50 scroll-smooth absolute inset-0 p-6 pt-24">
            <div className="max-w-3xl mx-auto space-y-2 pb-24">
                {transcriptData.map((chunk, index) => (
                    <div 
                        id={`chunk-${chunk.timestamp}`}
                        key={index} 
                        className="group flex flex-col sm:flex-row sm:items-start p-4 hover:bg-white rounded-2xl transition-all duration-300"
                    >
                        <button
                            onClick={() => triggerVideoSync(chunk.timestamp)}
                            className="flex items-center gap-1.5 text-brand-primary font-medium text-xs mr-5 mt-1 px-2.5 py-1.5 bg-indigo-50/50 hover:bg-indigo-100 rounded-lg transition-colors shrink-0 cursor-pointer opacity-80 hover:opacity-100 mb-2 sm:mb-0"
                        >
                            <Play className="w-3 h-3 fill-current" />
                            {chunk.timestamp}
                        </button>
                        <p className="text-slate-700 leading-relaxed text-[15px] font-normal tracking-wide">
                            {chunk.text}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Transcript;


