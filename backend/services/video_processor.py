import os
import cv2
import logging

logger = logging.getLogger(__name__)

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FRAMES_DIR = os.path.join(BASE_DIR, "data", "frames")

def process_video(file_path: str, meeting_id: str, original_filename: str, num_frames: int = 5) -> int:
    """
    Extracts evenly spaced frames from the video/screen recording.
    Resizes them for VRAM safety and saves them for the VLM to read later.
    """
    logger.info(f"Extracting visual frames from: {original_filename}")
    
    # Create a dedicated folder for this specific meeting's frames
    meeting_frames_dir = os.path.join(FRAMES_DIR, meeting_id)
    os.makedirs(meeting_frames_dir, exist_ok=True)
    
    try:
        cap = cv2.VideoCapture(file_path)
        
        # Edge Case: The file is pure audio pretending to be an MP4, or corrupt
        if not cap.isOpened():
            logger.warning(f"Could not open {original_filename} as a video. Skipping frame extraction.")
            return 0
            
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        if total_frames <= 0:
            logger.warning(f"No frames found in {original_filename}.")
            cap.release()
            return 0
            
        fps = cap.get(cv2.CAP_PROP_FPS)
        
        # Calculate exactly which frames to grab to get a uniform timeline of the meeting
        step = max(1, total_frames // num_frames)
        extracted_count = 0
        
        for i in range(num_frames):
            frame_id = int(i * step)
            if frame_id >= total_frames:
                break
                
            cap.set(cv2.CAP_PROP_POS_FRAMES, frame_id)
            ret, frame = cap.read()
            
            if ret:
                # Calculate the exact timestamp for the filename
                timestamp_sec = frame_id / fps if fps > 0 else 0
                mins = int(timestamp_sec // 60)
                secs = int(timestamp_sec % 60)
                timestamp_str = f"{mins:02d}m{secs:02d}s"
                
                frame_filename = f"frame_{i:02d}_{timestamp_str}.jpg"
                frame_path = os.path.join(meeting_frames_dir, frame_filename)
                
                # Edge Case Fix: Prevent VRAM crashes by capping image dimensions to 720p
                height, width = frame.shape[:2]
                max_dim = 720
                if max(height, width) > max_dim:
                    scale = max_dim / max(height, width)
                    frame = cv2.resize(frame, (int(width * scale), int(height * scale)))
                    
                cv2.imwrite(frame_path, frame)
                extracted_count += 1
            
        cap.release()
        logger.info(f"Successfully extracted {extracted_count} key visual frames.")
        return extracted_count
        
    except Exception as e:
        logger.error(f"Failed to process video frames: {str(e)}")
        # We return 0 instead of crashing, allowing audio/pdf ingestion to continue
        return 0