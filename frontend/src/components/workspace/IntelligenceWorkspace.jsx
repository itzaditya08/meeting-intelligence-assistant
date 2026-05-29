import React from 'react';
import ChatWindow from '../chat/ChatWindow';
import EvidencePanel from '../evidence/EvidencePanel';

const IntelligenceWorkspace = () => {
    return (
        <div className="flex w-full h-full overflow-hidden bg-slate-50">
            {/* LEFT PANEL */}
            <div className="flex-1 h-full relative overflow-hidden flex flex-col">
                <EvidencePanel />
            </div>

            {/* RIGHT PANEL - Soft shadow overlay over the left panel */}
            <div className="w-[420px] shrink-0 h-full relative z-10 bg-white shadow-[-4px_0_24px_-10px_rgba(0,0,0,0.08)]">
                <ChatWindow />
            </div>
        </div>
    );
};

export default IntelligenceWorkspace;


