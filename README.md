# MeetLens | Omni-Modal Meeting Intelligence Assistant

---

## 🎥 Live Demonstration
**[Click here to watch the full system demo on YouTube](https://youtu.be/NWb_C0Uirfw)**

> *(Note: The live instance is hosted on a cost-optimized JarvisLabs GPU to manage vLLM inference costs and is spun up on demand. Please view the video demonstration above for the complete workflow and UI interactions).*

---

## 📖 What it does

MeetLens is an omni-modal AI assistant that ingests meeting video recordings, audio transcripts, and PDF slide decks to create a single, synchronized, and queryable workspace.

It allows users to ask complex, cross-modal questions about their meetings and provides accurate answers grounded with interactive, clickable citations that instantly jump the user to the exact slide or video timestamp referenced.

---

## 💡 Why I built this

Having previously worked with standard text-based Retrieval-Augmented Generation (RAG) pipelines, I realized a major limitation: real-world corporate knowledge isn't just text.

It is inherently multimodal, spread across visual presentations, spoken context, and physical demonstrations.

I chose this problem because it presented the exact kind of engineering challenge I enjoy—breaking down distinct data silos.

Building MeetLens allowed me to push beyond basic text embeddings and architect a unified pipeline that bridges visual data (slides/video) and semantic data (audio) using modern open-weight multimodal models.

---

## ⚙️ How to run it

The entire application (**Inference + Backend + Frontend**) is designed to run seamlessly on a single **JarvisLabs** Linux GPU instance using a self-healing bash script.

### **Prerequisites**

Ensure your JarvisLabs instance has the repository cloned into the persistent `/home` directory to protect the AI model cache from being wiped during instance pauses.

```bash
# 1. Navigate to the project root
cd /home/meeting_assistant

# 2. Make the deployment script executable (first time only)
chmod +x deploy.sh

# 3. Launch the deployment
./deploy.sh
```

### What the script does automatically

* Checks and reinstalls system dependencies (`FFmpeg`, `Cloudflared`) if the instance was recently paused/wiped.
* Boots the `Qwen2-VL-7B-Instruct` model via `vLLM` in the background (using a protected HuggingFace cache).
* Starts the FastAPI & React unified server via `Uvicorn`.
* Establishes a Cloudflare Tunnel and outputs a secure, public `https://` URL to access the web app.

---

## 🧠 Example Cross-Modal Queries

The system is designed to reason across all three modalities simultaneously.

Here are actual queries the system successfully handles based on the provided datasets:

1. **PDF + Audio Context:**
   *"Based on the presentation slides, what was the exact percentage of children who died before age 5 in 1800? Furthermore, how does the speaker in the audio describe this historical baseline versus our modern world?"*

2. **Video + PDF Context:**
   *"Look carefully at the visual frames extracted from the video. Describe the specific charts or graphs shown on the screen (such as income distribution or GDP). How do these visuals support the presentation deck concept of a positive-sum world?"*

3. **Visual Chart + Audio Elaboration:**
   *"Looking at the chart for UK GDP per capita, what specific shape does the speaker use to describe the growth trend, and what historical event does the speaker say triggered this sudden surge?"*

4. **Slide Text + Audio Synthesis:**
   *"What was the Perry Preschool experiment, who was it for, and what specific long-term benefits did it yield according to both the slide text and the speaker's elaboration?"*

---

# 🏗️ Architecture decisions

---

## Decision 1: Deploying a Self-Healing Monolith via Bash over Docker

### The Obvious Alternative

Containerizing the app with Docker.

### Why I didn't

JarvisLabs GPU instances utilize Docker under the hood, and running nested Docker containers for heavily GPU-dependent tasks (like `vLLM`) introduces unnecessary overhead and complex port mapping.

Instead, I engineered a `deploy.sh` script that enforces idempotency.

It detects if the ephemeral `/root` storage was wiped by a server pause, auto-restores system tools (`apt` and `dpkg`), explicitly maps to the Python `venv`, and routes the heavy model weights to the persistent `/home` drive.

This optimizes cloud costs while keeping the app stateful.

---

## Decision 2: vLLM for Model Serving over HuggingFace Transformers

### The Obvious Alternative

Loading the model directly via standard transformers pipelines inside the FastAPI app.

### Why I didn't

Standard HF pipelines block the event loop and are highly inefficient with GPU memory.

By decoupling the model and serving it via `vLLM` on a dedicated local port, I utilized `PagedAttention` for high-throughput batching.

This prevents the FastAPI backend from bottlenecking during heavy transcription and vectorization tasks.

---

## Decision 3: Synchronized Environment Variables over Hardcoding

### The Obvious Alternative

Hardcoding ports (`5000`, `8000`) into the bash script and Python files.

### Why I didn't

I forced the Bash deployment script to parse the Python backend's `.env` file before executing.

This ensures that the Cloudflare tunnel, Uvicorn server, and `vLLM` engine are dynamically and perfectly aligned.

If a port conflict arises on the host machine, changing a single variable in the `.env` file cascades through the entire architecture safely.

---

# 🤖 What I used AI for

I utilized LLM assistants primarily as a pair-programmer for DevOps, Bash scripting, and navigating the specific ephemeral storage constraints of the JarvisLabs Linux environment.

I hand-wrote the core FastAPI application, the React component architecture, and the RAG logic.

## Where I overrode AI suggestions

Initially, AI tools suggested bypassing a Python virtual environment entirely and installing dependencies globally using the system Python.

I overrode this because global installations on ephemeral cloud paths get wiped on pause.

I forced the architecture to use a strictly localized `/venv` inside the persistent `/home` drive, explicitly mapping all background processes (`nohup`) to that specific binary to guarantee a pause-proof deployment.

---

# 🚀 What I would change with 4 more weeks

If I were shipping this to real enterprise users, I would prioritize the following:

### Speaker Diarization

Enhance the FFmpeg audio pipeline with `Pyannote.audio` to identify who is speaking, allowing users to query by specific meeting participants.

### Chunked Video Streaming

Currently, the system processes video contexts in large batches.

I would implement adaptive bitrate streaming (`HLS`) and chunked asynchronous processing so users can start querying the first 10 minutes of a meeting while the last 50 minutes are still processing in the background.

### Production Reverse Proxy

I would replace the temporary Cloudflare Tunnel with an `Nginx` reverse proxy and `Gunicorn` workers to handle concurrent websocket connections for real-time transcription.

---

## 📊 Performance & Resource Optimization

* **Inference Speed:**
  By utilizing `vLLM` with `PagedAttention` instead of standard HuggingFace pipelines, the system maximizes GPU utilization, drastically reducing time-to-first-token (TTFT) for complex cross-modal queries.

* **Cost Efficiency:**
  The architecture is designed to be fully pausable. The self-healing `deploy.sh` script combined with the `/home` directory model caching means the instance can be spun down to `$0/hr` compute costs without losing state or requiring a `15GB` model re-download upon boot.

---
