import os
import logging
from typing import List, Dict, Any
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter

logger = logging.getLogger(__name__)

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROMA_DIR = os.path.join(BASE_DIR, "chroma_db")

_embedding_model = None

def get_embedding_model():
    """Initializes the BGE-small embedding model as a Singleton."""
    global _embedding_model
    if _embedding_model is None:
        logger.info("Booting BGE-small embedding model into memory...")
        try:
            _embedding_model = HuggingFaceEmbeddings(
                model_name="BAAI/bge-small-en-v1.5",
                encode_kwargs={'normalize_embeddings': True} 
            )
            logger.info("Embedding model loaded successfully.")
        except Exception as e:
            logger.error(f"Failed to load embedding model: {e}")
            raise RuntimeError(f"Embedding model initialization failed: {e}")
            
    return _embedding_model

def store_documents(chunks: List[Dict[str, Any]]) -> int:
    """
    Safely splits massive text blocks, converts them to Documents, 
    embeds them, and persists to ChromaDB.
    """
    if not chunks:
        logger.warning("No chunks provided. Skipping database insertion.")
        return 0

    try:
        embeddings = get_embedding_model()
        
        # Initial conversion to LangChain Documents
        raw_documents = [
            Document(page_content=chunk["content"], metadata=chunk["metadata"])
            for chunk in chunks if chunk.get("content")
        ]

        if not raw_documents:
            return 0

        # If a slide is a massive wall of text, this safely slices it into overlapping chunks
        # while copying the original slide_number metadata to every slice.
        logger.info("Running text splitter to prevent token overflow...")
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=500,     # Safe limit well below BGE's 512 token max
            chunk_overlap=50,   # Overlap prevents cutting a sentence in half
            separators=["\n\n", "\n", ".", " ", ""]
        )
        
        safe_documents = text_splitter.split_documents(raw_documents)

        logger.info(f"Initializing ChromaDB connection at {CHROMA_DIR}...")
        vector_db = Chroma(
            persist_directory=CHROMA_DIR,
            embedding_function=embeddings,
            collection_name="meeting_assistant_kb"
        )
        
        logger.info(f"Embedding and adding {len(safe_documents)} safe chunks to Vector DB...")
        vector_db.add_documents(safe_documents)
        
        try:
            vector_db.persist()
        except AttributeError:
            pass 

        logger.info("Successfully persisted embedded chunks to disk.")
        return len(safe_documents)

    except Exception as e:
        logger.error(f"Vector Database storage failed: {e}")
        raise RuntimeError(f"Failed to store documents in database: {e}")