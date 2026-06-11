from sarvamai import SarvamAI

client = SarvamAI(
    api_subscription_key="sk_2bf0037v_hSaZfXuNJyFV3Bvca1YNy5Kr"
)

response = client.speech_to_text.transcribe(
    file=open(
        r"C:\Users\H P\Downloads\mal2.mp3",
        "rb"
    ),
    model="saaras:v3",
    mode="transcribe"
)
with open(
    "output.txt",
    "w",
    encoding="utf-8"
) as f:
    f.write(response.transcript)

print(response.transcript)