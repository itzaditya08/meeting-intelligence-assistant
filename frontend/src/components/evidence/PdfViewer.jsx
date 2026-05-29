import React, { useState, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { ChevronLeft, ChevronRight, AlertCircle, Loader2 } from 'lucide-react';
import { useMeeting } from '../../context/MeetingContext';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

const PdfViewer = ({ pdfUrl }) => {
    const { activeSlideNumber } = useMeeting();
    const [numPages, setNumPages] = useState(null);
    const [pageNumber, setPageNumber] = useState(1);
    const [error, setError] = useState(null);

    // Sanitize the URL for secure Cloudflare deployment
    const isSecure = window.location.protocol === 'https:' || window.location.port === '5000';
    const safePdfUrl = isSecure && pdfUrl ? pdfUrl.replace('http://127.0.0.1:5000', '') : pdfUrl;

    useEffect(() => {
        if (activeSlideNumber && numPages) {
            setPageNumber(Math.max(1, Math.min(activeSlideNumber, numPages)));
        }
    }, [activeSlideNumber, numPages]);

    const changePage = (offset) => setPageNumber(prev => Math.max(1, Math.min(prev + offset, numPages || 1)));

    if (!safePdfUrl) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 bg-slate-100">
                <AlertCircle className="w-10 h-10 mb-4 opacity-50" />
                <p>Presentation file not found.</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full bg-slate-100/50 relative pt-16">
            <div className="flex-1 overflow-auto p-8 flex justify-center items-start pb-24">
                {error ? <div className="text-red-500 bg-red-50 p-4 rounded-xl">{error}</div> : (
                    <div className="shadow-2xl rounded-lg overflow-hidden bg-white">
                        <Document file={safePdfUrl} onLoadSuccess={({ numPages }) => setNumPages(numPages)} onLoadError={() => setError("Load Failed")}>
                            <Page pageNumber={pageNumber} width={850} renderTextLayer={false} renderAnnotationLayer={false} />
                        </Document>
                    </div>
                )}
            </div>
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-xl ring-1 ring-slate-900/10 shadow-xl rounded-full px-2 py-1.5 flex items-center gap-4 z-10">
                <button onClick={() => changePage(-1)} disabled={pageNumber <= 1} className="p-2 rounded-full hover:bg-slate-100 disabled:opacity-30 transition-colors cursor-pointer"><ChevronLeft className="w-5 h-5"/></button>
                <span className="text-sm font-medium text-slate-700 tabular-nums">{pageNumber} <span className="text-slate-400 mx-1">/</span> {numPages || '-'}</span>
                <button onClick={() => changePage(1)} disabled={pageNumber >= (numPages || 1)} className="p-2 rounded-full hover:bg-slate-100 disabled:opacity-30 transition-colors cursor-pointer"><ChevronRight className="w-5 h-5"/></button>
            </div>
        </div>
    );
};

export default PdfViewer;



