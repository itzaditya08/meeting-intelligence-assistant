import React from 'react';
import { FileText, Play, Image as ImageIcon, AlignLeft } from 'lucide-react';
import { useMeeting } from '../../context/MeetingContext';

const CitationBadge = ({ type, value }) => {
    const { triggerVideoSync, triggerSlideSync, triggerTranscriptSync } = useMeeting();

    const baseStyle = "inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold rounded-md transition-all cursor-pointer ring-1 ring-inset tracking-wide uppercase";

    if (type === 'pdf') {
        return (
            <button 
                onClick={() => triggerSlideSync(parseInt(value))}
                className={`${baseStyle} bg-rose-50/50 text-rose-600 ring-rose-200 hover:bg-rose-100 hover:ring-rose-300 mx-0.5`}
                title={`Jump to Slide ${value}`}
            >
                <FileText className="w-3 h-3" />
                S-{value}
            </button>
        );
    }

    if (type === 'transcript') {
        return (
            <button 
                onClick={() => triggerTranscriptSync(value)}
                className={`${baseStyle} bg-violet-50/50 text-violet-600 ring-violet-200 hover:bg-violet-100 hover:ring-violet-300`}
                title={`Read Transcript at ${value}`}
            >
                <AlignLeft className="w-3 h-3" />
                TXT
            </button>
        );
    }

    if (type === 'video') {
        return (
            <button 
                onClick={() => triggerVideoSync(value)}
                className={`${baseStyle} bg-sky-50/50 text-sky-600 ring-sky-200 hover:bg-sky-100 hover:ring-sky-300`}
                title={`Play Video at ${value}`}
            >
                <Play className="w-3 h-3 fill-current" />
                {value}
            </button>
        );
    }

    if (type === 'visual') {
        return (
            <button 
                onClick={() => triggerVideoSync("00:00")}
                className={`${baseStyle} bg-emerald-50/50 text-emerald-600 ring-emerald-200 hover:bg-emerald-100 hover:ring-emerald-300 mx-0.5`}
                title="View Visual Reference"
            >
                <ImageIcon className="w-3 h-3" />
                VISUAL
            </button>
        );
    }

    return null;
};

export default CitationBadge;




