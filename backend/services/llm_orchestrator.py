import os
import base64
import logging
from typing import Dict, Any
from langchain_community.vectorstores import Chroma
from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, SystemMessage
from services.vector_db import get_embedding_model

logger = logging.getLogger(__name__)

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROMA_DIR = os.path.join(BASE_DIR, "chroma_db")
FRAMES_DIR = os.path.join(BASE_DIR, "data", "frames")

def get_llm():
    return ChatOpenAI(
        model="Qwen/Qwen2-VL-7B-Instruct",
        api_key="EMPTY", 
        base_url="http://127.0.0.1:8000/v1",
        max_tokens=768,
        temperature=0.1, 
        request_timeout=60.0
    )

def generate_answer(query: str, meeting_id: str) -> Dict[str, Any]:
    try:
        embeddings = get_embedding_model()
        vector_db = Chroma(
            persist_directory=CHROMA_DIR, 
            embedding_function=embeddings,
            collection_name="meeting_assistant_kb"
        )
        
        logger.info(f"Retrieving context for meeting: {meeting_id}")
        retrieved_docs = vector_db.similarity_search(
            query=query, 
            k=6, 
            filter={"meeting_id": meeting_id}
        )

        if not retrieved_docs:
            return {
                "answer": "I could not find any information regarding this question in the provided meeting materials.",
                "sources": []
            }

        context_blocks = []
        sources = []
        
        for i, doc in enumerate(retrieved_docs):
            meta = doc.metadata
            modality = meta.get("modality")
            
            if modality == "presentation":
                citation_tag = f"[Slide {meta.get('slide_number')}]"
            else:
                citation_tag = f"[Audio {meta.get('timestamp')}]"
                
            context_blocks.append(f"--- BLOCK {i+1} ---\nContent: \"{doc.page_content}\"\nRequired Citation Tag: {citation_tag}\n")
            
            sources.append({
                "modality": modality,
                "source_file": meta.get("source_file"),
                "timestamp": meta.get("timestamp"),
                "slide_number": meta.get("slide_number"),
                "content_snippet": doc.page_content
            })

        joined_context = "\n".join(context_blocks)

        system_prompt = f"""You are a highly precise meeting analysis assistant.
You are analyzing text context blocks (transcripts/slides) and visual frames from a video.

CONTEXT BLOCKS:
{joined_context}

CRITICAL RULES FOR YOUR RESPONSE:
1. You MUST answer the question using ONLY the provided blocks and frames.
2. EVERY SINGLE FACT YOU WRITE MUST END WITH A CITATION TAG.
3. You MUST use SQUARE BRACKETS for citations (e.g., [Slide 4] or [Audio 02:45]). NEVER use parentheses.
4. NEVER output a citation tag by itself. A citation tag must ALWAYS follow a complete, descriptive sentence explaining the fact in your own words.
5. If you describe a chart or graph from the visual frames, you MUST link it to the [Audio MM:SS] tag where the speaker discusses it.

EXAMPLE OF A PERFECT RESPONSE:
The income distribution graph shows that inequality persists [Slide 2]. While presenting this chart, the speaker noted this is a historic decline [Audio 01:45]."""

        meeting_frames_dir = os.path.join(FRAMES_DIR, meeting_id)
        image_payloads = []
        
        if os.path.exists(meeting_frames_dir):
            for frame_file in sorted(os.listdir(meeting_frames_dir)):
                if frame_file.endswith(".jpg"):
                    frame_path = os.path.join(meeting_frames_dir, frame_file)
                    with open(frame_path, "rb") as image_file:
                        encoded_string = base64.b64encode(image_file.read()).decode('utf-8')
                        
                    image_payloads.append({
                        "type": "image_url",
                        "image_url": {"url": f"data:image/jpeg;base64,{encoded_string}"}
                    })

        llm = get_llm()
        
        human_content = [{"type": "text", "text": query}]
        if image_payloads:
            human_content.extend(image_payloads)
            
        messages = [
            SystemMessage(content=system_prompt),
            HumanMessage(content=human_content)
        ]
        
        response = llm.invoke(messages)
        
        return {
            "answer": response.content,
            "sources": sources
        }

    except Exception as e:
        logger.error(f"LLM Orchestration failed: {str(e)}")
        raise RuntimeError(f"Failed to generate AI response: {str(e)}")



