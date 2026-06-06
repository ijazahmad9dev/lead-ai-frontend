const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

export const getAiResponse = async (
  query: string,
  userId: string,
  kbType: "default" | "custom" = "default",
  conversationId: string,
  model: string = "gpt-5",
  signal?: AbortSignal,
  leadSource?: string,
  linkedinUrl?: string,
  sdrMessage?: string,
  leadMessage?: string,
): Promise<{
  response: string;
  sources: any[];
  message_id?: string;
} | null> => {
  try {
    const res = await fetch(`${API_BASE}/query`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query,
        user_id: userId,
        kb_type: kbType,
        conversation_id: conversationId,
        model: model,
        lead_source: leadSource,
        linkedin_url: linkedinUrl,
        sdr_message: sdrMessage,
        lead_message: leadMessage,
      }),
      signal,
    });

    if (!res.ok) {
      console.error("Failed to get AI response", res.status);
      return null;
    }
    const body = await res.json();
    return {
      response: body.response || "",
      sources: body.sources || [],
      message_id: body.message_id,
    };
  } catch (e) {
    if (e instanceof Error && e.name === "AbortError") {
      console.log("Stream aborted by user");
      // Re-throw AbortError so the mutation can detect it properly
      throw e;
    }
    console.error("getAiResponse:", e);
    return null;
  }
};

export const getAiResponseStream = async (
  query: string,
  userId: string,
  kbType: "default" | "custom" = "default",
  conversationId: string,
  model: string = "gpt-5",
  signal?: AbortSignal,
  onChunk?: (chunk: string) => void,
  leadSource?: string,
  linkedinUrl?: string,
  sdrMessage?: string,
  leadMessage?: string,
): Promise<{
  response: string;
  sources: any[];
  message_id?: string;
} | null> => {
  try {
    const res = await fetch(`${API_BASE}/query/stream`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query,
        user_id: userId,
        kb_type: kbType,
        conversation_id: conversationId,
        model: model,
        lead_source: leadSource,
        linkedin_url: linkedinUrl,
        sdr_message: sdrMessage,
        lead_message: leadMessage,
      }),
      signal,
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("Failed to get AI response stream", res.status, errorText);
      return null;
    }

    const reader = res.body?.getReader();
    const decoder = new TextDecoder();
    let accumulatedResponse = "";
    let sources: any[] = [];
    let message_id: string | undefined;
    let buffer = "";

    if (!reader) {
      throw new Error("No reader available");
    }

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      buffer += chunk;

      // Split on double newlines (SSE event separator)
      const lines = buffer.split("\n\n");

      // Keep the last incomplete line in the buffer
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = line.substring(6).trim();
          if (!data) continue;

          try {
            const parsed = JSON.parse(data);

            if (parsed.type === "content") {
              accumulatedResponse += parsed.data;
              if (onChunk) {
                onChunk(parsed.data);
              }
            } else if (parsed.type === "done") {
              message_id = parsed.message_id;
              sources = parsed.sources || [];
            } else if (parsed.type === "cancelled") {
              console.log(
                "Stream cancelled - partial response saved to backend",
              );
              // Backend has saved the partial response, just continue
              break;
            } else if (parsed.type === "error") {
              console.error("Stream error:", parsed.error);
              throw new Error(parsed.error);
            }
          } catch (e) {
            console.error("Failed to parse SSE data:", data, e);
          }
        }
      }
    }

    return {
      response: accumulatedResponse,
      sources,
      message_id,
    };
  } catch (e) {
    if (e instanceof Error && e.name === "AbortError") {
      console.log("Stream aborted by user");
      // Re-throw AbortError so the mutation can detect it
      throw e;
    }
    console.error("getAiResponseStream:", e);
    return null;
  }
};

export const generatePrompt = async (
  requirements: string,
  userId: string,
): Promise<{
  status: string;
  generated_prompt: string;
  user_id: string;
} | null> => {
  try {
    const res = await fetch(`${API_BASE}/generate_prompt`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requirements: requirements,
        user_id: userId,
      }),
    });

    if (!res.ok) {
      console.error("Failed to generate prompt", res.status);
      return null;
    }
    const body = await res.json();
    return body;
  } catch (e) {
    console.error("generatePrompt:", e);
    return null;
  }
};
