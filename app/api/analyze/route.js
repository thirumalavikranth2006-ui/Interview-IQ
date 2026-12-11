const ollamaUrl = (process.env.OLLAMA_BASE_URL || "http://localhost:11434").replace(/\/$/, "");
const model = process.env.OLLAMA_MODEL || "llama3.2";
const analysisFormat = {
  type: "object",
  properties: {
    score: { type: "integer", minimum: 1, maximum: 10 },
    feedback: { type: "array", items: { type: "string" } },
    filler_words: { type: "array", items: { type: "string" } },
    improved_answer: { type: "string" },
  },
  required: ["score", "feedback", "filler_words", "improved_answer"],
  additionalProperties: false,
};

export async function POST(request) {
  const { question, answer } = await request.json();

  if (!answer || !answer.trim()) {
    return Response.json({ error: "Please enter an answer." }, { status: 400 });
  }

  const prompt = `You are an expert interview coach. Evaluate the candidate's answer.

Interview question: ${question || "Tell me about yourself"}
Candidate's answer: ${answer}

Evaluate clarity, structure, and filler words/vague language. Always provide a complete improved_answer that preserves the candidate's meaning, improves clarity, and does not invent personal details. All fields are required.

Return only JSON matching the required response schema.`;

  let res;
  try {
    res = await fetch(`${ollamaUrl}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model, prompt, stream: false, format: analysisFormat }),
    });
  } catch {
    return Response.json(
      {
        error: `Could not connect to Ollama at ${ollamaUrl}. Start Ollama and make sure the "${model}" model is installed.`,
      },
      { status: 503 }
    );
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    return Response.json(
      { error: data?.error || "LLM request failed." },
      { status: 502 }
    );
  }

  try {
    const analysis = JSON.parse(data?.response || "");
    if (
      !Number.isInteger(analysis.score) ||
      !Array.isArray(analysis.feedback) ||
      !Array.isArray(analysis.filler_words) ||
      typeof analysis.improved_answer !== "string" ||
      !analysis.improved_answer.trim()
    ) {
      return Response.json(
        { error: "The LLM returned incomplete feedback. Please try again." },
        { status: 502 }
      );
    }
    return Response.json(analysis);
  } catch {
    return Response.json(
      { error: "The LLM returned an invalid analysis. Please try again." },
      { status: 502 }
    );
  }
}