# ai-chat-voice-bot
Chatbot and voicebot project
# AI Chat and Voice Bot

A beginner-friendly chatbot project built with Python, FastAPI, Gemini, and a simple HTML page.

## Features

- Send messages by typing.
- Send messages using the microphone.
- Hear the bot read its reply aloud.
- The bot can use earlier messages during the current page session. Refreshing the page clears that conversation.

## Project folders

- `backend/` — Python API that sends messages to Gemini.
- `frontend/` — Chat page with text and voice controls.
- `requirements.txt` — Python packages needed by the project.
- `.env` — Your private Gemini API key. Do not upload this file to GitHub.

## Setup on Windows

1. Install Python and Git if they are not already installed.
2. Clone this repository, or open the project folder if you already have it.
3. In PowerShell, go to the project folder and create a virtual environment:

   ```powershell
   python -m venv venv
   .\venv\Scripts\Activate.ps1
