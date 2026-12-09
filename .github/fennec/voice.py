import os
W = os.environ.get("W", "/tmp/fen")
"""A few cute voice samples for the character (VoxCPM2 voice design: the voice is described in brackets)."""
import traceback
import soundfile as sf
from voxcpm import VoxCPM

model = VoxCPM.from_pretrained("openbmb/VoxCPM2")
LINES = {
    "ru": "Привет! Расскажи, что сейчас больше всего мешает твоему бизнесу, а я подскажу решение.",
    "de": "Hallo! Erzähl mir, was dein Business gerade bremst, und ich zeige dir eine Lösung.",
    "en": "Hi there! Tell me what is holding your business back, and I will show you a solution.",
    "uk": "Привіт! Розкажи, що зараз найбільше заважає твоєму бізнесу, а я підкажу рішення.",
}
STYLES = {
    "a": "(a cute, bright, playful young cartoon creature voice, warm and smiling, a bit fast)",
    "b": "(a soft, gentle, sweet small fairy voice, friendly and calm)",
    "c": "(an energetic, cheerful little mascot voice, high pitched, bubbly)",
}
for s, style in STYLES.items():
    for lang, text in LINES.items():
        try:
            wav = model.generate(text=f"{style}{text}")
            sr = getattr(getattr(model, "tts_model", None), "sample_rate", 48000)
            sf.write(f"{W}/out/voice-{s}-{lang}.wav", wav, sr)
            print("voice", s, lang, flush=True)
        except Exception:
            traceback.print_exc()
