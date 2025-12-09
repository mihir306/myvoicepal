# MyVoicePal 🎙️

An interactive, energetic voice agent that can chat about your PDFs! 🚀

## Setup

### 1. Backend

The backend uses Python and FastAPI. It requires an OpenAI API key.

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Create a virtual environment (already done) and activate it:
   ```bash
   source venv/bin/activate
   ```
3. Install dependencies (already done):
   ```bash
   pip install -r requirements.txt
   ```
4. **Important**: Set your OpenAI API key!
   - Rename `.env.example` to `.env`
   - Edit `.env` and add your key: `OPENAI_API_KEY=sk-...`

5. Run the server:
   ```bash
   uvicorn main:app --reload
   ```

### 2. Frontend

The frontend uses Next.js.

1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies (already done):
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## Usage

1. Open http://localhost:3000 in Chrome (for best speech recognition support).
2. Upload a PDF using the "Upload PDF" button.
3. Allow microphone access when prompted.
4. Click the "🎤" button to start chatting!
5. Ask specific questions about your PDF or general questions. Sparky is ready to help! ✨

## Features
- **PDF Parsing**: Uploads and indexes PDF content for retrieval.
- **Voice Interaction**: Talks back to you with an energetic persona!
- **Interactive UI**: Glassmorphism design with animations.
