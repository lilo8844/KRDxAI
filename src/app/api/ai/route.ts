import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { provider, apiKey, model, prompt, messages, contents, systemInstruction, jsonMode } = body;

    if (!apiKey) {
      return NextResponse.json({ error: "API Key is required" }, { status: 400 });
    }

    if (provider === "gemini") {
      const activeModel = model || "gemini-1.5-flash";
      const requestPayload: any = {
        contents: contents || messages || [{ parts: [{ text: prompt }] }],
      };
      if (systemInstruction) {
        requestPayload.systemInstruction = systemInstruction;
      }

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${activeModel}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestPayload),
        }
      );
      const data = await response.json();
      if (data.error) {
        return NextResponse.json({ error: data.error.message || "Gemini API error" }, { status: 400 });
      }
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
      return NextResponse.json({ text });
    }

    if (provider === "openai") {
      const activeModel = model || "gpt-4o-mini";
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: activeModel,
          messages: messages || [{ role: "user", content: prompt }],
          response_format: jsonMode ? { type: "json_object" } : undefined,
        }),
      });
      const data = await response.json();
      if (data.error) {
        return NextResponse.json({ error: data.error.message || "OpenAI API error" }, { status: 400 });
      }
      const text = data.choices?.[0]?.message?.content || "";
      return NextResponse.json({ text });
    }

    return NextResponse.json({ error: "Invalid provider" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || "Internal server error" }, { status: 500 });
  }
}
