import logging
import os
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
from models.schemas import ChatRequest, ChatResponse
from services.llm_orchestrator import generate_answer
from services.vector_db import get_embedding_model
from langchain_community.vectorstores import Chroma

logger = logging.getLogger(__name__)
router = APIRouter()

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROMA_DIR = os.path.join(BASE_DIR, "chroma_db")

# Schema for the meeting details response
class MeetingDetailsResponse(BaseModel):
    meeting_id: str
    pdf_url: str
    video_url: str
    transcript: List[dict]

@router.post("/chat", response_model=ChatResponse)
def chat_with_assistant(request: ChatRequest):
    """
    Receives a question and meeting_id, retrieves context, and returns the AI answer.
    """
    logger.info(f"Incoming chat request for meeting: {request.meeting_id}")
    
    try:
        result = generate_answer(query=request.query, meeting_id=request.meeting_id)
        return result
        
    except RuntimeError as re:
        logger.error(f"Service Error: {str(re)}")
        raise HTTPException(status_code=503, detail="AI Generation Engine is currently unreachable or failed.")
        
    except Exception as e:
        logger.error(f"Unexpected Chat Error: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal Server Error during chat processing.")


@router.get("/meeting/{meeting_id}/details", response_model=MeetingDetailsResponse)
def get_meeting_details(meeting_id: str):
    """
    Fetches file URLs and raw transcript data from ChromaDB to populate the frontend Evidence Panel.
    """
    try:
        embeddings = get_embedding_model()
        vector_db = Chroma(
            persist_directory=CHROMA_DIR, 
            embedding_function=embeddings,
            collection_name="meeting_assistant_kb"
        )
        
        # Directly fetch all chunks belonging to this meeting that are specifically audio
        results = vector_db.get(where={"$and": [{"meeting_id": meeting_id}, {"modality": "audio"}]})
        
        transcript_data = []
        if results and "documents" in results and "metadatas" in results:
            for doc, meta in zip(results["documents"], results["metadatas"]):
                transcript_data.append({
                    "timestamp": meta.get("timestamp", "00:00"),
                    "text": doc
                })
        
        # Sort transcript chronologically based on timestamp string (e.g., "01:45")
        transcript_data.sort(key=lambda x: x["timestamp"])

        # Because we used deterministic naming during upload, we know the exact URLs
        return {
            "meeting_id": meeting_id,
            "pdf_url": f"http://127.0.0.1:5000/data/{meeting_id}.pdf",
            "video_url": f"http://127.0.0.1:5000/data/{meeting_id}.mp4",
            "transcript": transcript_data
        }

    except Exception as e:
        logger.error(f"Failed to fetch details for {meeting_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to retrieve meeting details.")




