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
## Decision 1: Running the AI and the Web Server Completely Separately

### The Obvious Alternative

Loading the HuggingFace model directly inside the FastAPI web server code.

### Why I didn't

If you put a massive AI model and a web server in the exact same process, the entire app freezes while the AI is "thinking".

If it takes the AI 10 seconds to read a PDF, the whole website stops responding to clicks or uploads during that time.

To solve this, I completely separated them.

I used `vLLM` to run the AI as its own background engine on a separate port. The FastAPI server just talks to it like an external API.

This keeps the web UI lightning-fast and responsive, even while the GPU is maxed out.

---

## Decision 2: Unified Vector Space vs. Siloed Data

### What I decided

I chose to extract the text from the PDFs and transcribe the meeting audio, embedding both into a single `ChromaDB` vector database with metadata tags (`type: audio`, `type: slide`), rather than keeping them in separate databases.

### Why (Not the obvious alternative)

The obvious route is to query the PDF and the video separately.

However, the problem statement requires answering cross-modal questions (e.g., *"What did the speaker say about the budget on slide 4?"*).

If the data is siloed, the AI struggles to connect the dots.

By putting everything into one unified semantic space, the retrieval system can pull a slide chunk and an audio chunk simultaneously, allowing the LLM to easily reason across different modalities.

---

## Decision 3: Extracting Audio via FFmpeg vs. Processing Raw Video Directly

### What I decided

Before sending the meeting data to the AI for transcription, I used `FFmpeg` on the backend to strip out just the audio track as a lightweight file.

### Why (Not the obvious alternative)

The obvious alternative is to pass the entire `500MB .mp4` video file directly into the multimodal model to figure out what was said.

However, doing that consumes massive amounts of GPU memory and drastically slows down processing.

By extracting just the audio track first, I reduced the payload size by over `90%`.

This allows the transcription phase to happen instantly, reserving the heavy video-processing power strictly for visual queries.

---

## Decision 4: Recursive Text Chunking vs. Fixed-Length Chunking

### What I decided

When breaking down the meeting transcripts and slide text for the `ChromaDB` vector database, I used LangChain's `RecursiveCharacterTextSplitter` instead of splitting the text into fixed `500-word` blocks.

### Why (Not the obvious alternative)

The easiest way to chunk data for RAG is to just cut it every `500 words`.

But if you do that, the cut often happens right in the middle of a sentence or a crucial bullet point, destroying the context.

The recursive splitter is smarter—it looks for natural breaking points like double newlines (`\n\n`) or the end of a paragraph.

This ensures that when the AI pulls a chunk of data to answer a question, it receives a complete, coherent thought rather than a broken fragment.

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

If I were shipping this to real enterprise users, I would prioritize features that directly improve the user experience and data quality.

---

## 1. Auto-Generated Summaries & Action Items

Instead of waiting for the user to ask a question, the system would automatically run a background prompt as soon as the meeting finishes processing to generate:

* A bulleted meeting summary
* A list of action items
* Ownership mapping ("Who needs to do what")

In the real world, most users just want a quick recap of the meeting before diving into complex, specific Q&A.

Providing an immediate summary gives instant value the second they open the app.


## 2. Speaker Diarization

Enhance the FFmpeg audio pipeline with `Pyannote.audio` to identify who is speaking, allowing users to query by specific meeting participants.

## 3. Chunked Video Streaming

Currently, the system processes video contexts in large batches.

I would implement adaptive bitrate streaming (`HLS`) and chunked asynchronous processing so users can start querying the first 10 minutes of a meeting while the last 50 minutes are still processing in the background.


---

## 📊 Performance & Resource Optimization

* **Inference Speed:**
  By utilizing `vLLM` with `PagedAttention` instead of standard HuggingFace pipelines, the system maximizes GPU utilization, drastically reducing time-to-first-token (TTFT) for complex cross-modal queries.

* **Cost Efficiency:**
  The architecture is designed to be fully pausable. The self-healing `deploy.sh` script combined with the `/home` directory model caching means the instance can be spun down to `$0/hr` compute costs without losing state or requiring a `15GB` model re-download upon boot.

---
