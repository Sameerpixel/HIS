from faster_whisper import WhisperModel

print("Loading model...")

model = WhisperModel(
    "small",
    device="cpu",
    compute_type="int8"
)

print("Model loaded")

segments, info = model.transcribe(
    "../backend/his-backend/uploads/john_doe_001.wav"
)

print("Language:", info.language)

for segment in segments:
    print(segment.text)