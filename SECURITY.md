# Security

## Reporting a vulnerability

Please don't open a public issue. Use GitHub's [private vulnerability reporting](https://github.com/Gitguy268/webia/security/advisories/new) instead. You'll get an answer within a week.

## What Webia protects

- Inference runs locally in the browser or a selected native engine. Chat prompts stay local. Model search, link lookup and downloads contact the selected hosts.
- `webia-serve` listens on `127.0.0.1` only. It answers only requests whose `Host` is `localhost` (so a website can't reach it through DNS rebinding), and it refuses imports, downloads and deletions whose `Origin` isn't its own page.
- Downloads go into `models/<id>/` only. File paths with `..`, hidden parts or `webia.json` are refused, and each file is checked against its size and SHA-256 when the source lists them.
- Local GGUF imports check file paths, part order, headers, byte counts and available space before publishing a new directory. These checks do not authenticate the weights.
- The listing proxy (`/api/proxy`) only reads from Hugging Face, ModelScope, GitHub and GitLab, and at most 8 MB.
- The page never puts model output into the page as HTML.

## What it doesn't protect

- The stick isn't encrypted. Anyone holding it can read the models on it (Webia keeps no chats).
- Models are data from strangers. Check where a model comes from before you add it.
- Running a program from a shared stick is a risk in both directions: a computer you don't trust can change the programs on the stick.
