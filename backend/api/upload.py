import logging
import uuid
from fastapi import APIRouter, UploadFile, File, HTTPException
from utils.file_handler import save_upload_file, wipe_previous_sessions
from services.pdf_extractor import process_pdf
from services.audio_transcriber import process_audio
from services.video_processor import process_video
from services.vector_db import store_documents

logger = logging.getLogger(__name__)
router = APIRouter()

@router.post("/upload")
def upload_meeting_files(
    pdf_file: UploadFile = File(...), 
    video_file: UploadFile = File(...)
):
    """
    Handles the end-to-end ingestion pipeline.
    Wipes old data, extracts modalities, and embeds into ChromaDB.
    """
    # 1. Instantly wipe old session data to save disk space
    wipe_previous_sessions()
    
    meeting_id = f"meeting_{uuid.uuid4().hex[:8]}"
    logger.info(f"=== Starting Ingestion Pipeline for Meeting ID: {meeting_id} ===")
    
    try:
        # Save files using the deterministic meeting_id naming schema
        pdf_path_info = save_upload_file(pdf_file, meeting_id)
        video_path_info = save_upload_file(video_file, meeting_id)
        
        # Process Modalities
        pdf_chunks = process_pdf(
            file_path=pdf_path_info["saved_path"],
            meeting_id=meeting_id,
            original_filename=pdf_path_info["original_filename"]
        )
        
        audio_chunks = process_audio(
            file_path=video_path_info["saved_path"],
            meeting_id=meeting_id,
            original_filename=video_path_info["original_filename"]
        )
        
        video_frames_count = process_video(
            file_path=video_path_info["saved_path"],
            meeting_id=meeting_id,
            original_filename=video_path_info["original_filename"]
        )
        
        combined_chunks = pdf_chunks + audio_chunks
        
        if not combined_chunks:
            raise ValueError("No extractable text or speech was found in the provided files.")
            
        chunks_stored = store_documents(combined_chunks)
        
        logger.info(f"=== Pipeline Success for {meeting_id} ===")
        
        return {
            "status": "success",
            "meeting_id": meeting_id,
            "message": "Meeting successfully ingested into Vector Database.",
            "details": {
                "pdf_chunks_extracted": len(pdf_chunks),
                "audio_chunks_extracted": len(audio_chunks),
                "video_frames_extracted": video_frames_count,
                "total_chunks_stored": chunks_stored
            }
        }
        
    except ValueError as ve:
        logger.error(f"Validation Error for {meeting_id}: {str(ve)}")
        raise HTTPException(status_code=400, detail=str(ve))
        
    except Exception as e:
        logger.error(f"Critical Pipeline Failure for {meeting_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal Server Error during ingestion: {str(e)}")

