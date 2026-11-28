import os
from dotenv import load_dotenv
from fastapi import FastAPI
from google import genai 
from pydantic import BaseModel



load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

app = FastAPI() 

class Message(BaseModel):
    text: str

@app.post("/chat")
def chat(msg: Message):
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=msg.text,
    )
    return {"reply": response.text}