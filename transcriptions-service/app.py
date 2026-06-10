from fastapi import FastAPI
from pydantic import BaseModel
from faster_whisper import WhisperModel

app = FastAPI()

print("Loading model...")

model = WhisperModel(
    "large-v3-turbo",
    device="cpu",
    compute_type="int8"
)

print("Model loaded!")

class TranscriptionRequest(BaseModel):
    audioPath: str

@app.post("/transcribe")
def transcribe(request: TranscriptionRequest):

    print("Transcribing:", request.audioPath)

    segments, info = model.transcribe(
    request.audioPath,
    language="ml",
    beam_size=5
)

    transcript = ""

    for segment in segments:
        transcript += segment.text + " "

    return {
        "language": info.language,
        "transcript": transcript.strip()
    }