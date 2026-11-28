import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from google.genai import types
from pydantic import BaseModel

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class Turn(BaseModel):
    role: str
    text: str


class Message(BaseModel):
    text: str
    history: list[Turn] = []


@app.post("/chat")
def chat(msg: Message):
    contents = []

    for turn in msg.history[-20:]:
        if turn.role in ["user", "model"]:
            contents.append(
                types.Content(
                    role=turn.role,
                    parts=[types.Part.from_text(text=turn.text)],
                )
            )

    contents.append(
        types.Content(
            role="user",
            parts=[types.Part.from_text(text=msg.text)],
        )
    )

    response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents=contents,
    config=types.GenerateContentConfig(
        system_instruction=(
            "You are a friendly AI and machine learning study assistant "
            "for a second-year B.Tech student. Explain concepts in clear, "
            "beginner-friendly language. Break difficult ideas into small "
            "steps and use simple examples. For code questions, explain "
            "what the important lines do. If a question is unclear, ask "
            "one short clarifying question. Say when you are unsure instead "
            "of inventing facts."
        )
    ),
)

    return {"reply": response.text}