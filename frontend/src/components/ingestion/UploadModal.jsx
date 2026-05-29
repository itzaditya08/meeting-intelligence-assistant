import React, { useRef } from 'react';
import { UploadCloud, FileText, Video, XCircle } from 'lucide-react';

const UploadModal = ({ pdfFile, setPdfFile, videoFile, setVideoFile, onUpload, isUploading, error }) => {
    const pdfInputRef = useRef(null);
    const videoInputRef = useRef(null);

    const handleFileChange = (e, type) => {
        const file = e.target.files[0];
        if (!file) return;

        if (type === 'pdf' && file.type !== 'application/pdf') {
            alert("Please upload a valid PDF document.");
            return;
        }
        if (type === 'video' && !file.type.startsWith('video/')) {
            alert("Please upload a valid video file (.mp4, etc.).");
            return;
        }

        if (type === 'pdf') setPdfFile(file);
        if (type === 'video') setVideoFile(file);
    };

    const isReady = pdfFile && videoFile && !isUploading;

    return (
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 ring-1 ring-slate-900/5 p-10 w-full max-w-2xl">
            <div className="text-center mb-10">
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-3">Sync Knowledge Base</h2>
                <p className="text-slate-500 text-sm">Upload your meeting artifacts to synthesize slides, video, and audio into an interactive workspace.</p>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50/80 rounded-xl flex items-start ring-1 ring-red-100">
                    <XCircle className="w-5 h-5 text-red-500 mr-3 mt-0.5 shrink-0" />
                    <p className="text-sm text-red-700 font-medium">{error}</p>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                <div 
                    onClick={() => !isUploading && pdfInputRef.current.click()}
                    className={`relative overflow-hidden rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 border-2 border-dashed ${pdfFile ? 'border-brand-primary bg-indigo-50/50' : 'border-slate-200 hover:border-brand-primary hover:bg-slate-50'}`}
                >
                    <input type="file" accept=".pdf" className="hidden" ref={pdfInputRef} onChange={(e) => handleFileChange(e, 'pdf')} disabled={isUploading} />
                    <div className={`p-3 rounded-xl mb-4 ${pdfFile ? 'bg-indigo-100 text-brand-primary' : 'bg-slate-100 text-slate-400'}`}>
                        <FileText className="w-8 h-8" />
                    </div>
                    <span className="font-semibold text-slate-800">{pdfFile ? 'Deck Ready' : 'Presentation'}</span>
                    <span className="text-xs text-slate-500 mt-1.5 truncate max-w-[180px]">{pdfFile ? pdfFile.name : 'PDF format only'}</span>
                </div>

                <div 
                    onClick={() => !isUploading && videoInputRef.current.click()}
                    className={`relative overflow-hidden rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 border-2 border-dashed ${videoFile ? 'border-brand-accent bg-sky-50/50' : 'border-slate-200 hover:border-brand-accent hover:bg-slate-50'}`}
                >
                    <input type="file" accept="video/*" className="hidden" ref={videoInputRef} onChange={(e) => handleFileChange(e, 'video')} disabled={isUploading} />
                    <div className={`p-3 rounded-xl mb-4 ${videoFile ? 'bg-sky-100 text-brand-accent' : 'bg-slate-100 text-slate-400'}`}>
                        <Video className="w-8 h-8" />
                    </div>
                    <span className="font-semibold text-slate-800">{videoFile ? 'Video Ready' : 'Recording'}</span>
                    <span className="text-xs text-slate-500 mt-1.5 truncate max-w-[180px]">{videoFile ? videoFile.name : 'MP4 or standard video'}</span>
                </div>
            </div>

            <button
                onClick={onUpload}
                disabled={!isReady}
                className={`w-full py-4 rounded-xl font-semibold text-base flex items-center justify-center transition-all duration-300 ${isReady ? 'bg-slate-900 text-white hover:bg-slate-800 shadow-md hover:shadow-lg' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}
            >
                {isUploading ? (
                    <span className="animate-pulse flex items-center">Initializing Omni-Pipeline...</span>
                ) : (
                    <>
                        <UploadCloud className="w-5 h-5 mr-2" />
                        Start Ingestion
                    </>
                )}
            </button>
        </div>
    );
};

export default UploadModal;


