from fastapi import FastAPI
from pydantic import BaseModel
from sarvamai import SarvamAI

app = FastAPI()

client = SarvamAI(
    api_subscription_key="sk_2bf0037v_hSaZfXuNJyFV3Bvca1YNy5Kr"
)

class TranscriptionRequest(BaseModel):
    audioPath: str

@app.post("/transcribe")
def transcribe(request: TranscriptionRequest):

    response = client.speech_to_text.transcribe(
        file=open(
            request.audioPath,
            "rb"
        ),
        model="saaras:v3",
        mode="codemix"
    )

    return {
        "transcript": response.transcript,
        "language": response.language_code,
        "confidence": response.language_probability
    }