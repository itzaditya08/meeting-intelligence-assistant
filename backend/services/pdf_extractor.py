import fitz  # PyMuPDF
import logging
from typing import List, Dict, Any

logger = logging.getLogger(__name__)

def process_pdf(file_path: str, meeting_id: str, original_filename: str) -> List[Dict[str, Any]]:
    """
    Extracts text from a PDF page by page.
    Injects meeting_id and filename to prevent data cross-contamination in the Vector DB.
    """
    logger.info(f"Initializing PyMuPDF extraction for: {original_filename}")
    extracted_chunks = []

    try:
        with fitz.open(file_path) as document:
            if document.page_count == 0:
                logger.warning(f"The PDF {original_filename} contains 0 pages.")
                return extracted_chunks

            for page_num in range(len(document)):
                page = document.load_page(page_num)
                raw_text = page.get_text("text")

                if raw_text:
                    clean_text = " ".join(raw_text.split())
                    
                    if clean_text:
                        extracted_chunks.append({
                            "content": clean_text,
                            "metadata": {
                                "meeting_id": meeting_id,
                                "source_file": original_filename,
                                "modality": "presentation",
                                "slide_number": page_num + 1
                            }
                        })
                else:
                    logger.debug(f"Slide {page_num + 1} contains no extractable text.")

        logger.info(f"Extracted {len(extracted_chunks)} mapped chunks from {original_filename}.")
        return extracted_chunks

    except fitz.FileDataError as e:
        logger.error(f"Corrupt PDF file detected: {str(e)}")
        raise ValueError("The uploaded presentation file is corrupted or not a valid PDF.")
    except Exception as e:
        logger.error(f"Unexpected error during PDF processing: {str(e)}")
        raise RuntimeError(f"Internal processing error on PDF extraction: {str(e)}")