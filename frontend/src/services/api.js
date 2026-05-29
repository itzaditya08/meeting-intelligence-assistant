import axios from 'axios';

// Detect if we are running in a secure/production context
const isProduction = window.location.protocol === 'https:' || window.location.port === '5000';

// Use relative path for production (Cloudflare) so the browser doesn't block it, 
// otherwise use the localhost path for the Vite dev server.
const API_BASE_URL = isProduction ? `${window.location.origin}/api/v1` : 'http://127.0.0.1:5000/api/v1';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    timeout: 120000, 
});

export const api = {
    uploadFiles: async (pdfFile, videoFile) => {
        const formData = new FormData();
        formData.append('pdf_file', pdfFile);
        formData.append('video_file', videoFile);
        const response = await apiClient.post('/upload', formData);
        return response.data;
    },
    askQuestion: async (query, meetingId) => {
        const response = await apiClient.post('/chat', { query, meeting_id: meetingId });
        return response.data;
    },
    getMeetingDetails: async (meetingId) => {
        const response = await apiClient.get(`/meeting/${meetingId}/details`);
        return response.data;
    }
};



