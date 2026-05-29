import whisper
import warnings
import logging
import torch
import gc
from typing import List, Dict, Any

logger = logging.getLogger(__name__)
warnings.filterwarnings("ignore", category=UserWarning)

MODEL_SIZE = "small" 
_whisper_model = None

def _get_model():
    """Singleton pattern to load Whisper into VRAM exactly once."""
    global _whisper_model
    if _whisper_model is None:
        device = "cuda" if torch.cuda.is_available() else "cpu"
        logger.info(f"Booting Whisper model '{MODEL_SIZE}' into VRAM on device: {device}...")
        
        try:
            _whisper_model = whisper.load_model(MODEL_SIZE, device=device)
            logger.info("Whisper model successfully loaded.")
        except Exception as e:
            logger.error(f"Failed to initialize Whisper AI: {str(e)}")
            raise RuntimeError("Audio transcription engine failed to boot.")
            
    return _whisper_model

def process_audio(file_path: str, meeting_id: str, original_filename: str) -> List[Dict[str, Any]]:
    """
    Transcribes audio/video files (MP3, MP4, WAV).
    Injects meeting_id, safeguards against hallucination loops, and flushes VRAM.
    """
    logger.info(f"Starting audio transcription for: {original_filename}")
    extracted_chunks = []

    try:
        model = _get_model()
        logger.info("Decoding audio stream. This may take a few moments...")
        
        result = model.transcribe(file_path, condition_on_previous_text=False)
        segments = result.get("segments", [])
        
        if not segments:
            logger.warning(f"Whisper processed {original_filename} but detected no human speech.")
            return extracted_chunks

        for segment in segments:
            start_time = segment["start"]
            text = segment["text"].strip()
            
            if text and segment.get("no_speech_prob", 0) < 0.6:
                minutes = int(start_time // 60)
                seconds = int(start_time % 60)
                timestamp_str = f"{minutes:02d}:{seconds:02d}"
                
                extracted_chunks.append({
                    "content": text,
                    "metadata": {
                        "meeting_id": meeting_id,
                        "source_file": original_filename,
                        "modality": "audio",
                        "timestamp": timestamp_str
                    }
                })
                
        logger.info(f"Extracted {len(extracted_chunks)} timestamped chunks from {original_filename}.")
        return extracted_chunks

    except Exception as e:
        logger.error(f"Critical error during Whisper transcription: {str(e)}")
        raise RuntimeError(f"Failed to transcribe media file: {str(e)}")
        
    finally:
        # Edge Case 2: VRAM Death Grip Fix
        # Force PyTorch to release the GPU memory back to vLLM
        if torch.cuda.is_available():
            torch.cuda.empty_cache()
            gc.collect()
            logger.debug("Flushed Whisper VRAM cache.")