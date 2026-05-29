from pydantic import BaseModel, Field
from typing import List, Optional

class ChatRequest(BaseModel):
    query: str = Field(..., min_length=1, description="The user's question.")
    meeting_id: str = Field(..., description="The unique ID of the meeting returned during upload.")

class SourceMetadata(BaseModel):
    modality: str = Field(..., description="Either 'audio' or 'presentation'")
    source_file: str = Field(..., description="The original filename")
    timestamp: Optional[str] = None
    slide_number: Optional[int] = None
    content_snippet: str = Field(..., description="The exact text chunk used by the AI")

class ChatResponse(BaseModel):
    answer: str
    sources: List[SourceMetadata]