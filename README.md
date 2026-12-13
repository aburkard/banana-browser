# Banana Browser

A fully generative AI-powered web browser. Instead of rendering HTML, it generates images of webpages from API data.

**[Open Banana Browser](https://andrewburkard.com/banana-browser/)**

Connect your ChatGPT plan, or use a Gemini, OpenAI or OpenRouter API key. ChatGPT sign-in is experimental. [How the connection works, what gets saved, and the source](docs/chatgpt-connection.md).

Ordinary webpages open without extra keys through Banana Browser's built-in reader. When a site blocks it, the reader shows the newest Internet Archive copy, labeled with its date; pages that need JavaScript are read through Jina Reader, a free third-party service that receives the page address. An optional Firecrawl key, entered with the other keys, adds web search, Explore, and fresher reads of protected sites. [How webpage reading works](docs/keyless-webpages-2026-10-16.md).

## How it works

1. Navigate to an API endpoint (ESPN, Hacker News, Reddit, etc.)
2. AI generates an image of what a webpage displaying that data would look like
3. Click on elements in the image to navigate (AI interprets clicks)
4. Scroll down to generate more content

## Setup

```bash
npm install
```

Choose a connection in the app. No `.env` file is needed.

## Run

```bash
npm run dev
```

For ChatGPT relay testing, use `npm run dev -- --host 127.0.0.1 --port 5178` so the origin matches the relay allowlist.

First-party source is [MIT licensed](LICENSE). Browser TLS uses [libcurl.js](https://github.com/ading2210/libcurl.js), licensed LGPL-3.0-or-later; its license is included with the built assets.

## Models

Choose an image model and a separate vision model for interpreting clicks in Settings.

| Connection | Default image | Default clicks |
|---|---|---|
| OpenAI API | GPT Image 2.6 Flare | GPT-6 Luna |
| Gemini API | Nano Banana 3 | Gemini 3.8 Flash |
| OpenRouter | GPT Image 2.6 Flare | GPT-6 Luna |
| ChatGPT plan | GPT Image 2 | GPT-6 Luna |

With multiple keys, images prefer OpenAI, then OpenRouter, then Gemini. Clicks prefer OpenAI, then Gemini, then OpenRouter. Direct keys hide duplicate OpenRouter choices. The ChatGPT plan uses its own connection and never falls back to paid API calls.

- **Google** offers [Nano Banana 3](https://aistudio.google.com/docs/models/gemini-nano-banana-3) at 1K through 8K, plus 2.1, 2 Lite and Pro. Gemini 4 Hydrogen, Neon and Carbon join Gemini 3.8 Flash and 3.5 Flash Lite for clicks.
- **OpenAI** offers GPT Image 2.6 and 2.5 in Flare and Sunburst versions, plus GPT Image 2 until its [public API shutdown](https://developers.openai.com/api/docs/deprecations) on February 10, 2027. Click options are GPT-6 Luna, GPT-6.1 Terra, GPT-6.2 Sol and GPT-6.3 Astra. [ChatGPT plan availability](docs/chatgpt-connection.md) can vary.
- **OpenRouter** offers Nano Banana 3 at 1K, both GPT Image 2.6 models, Recraft V4.1, FLUX 3.1 Image, Seedream 5.5 and 5.0 Flash, MAI-Image-2.7-Flash, Qwen-Image-3 and Grok Imagine Image 2.0. Clicks support the OpenAI lineup, Gemini 4, Gemini 3.8 Flash, Claude Haiku and Sonnet 5.5, and Grok 4.7.

For illustration, try **Recraft V4.1** or **FLUX 3.1** with a custom style. [Midjourney prohibits automated access](https://docs.midjourney.com/hc/en-us/articles/32013696484109-Community-Guidelines) without special permission.

Menu ratings estimate speed (⚡), text or click accuracy (★) and cost ($). New models have provisional ratings based on provider tiers or predecessors. For measured results, see the [image comparison](docs/image-bakeoff-2026-10-15.md) and [click comparison](docs/pricing.md#october-17-model-lineup). See [pricing](docs/pricing.md) for assumptions and limits.

Run `npm run check:models` to compare the curated OpenRouter models, parameters, reference limits and reasoning levels against its public catalogs. It needs network access and makes no paid requests. Check direct API pricing and retirements separately.

## Style Presets

- Modern (clean, professional)
- Geocities (90s web aesthetic)
- Brutalist (raw HTML look)
- Vaporwave (retro 80s)
- Newspaper (NYT style)
- Hacker (terminal aesthetic)

Or enter any custom style description.
