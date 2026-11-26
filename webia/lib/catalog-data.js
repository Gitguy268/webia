// Written by scripts/catalog.mjs: the ready-to-download models, pinned to a
// commit, with each file's size and SHA-256. Do not edit by hand.
export const READY = [
  {
    "id": "smollm2-135m",
    "kind": "chat",
    "name": "SmolLM2 135M",
    "engine": "gguf",
    "repo": "bartowski/SmolLM2-135M-Instruct-GGUF",
    "files": [
      {
        "path": "SmolLM2-135M-Instruct-Q4_K_M.gguf",
        "size": 105454432,
        "sha256": "2e8040ceae7815abe0dcb3540b9995eaa1fa0d2ca9e797d0a635ae4433c68c2d"
      }
    ],
    "licence": "Apache-2.0",
    "does": "A tiny test model. Its answers are weak, but it loads in seconds on any computer.",
    "host": "hf",
    "commit": "09816acd5d99df7be770d85ea30822623dab342c",
    "size": 105454432
  },
  {
    "id": "qwen3.5-0.8b",
    "kind": "chat",
    "name": "Qwen3.5 0.8B",
    "engine": "gguf",
    "repo": "ggml-org/Qwen3.5-0.8B-GGUF",
    "files": [
      {
        "path": "Qwen3.5-0.8B-Q4_0.gguf",
        "size": 563036064,
        "sha256": "57d1997790d1744fba5b40a7317df71ea5e2acee28c47e78f0cce39c0703f8cf"
      },
      {
        "path": "mmproj-Qwen3.5-0.8B-Q8_0.gguf",
        "size": 115923616,
        "sha256": "6c956be1be0cedf25f0c0452c0ec3d084608a5207ffca064f28ced88ace4d84d"
      }
    ],
    "licence": "Apache-2.0",
    "vision": true,
    "default": true,
    "does": "Small chat model that can also look at a picture you add. A good first model.",
    "host": "hf",
    "commit": "1c0b5292de5ccd62235595d1557c0d70d46c3d9d",
    "size": 678959680
  },
  {
    "id": "smolvlm-256m",
    "kind": "chat",
    "name": "SmolVLM 256M",
    "engine": "gguf",
    "repo": "ggml-org/SmolVLM-256M-Instruct-GGUF",
    "files": [
      {
        "path": "SmolVLM-256M-Instruct-Q8_0.gguf",
        "size": 175054528,
        "sha256": "2a31195d3769c0b0fd0a4906201666108834848db768af11de1d2cef7cd35e65"
      },
      {
        "path": "mmproj-SmolVLM-256M-Instruct-Q8_0.gguf",
        "size": 103769856,
        "sha256": "7e943f7c53f0382a6fc41b6ee0c2def63ba4fded9ab8ed039cc9e2ab905e0edd"
      }
    ],
    "licence": "Apache-2.0",
    "vision": true,
    "does": "Very small picture describer. Fast, short answers.",
    "host": "hf",
    "commit": "b9e4379657e1450d04d02eec8e345667265b0a00",
    "size": 278824384
  },
  {
    "id": "qwen3-asr-0.6b",
    "kind": "hear",
    "name": "Qwen3-ASR 0.6B",
    "engine": "gguf",
    "repo": "ggml-org/Qwen3-ASR-0.6B-GGUF",
    "files": [
      {
        "path": "Qwen3-ASR-0.6B-Q8_0.gguf",
        "size": 804749536,
        "sha256": "05c9e10cecb37f6fc0cac0e786195dba82f12c15021f0b8a09473dbf3b6f090d"
      },
      {
        "path": "mmproj-Qwen3-ASR-0.6B-Q8_0.gguf",
        "size": 214392544,
        "sha256": "3b5e371a03e7d14bc1b5a66f38ff3c5eec3a99b3f96deb72b3814da9adafb16d"
      }
    ],
    "licence": "Apache-2.0",
    "default": true,
    "does": "Speech to text in many languages. Talk into the microphone or drop an audio file.",
    "host": "hf",
    "commit": "b98bf4381df3b400b929dcaff0dc83b6dafe221b",
    "size": 1019142080
  },
  {
    "id": "lfm3-omni-2b",
    "kind": "speak",
    "name": "LFM3-Omni 2B",
    "engine": "gguf",
    "repo": "ggml-org/LFM3-Omni-2B-GGUF",
    "files": [
      {
        "path": "LFM3-Omni-2B-Q4_K_M.gguf",
        "size": 1099630048,
        "sha256": "cc0879a5ae593a84ea4681535feb30377f1c867f8feda77b3b5b68b7881dea06"
      },
      {
        "path": "mmproj-LFM3-Omni-2B-Q8_0.gguf",
        "size": 506842432,
        "sha256": "279fb3110acc6c20876016f92487006d95507fccb0699b0ef22ae19cc417c79e"
      }
    ],
    "licence": "LFM Open License v1.0 (free below $10M yearly revenue)",
    "default": true,
    "does": "Reads text out loud in a few built-in voices. It can also chat and listen.",
    "host": "hf",
    "commit": "7bfbae08baaede916f3157d91d40f45023a86c64",
    "size": 1606472480
  },
  {
    "id": "qwen3-tts-1.7b",
    "kind": "speak",
    "name": "Qwen3-TTS 1.7B",
    "engine": "gguf",
    "repo": "ggml-org/Qwen3-TTS-12Hz-1.7B-Base-GGUF",
    "files": [
      {
        "path": "Qwen3-TTS-12Hz-1.7B-Base-Q4_K_M.gguf",
        "size": 1035965280,
        "sha256": "8d18c94acb2addd042f97da63c98be144eafa76d0d9495177eab65130cf85129"
      },
      {
        "path": "mmproj-Qwen3-TTS-12Hz-1.7B-Base-Q8_0.gguf",
        "size": 446422912,
        "sha256": "6fd65188839bcd6ecc91b277ad471e22a0edfada4699a0fe82f1165c18cfcce2"
      }
    ],
    "licence": "Apache-2.0",
    "does": "Reads text out loud in the voice of a short recording you give it.",
    "host": "hf",
    "commit": "ca27d74bc954b73dadab5b71ca265d87fc861a7c",
    "size": 1482388192
  },
  {
    "id": "sd-turbo",
    "kind": "image",
    "name": "SD-Turbo",
    "engine": "sdturbo",
    "repo": "schmuell/sd-turbo-ort-web",
    "files": [
      {
        "path": "text_encoder/model.onnx",
        "size": 681393168,
        "sha256": "5d1f5bd3286abf26313a9e87db6fd32e47d8b1b2a84ffdf470884c3fe89497c4"
      },
      {
        "path": "unet/model.onnx",
        "size": 1733430199,
        "sha256": "7468133d9f7babec9cf6636e160188fe25aad206792c0abdaa722edc676963c4"
      },
      {
        "path": "vae_decoder/model.onnx",
        "size": 99094314,
        "sha256": "b37a85f91a982811957abd6cfb617499742309f7b8e253240da3132e533a7605"
      },
      {
        "path": "tokenizer/merges.txt",
        "size": 524619
      },
      {
        "path": "tokenizer/vocab.json",
        "size": 1059962
      },
      {
        "path": "tokenizer/tokenizer_config.json",
        "size": 855
      },
      {
        "path": "tokenizer/special_tokens_map.json",
        "size": 574
      }
    ],
    "licence": "Stability AI non-commercial research licence",
    "default": true,
    "needsGpu": true,
    "does": "Makes a 512 × 512 picture from a sentence in one step. Needs WebGPU.",
    "host": "hf",
    "commit": "ace89b7d2cd849f9a73914cdbb8a3ea60c853dd1",
    "size": 2515503691
  },
  {
    "id": "musicgen-small",
    "kind": "music",
    "name": "MusicGen small",
    "engine": "musicgen",
    "repo": "Xenova/musicgen-small",
    "files": [
      {
        "path": "config.json",
        "size": 7796
      },
      {
        "path": "generation_config.json",
        "size": 224
      },
      {
        "path": "preprocessor_config.json",
        "size": 275
      },
      {
        "path": "tokenizer.json",
        "size": 2422191
      },
      {
        "path": "tokenizer_config.json",
        "size": 20788
      },
      {
        "path": "special_tokens_map.json",
        "size": 2543
      },
      {
        "path": "onnx/text_encoder_quantized.onnx",
        "size": 110443015,
        "sha256": "336afda84d24205409f20e71da691e5c21585e32aa86e3e38d73543ac6d481fc"
      },
      {
        "path": "onnx/decoder_model_merged_quantized.onnx",
        "size": 428422300,
        "sha256": "9dade5431ef5f3690cde7449d8e881b2d596d1ee5c6472752787d7d470d67091"
      },
      {
        "path": "onnx/encodec_decode.onnx",
        "size": 118056304,
        "sha256": "847918300a85c9a8f93333f482c5740e07c4e2599faed839bbec73fd0d588073"
      }
    ],
    "licence": "CC-BY-NC-4.0 (non-commercial only)",
    "default": true,
    "does": "Makes a short piece of instrumental music from a description.",
    "host": "hf",
    "commit": "6a8096dabfff72909ef5eae41461408e29ae20fd",
    "size": 659375436
  }
]
