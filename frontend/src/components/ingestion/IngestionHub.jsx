import React, { useState } from 'react';
import UploadModal from './UploadModal';
import StatusTracker from './StatusTracker';
import { api } from '../../services/api';

const IngestionHub = () => {
    const [pdfFile, setPdfFile] = useState(null);
    const [videoFile, setVideoFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState(null);
    const [metrics, setMetrics] = useState(null);
    const [showTracker, setShowTracker] = useState(false);

    const handleUpload = async () => {
        if (!pdfFile || !videoFile) return;
        
        setError(null);
        setIsUploading(true);
        setShowTracker(true); // Switch UI to tracking mode immediately

        try {
            const response = await api.uploadFiles(pdfFile, videoFile);
            // Once the backend finishes, pass the metrics to the tracker
            setMetrics(response);
        } catch (err) {
            setError(err.message);
            setShowTracker(false); // Drop back to upload screen on failure
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center h-full w-full p-6 relative overflow-hidden">
            {/* Background design elements */}
            <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-brand-primary opacity-5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-brand-accent opacity-5 rounded-full blur-3xl pointer-events-none" />

            <div className="z-10 w-full flex justify-center">
                {!showTracker ? (
                    <UploadModal 
                        pdfFile={pdfFile} setPdfFile={setPdfFile}
                        videoFile={videoFile} setVideoFile={setVideoFile}
                        onUpload={handleUpload}
                        isUploading={isUploading}
                        error={error}
                    />
                ) : (
                    <StatusTracker metrics={metrics} />
                )}
            </div>
        </div>
    );
};

export default IngestionHub;