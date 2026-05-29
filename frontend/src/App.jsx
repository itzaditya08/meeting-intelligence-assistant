import React from 'react';
import { useMeeting } from './context/MeetingContext';
import { Layers } from 'lucide-react';
import IngestionHub from './components/ingestion/IngestionHub';
import IntelligenceWorkspace from './components/workspace/IntelligenceWorkspace';

function App() {
  const { meetingId } = useMeeting();

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-50">
      <header className="h-14 bg-white border-b border-slate-200/60 flex items-center px-6 shrink-0 z-50 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="bg-brand-primary p-1.5 rounded-lg shadow-inner">
            <Layers className="w-4 h-4 text-white" />
          </div>
          <h1 className="text-lg font-bold tracking-tight text-slate-800">
            MeetLens <span className="font-normal text-slate-400 ml-1 tracking-normal">| Intelligence</span>
          </h1>
        </div>
      </header>

      <main className="flex-grow overflow-hidden relative">
        {!meetingId ? <IngestionHub /> : <IntelligenceWorkspace />}
      </main>
    </div>
  );
}

export default App;



