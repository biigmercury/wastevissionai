import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const INSTRUCTIONS = `You are a waste management AI assistant for a Nigerian university campus. Analyze the provided image of a waste bin or waste area.

Respond ONLY with a JSON object (no markdown, no code fences, no explanation):
{
  "waste_type": "Plastic | Organic | Paper | Glass | Metal | Hazardous | Mixed | Unknown",
  "severity": "low | medium | high",
  "is_mixed_waste": true | false,
  "overflow_detected": true | false,
  "recommended_action": "short actionable instruction for campus staff",
  "alert_message": "a 2-3 sentence alert message ready to send to cleaning authority, mentioning the location and urgency"
}`;

type AnalyzeBody = {
  imageBase64?: string;
  mimeType?: string;
  location?: string;
};

const ALLOWED_MIME = ["image/jpeg", "image/png", "image/gif", "image/webp"];

function extractJson(text: string): string {
  // Strip ```json fences or any leading/trailing prose, grab the first {...} block.
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : text;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start !== -1 && end !== -1 && end > start) {
    return candidate.slice(start, end + 1);
  }
  return candidate.trim();
}

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY is not configured on the server." },
      { status: 500 }
    );
  }

  let body: AnalyzeBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { imageBase64, mimeType, location } = body;

  if (!imageBase64) {
    return NextResponse.json({ error: "No image provided." }, { status: 400 });
  }

  const media_type = (
    ALLOWED_MIME.includes(mimeType ?? "") ? mimeType : "image/jpeg"
  ) as "image/jpeg" | "image/png" | "image/gif" | "image/webp";

  const client = new Anthropic();

  try {
    const response = await client.messages.create({
      model: "claude-opus-4-8",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: INSTRUCTIONS,
            },
            {
              type: "image",
              source: {
                type: "base64",
                media_type,
                data: imageBase64,
              },
            },
            {
              type: "text",
              text: `Location reported: ${location || "Unknown"}`,
            },
          ],
        },
      ],
    });

    const text =
      response.content[0]?.type === "text" ? response.content[0].text : "";

    try {
      const result = JSON.parse(extractJson(text));
      return NextResponse.json(result);
    } catch {
      return NextResponse.json(
        { error: "Failed to parse AI response", raw: text },
        { status: 502 }
      );
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: `AI request failed: ${message}` },
      { status: 502 }
    );
  }
}
