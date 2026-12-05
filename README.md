# AI/ML Study Assistant — Voice Chatbot

A beginner-friendly study assistant that answers AI and machine learning questions using Gemini.

## Features

- Chat by typing or speaking.
- Hear replies read aloud.
- Continue a conversation using earlier messages in the current page session.
- Get beginner-friendly explanations of AI and machine learning concepts.

## Technology

- Python and FastAPI
- Google Gemini API
- Next.js, React, TypeScript, and Tailwind CSS
- Browser speech recognition and speech synthesis

## Run locally on Windows

1. Install Python, Node.js, and Git if you do not already have them.
2. Clone the repository, or open your existing project folder.
3. In PowerShell, go to the project folder and create a virtual environment:

   ```powershell
   python -m venv venv
   .\venv\Scripts\Activate.ps1

   ```

4. Install Python dependencies and start the FastAPI backend:

   ```powershell
   pip install -r requirements.txt
   uvicorn backend.main:app --reload
   ```

5. In a second terminal, install frontend dependencies and start the Next.js dev server:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

6. Open `http://localhost:3000` in your browser.
