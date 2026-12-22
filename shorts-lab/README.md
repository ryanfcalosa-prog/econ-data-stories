# shorts-lab

Test kit for a separate English "everyday curious facts" Shorts channel (not Median World).
Flat-vector visuals drawn in code (PIL + ffmpeg, CPU), optional AI clips (LTX-2) as backgrounds,
Kokoro TTS for the voice. Nothing here uploads anything.

    pip install pillow numpy kokoro soundfile
    python tts_kokoro.py episodes.onion build/onion            # voice + timings.json
    python -m episodes.onion build/onion.mp4 build/onion/timings.json [--clips build/clips]

`--clips DIR` uses DIR/sceneNN.mp4 as the background of scene NN instead of the code drawing.
AI-generated clips must be disclosed in the video description (LTX-2 license).
Fonts: Inter (OFL-1.1), see shortkit/fonts/LICENSE-Inter.txt.
