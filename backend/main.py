import sys
import os
import subprocess
import logging
from dotenv import load_dotenv
# Force Python to recognize the backend folder as the root
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

# Load Environment Variables
load_dotenv()
PORT = int(os.getenv("PORT", 5000))
HOST = os.getenv("HOST", "0.0.0.0")
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "*").split(",")

from api import upload, chat

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def ensure_ffmpeg():
    try:
        subprocess.run(["ffmpeg", "-version"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    except (subprocess.CalledProcessError, FileNotFoundError):
        logger.warning("FFmpeg not found. Auto-installing...")
        try:
            subprocess.run("apt-get update && apt-get install -y ffmpeg", shell=True, check=True)
        except Exception as e:
            logger.error(f"FFmpeg install failed: {e}")

ensure_ffmpeg()

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
FRONTEND_DIST_DIR = os.path.join(BASE_DIR, "dist") # The compiled React app
os.makedirs(DATA_DIR, exist_ok=True)

app = FastAPI(title="MeetLens API", version="1.0.0")

# Secure CORS policy using environment variables
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS, 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 1. Mount the API Routes
app.include_router(upload.router, prefix="/api/v1", tags=["Ingestion"])
app.include_router(chat.router, prefix="/api/v1", tags=["Generation"])

# 2. Mount the secure Data directory for PDFs/Videos
app.mount("/data", StaticFiles(directory=DATA_DIR), name="data")

# 3. Mount the Frontend Static Assets (JS, CSS)
if os.path.exists(FRONTEND_DIST_DIR):
    app.mount("/assets", StaticFiles(directory=os.path.join(FRONTEND_DIST_DIR, "assets")), name="assets")

# 4. Catch-All Route for React SPA (Must be at the very bottom)
@app.get("/{catchall:path}")
def serve_react_app(catchall: str):
    """Serves the React index.html for all non-API routes."""
    index_path = os.path.join(FRONTEND_DIST_DIR, "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    return {"error": "Frontend build not found. Run 'npm run build' and move the dist folder."}

if __name__ == "__main__":
    import uvicorn
    logger.info(f"Starting production server on {HOST}:{PORT}")
    uvicorn.run(app, host=HOST, port=PORT)



