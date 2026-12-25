# Changelog

## Unreleased

First version.

- One conversation with reviewable dictation, transcription, read-aloud and inline image, music and video tools. Model search and link lookup are separate from chat.
- Speak: LvW-Clone, voice copying with ZONOS3-Mini on WebGPU (43 languages) and an optional cleaner for noisy samples (Advanced settings, off by default). Its ZONOS3 files are kept on the stick, or streamed from Hugging Face and cached elsewhere.
- Music: Magenta RealTime 3 through Music-M.rs (WebGPU and WebAssembly). Choose Make music, add a track with the paper clip and it plays a part along with it. Part, length and guidance are in Advanced settings.
- Automatic device settings and per-task model selection with manual overrides in Models.
- Open GGUF files in place or save a validated copy to a drive.
- Models run in the browser tab: llama.cpp through wllama 3.13, SD-Turbo and MusicGen on ONNX Runtime Web, Wan2.2 on Karume. WebGPU or CPU.
- Models live on a USB stick (`webia-serve` with `start.command`, `start.bat`, `start.sh`), in a picked folder, or in the browser's own storage.
- `webia-serve`: static files with range requests and COOP/COEP, resumable checked downloads onto the stick, a listing proxy for ModelScope and GitHub, and a kit zip to copy Webia to another stick.
- USB setup page, step by step for Mac, Windows and Linux.
- Native engines from the stick (Engine › Native): mistral.rs and colibri downloaded by `webia-serve` with pinned SHA-256, or a local Strata; started on 127.0.0.1 and passed through at `/engine/v1/`. Greyed out on hosted copies.
- Hosted on Vercel as well as GitHub Pages.
