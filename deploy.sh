#!/bin/bash
echo "🚀 Starting MeetLens Production Deployment..."

# --- 1. ENVIRONMENT SYNCHRONIZATION ---
echo "⚙️ Loading configuration from .env..."
# This safely reads your .env file so the bash script uses the exact same ports as Python
set -a
source /home/meeting_assistant/backend/.env
set +a

# Set default fallbacks just in case the .env file is missing variables
BACKEND_PORT=${PORT:-5000}
VLLM_PORT=${VLLM_PORT:-8000}

# --- 2. SYSTEM AUTO-HEALING ---
echo "🔍 Checking system dependencies..."
if ! command -v ffmpeg &> /dev/null; then
    echo "⚠️ FFmpeg missing. Reinstalling from apt..."
    sudo apt-get update -y && sudo apt-get install -y ffmpeg
fi

if ! command -v cloudflared &> /dev/null; then
    echo "⚠️ Cloudflared missing. Downloading and installing..."
    curl -L --output cloudflared.deb https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64.deb
    sudo dpkg -i cloudflared.deb
    rm cloudflared.deb
fi
echo "✅ Dependencies secure."

# --- 3. CLEANUP PREVIOUS SESSIONS ---
pkill -f "vllm"
pkill -f "main.py"
pkill -f "cloudflared"

# --- 4. START AI ENGINE (CACHE-PROTECTED & DYNAMIC PORT) ---
echo "🧠 Booting Qwen 7B Model on port ${VLLM_PORT}..."
export HF_HOME=/home/hf_cache
nohup /home/meeting_assistant/venv/bin/python -m vllm.entrypoints.openai.api_server --model Qwen/Qwen2-VL-7B-Instruct --host 127.0.0.1 --port ${VLLM_PORT} --max-model-len 4096 > model.log 2>&1 &

echo "⏳ Waiting 45 seconds for model to load into GPU memory..."
sleep 45 

# --- 5. START UNIFIED BACKEND ---
echo "⚙️ Starting Unified Web Server on port ${BACKEND_PORT}..."
cd /home/meeting_assistant/backend
nohup /home/meeting_assistant/venv/bin/python main.py > ../server.log 2>&1 &
cd ..

# --- 6. START CLOUDFLARE TUNNEL (DYNAMIC PORT) ---
echo "🌐 Establishing Public Internet Tunnel..."
nohup cloudflared tunnel --url http://127.0.0.1:${BACKEND_PORT} > tunnel.log 2>&1 &

sleep 5

echo "===================================================="
echo "✅ DEPLOYMENT COMPLETE!"
echo "🌍 Your live site is available at:"
grep -o 'https://[-0-9a-zA-Z]*\.trycloudflare.com' tunnel.log
echo "===================================================="