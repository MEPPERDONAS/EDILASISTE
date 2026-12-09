type LlmResult = { text: string; mode: "ia" } | { text: null; mode: "demo"; error?: string };

function geminiApiKey(): string | undefined {
  return process.env.GEMINI_API_KEY || process.env.Gemini_API_Key;
}

export function llmMode(): "ia" | "demo" {
  if (process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY || geminiApiKey()) {
    return "ia";
  }
  return "demo";
}

async function callGemini(system: string, user: string): Promise<string> {
  const apiKey = geminiApiKey();
  if (!apiKey) throw new Error("Falta configurar GEMINI_API_KEY.");

  const model = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: user }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      }),
      signal: AbortSignal.timeout(45_000),
    },
  );
  if (!response.ok) {
    throw new Error(`Gemini ${response.status}: ${await response.text()}`);
  }
  const data = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  return data.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? "")
    .join("") ?? "";
}

async function callOpenAI(system: string, user: string): Promise<string> {
  const base = (process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1").replace(/\/$/, "");
  const response = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
    signal: AbortSignal.timeout(45_000),
  });
  if (!response.ok) {
    throw new Error(`OpenAI ${response.status}: ${await response.text()}`);
  }
  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  return data.choices?.[0]?.message?.content ?? "";
}

async function callAnthropic(system: string, user: string): Promise<string> {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY ?? "",
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-20250514",
      max_tokens: 2200,
      temperature: 0.2,
      system,
      messages: [{ role: "user", content: user }],
    }),
    signal: AbortSignal.timeout(45_000),
  });
  if (!response.ok) {
    throw new Error(`Anthropic ${response.status}: ${await response.text()}`);
  }
  const data = (await response.json()) as {
    content?: { type: string; text?: string }[];
  };
  return data.content?.find((block) => block.type === "text")?.text ?? "";
}

/**
 * Llamada agnóstica al proveedor. Si no hay clave configurada, el agente
 * funciona en modo demo determinista y no realiza ninguna llamada externa.
 */
export async function callLLM(system: string, user: string): Promise<LlmResult> {
  if (llmMode() === "demo") return { text: null, mode: "demo" };
  try {
    const text = process.env.ANTHROPIC_API_KEY
      ? await callAnthropic(system, user)
      : geminiApiKey()
        ? await callGemini(system, user)
        : await callOpenAI(system, user);
    return { text, mode: "ia" };
  } catch (error) {
    console.error("[edilasiste] LLM error, usando modo demo:", error);
    return {
      text: null,
      mode: "demo",
      error: error instanceof Error ? error.message : "Error desconocido",
    };
  }
}
