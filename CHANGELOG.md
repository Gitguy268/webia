# Changelog

## Unreleased

First version.

- Speak: LvW-Clone, voice copying with ZONOS3-Mini on WebGPU (43 languages) and an optional cleaner for noisy samples (off by default). Its ZONOS3 files are kept on the stick, or streamed from Hugging Face and cached elsewhere.

- One page with one box: chat, search Hugging Face, or paste a model link (Hugging Face, ModelScope, GitHub, GitLab).
- Modes: Chat (with pictures), Hear (speech to text), Speak (text to speech), Image, Music, Video (experimental).
- Models run in the browser tab: llama.cpp through wllama 3.13, SD-Turbo and MusicGen on ONNX Runtime Web, Wan2.2 on Karume. WebGPU or CPU.
- Models live on a USB stick (`webia-serve` with `start.command`, `start.bat`, `start.sh`), in a picked folder, or in the browser's own storage.
- `webia-serve`: static files with range requests and COOP/COEP, resumable checked downloads onto the stick, a listing proxy for ModelScope and GitHub, and a kit zip to copy Webia to another stick.
- USB setup page, step by step for Mac, Windows and Linux.
