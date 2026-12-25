# audio.cpp (reuse family only), WebAssembly + WebGPU

`audiocpp_cli.js` and `audiocpp_cli.wasm` are the browser build of [audio.cpp](https://github.com/0xShug0/audio.cpp)
(Copyright 2026 ShugoAI LLC, Apache-2.0, see LICENSE) at commit a6e32214e762aca6126eb7206a5497f11d064303 with
`audiocpp-reuse-depth.patch` from [Gitguy268/re-use-lite](https://github.com/Gitguy268/re-use-lite) (lets the `reuse`
family load 1 to 30 TFMamba blocks), built by its `scripts/build_browser.sh`. The same files serve the
[RE-USE-Lite-web](https://huggingface.co/spaces/Lucasgitguy-co/RE-USE-Lite-web) Space.
`worker.js` is adapted from audio.cpp's examples/webgpu/worker.js (Apache-2.0).
