InterviewIQ uses a local Ollama model to evaluate interview answers. No hosted LLM API key is required.

## Setup

1. Install [Ollama](https://ollama.com/download) and start it.
2. Pull the default model:

```bash
ollama pull llama3.2
```

3. Start InterviewIQ:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The app connects to Ollama at `http://localhost:11434` and uses `llama3.2` by default. Override these with `OLLAMA_BASE_URL` and `OLLAMA_MODEL` in `.env.local` if needed.
