import os
import shutil
import logging
from fastapi import UploadFile, HTTPException

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UPLOAD_DIR = os.path.join(BASE_DIR, "data")
os.makedirs(UPLOAD_DIR, exist_ok=True)

ALLOWED_EXTENSIONS = {".pdf", ".mp4", ".mp3", ".wav", ".m4a"}

def save_upload_file(upload_file: UploadFile, meeting_id: str) -> dict:
    try:
        original_filename = upload_file.filename or "unknown_file"
        file_extension = os.path.splitext(original_filename)[1].lower()
        
        if file_extension not in ALLOWED_EXTENSIONS:
            logger.error(f"Rejected unsupported file type: {file_extension}")
            raise HTTPException(
                status_code=400, 
                detail=f"Unsupported file type. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
            )

        unique_filename = f"{meeting_id}{file_extension}"
        file_path = os.path.join(UPLOAD_DIR, unique_filename)

        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(upload_file.file, buffer)
            
        logger.info(f"Successfully saved {original_filename} -> {file_path}")
        
        return {
            "saved_path": file_path,
            "original_filename": original_filename,
            "extension": file_extension
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Critical failure saving file {upload_file.filename}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Server file saving failed: {str(e)}")
    finally:
        upload_file.file.close()

def wipe_previous_sessions():
    """
    Eager Garbage Collector.
    Wipes all files and frame directories in the data folder to ensure 
    only the current meeting takes up disk space.
    """
    logger.info("Executing Eager Garbage Collection: Wiping previous sessions...")
    try:
        for filename in os.listdir(UPLOAD_DIR):
            file_path = os.path.join(UPLOAD_DIR, filename)
            
            if os.path.isfile(file_path) or os.path.islink(file_path):
                os.unlink(file_path)
            elif os.path.isdir(file_path):
                shutil.rmtree(file_path)
                
        logger.info("Server storage successfully wiped.")
    except Exception as e:
        logger.error(f"Failed to wipe previous sessions: {str(e)}")


