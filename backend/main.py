import os
from dotenv import load_dotenv
from fastapi import FastAPI
from google import genai 
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware



load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
) 

class Message(BaseModel):
    text: str

@app.post("/chat")
def chat(msg: Message):
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=msg.text,
    )
    return {"reply": response.text}