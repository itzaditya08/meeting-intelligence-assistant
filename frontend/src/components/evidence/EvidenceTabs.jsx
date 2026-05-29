import React from 'react';
import { Video, FileText, AlignLeft } from 'lucide-react';

const EvidenceTabs = ({ activeTab, setActiveTab }) => {
    const tabs = [
        { id: 'video', label: 'Video', icon: Video },
        { id: 'deck', label: 'Slides', icon: FileText },
        { id: 'transcript', label: 'Transcript', icon: AlignLeft }
    ];

    return (
        <div className="w-full flex justify-center py-4 bg-transparent absolute top-0 z-20 pointer-events-none">
            <div className="bg-white/80 backdrop-blur-md p-1.5 rounded-full shadow-sm ring-1 ring-slate-900/5 flex gap-1 pointer-events-auto">
                {tabs.map(tab => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center px-5 py-2 text-sm font-medium rounded-full transition-all duration-200 ${
                                isActive 
                                    ? 'bg-slate-900 text-white shadow-md' 
                                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
                            }`}
                        >
                            <Icon className={`w-4 h-4 mr-2 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                            {tab.label}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default EvidenceTabs;


