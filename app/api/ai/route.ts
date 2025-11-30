import Groq from "groq-sdk";
import Replicate from "replicate";
import { NextResponse } from "next/server";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY!,
});

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_KEY!,
});

// -------------------- JSON EXTRACTOR (SAFE) --------------------
function extractJSON(text: string) {
  const first = text.indexOf("{");
  const last = text.lastIndexOf("}");

  if (first === -1 || last === -1) {
    throw new Error("AI did not return valid JSON");
  }

  return JSON.parse(text.substring(first, last + 1));
}

// -------------------- UI NORMALIZER --------------------
function normalizeUi(ui: any) {
  if (!ui || typeof ui !== "object") {
    return { theme: "futuristic-neon", sections: [] };
  }

  if (!Array.isArray(ui.sections)) {
    ui.sections = Object.values(ui.sections || {});
  }

  return {
    theme: ui.theme || "futuristic-neon",
    sections: ui.sections || [],
  };
}

// -------------------- IMAGE GENERATOR (Replicate FLUX) --------------------
async function generateImage(prompt: string) {
  try {
    // 1. Create prediction
    let prediction = await replicate.predictions.create({
      version: "black-forest-labs/flux-schnell",
      input: { prompt },
    });

    // 2. Poll until finished (NEW API)
    while (
      prediction.status !== "succeeded" &&
      prediction.status !== "failed" &&
      prediction.status !== "canceled"
    ) {
      await new Promise((res) => setTimeout(res, 1500));
      prediction = await replicate.predictions.get(prediction.id);
    }

    // 3. Return image URL
    if (prediction.status === "succeeded" && prediction.output?.length > 0) {
      return prediction.output[0];
    }

    return "";
  } catch (err) {
    console.error("IMAGE GENERATION ERROR:", err);
    return "";
  }
}

// -------------------- MAIN API --------------------
export async function POST(req: Request) {
  try {
    const { message } = await req.json();

    // 1️⃣ Generate JSON layout using Groq
    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "system",
          content: `
RETURN JSON ONLY.
NO markdown. NO backticks. NO explanation.

YOU MUST ALWAYS RETURN ALL SECTIONS IN THIS ORDER:

[
  { "type": "navbar" },
  { "type": "hero" },
  { "type": "about" },
  { "type": "services" },
  { "type": "projects" },
  { "type": "testimonials" },
  { "type": "cta" },
  { "type": "contact" },
  { "type": "footer" }
]

FULL JSON TEMPLATE YOU MUST ALWAYS RETURN:

{
  "theme": "futuristic-neon",
  "sections": [
    {
      "type": "navbar",
      "logo": "string",
      "links": ["Home","About","Projects","Contact"]
    },
    {
      "type": "hero",
      "title": "string",
      "subtitle": "string",
      "background": ""
    },
    {
      "type": "about",
      "title": "string",
      "content": "string",
      "image": ""
    },
    {
      "type": "services",
      "items": [
        { "name": "string", "description": "string", "icon": "⚡" }
      ]
    },
    {
      "type": "projects",
      "items": [
        { "name": "string", "description": "string", "image": "" }
      ]
    },
    {
      "type": "testimonials",
      "items": [
        { "name": "string", "quote": "string", "avatar": "" }
      ]
    },
    {
      "type": "cta",
      "title": "string",
      "button": "string",
      "link": "/"
    },
    {
      "type": "contact",
      "email": "example@mail.com",
      "phone": "1234567890",
      "location": "string"
    },
    {
      "type": "footer",
      "text": "© 2025 Neon Futuristic Website"
    }
  ]
}

RULES:
- ALWAYS generate ALL SECTIONS.
- NEVER return empty sections.
- NEVER return empty array.
- ALWAYS fill with placeholder text.
- ALWAYS follow futuristic neon theme.
`,
        },
        { role: "user", content: message },
      ],
    });

    // CLEAN AI RESPONSE
    let raw = completion.choices[0].message.content || "";
    raw = raw
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    // SAFE JSON extraction
    let ui = extractJSON(raw);

    // 2️⃣ Auto-generate images for each section type
    for (const section of ui.sections) {
      if (section.type === "hero") {
        section.background = await generateImage(
          `futuristic neon cyberpunk background ${section.title}`
        );
      }

      if (section.type === "about") {
        section.image = await generateImage(
          `futuristic neon portrait ${section.title}`
        );
      }

      if (section.type === "projects") {
        for (const p of section.items) {
          p.image = await generateImage(
            `cyberpunk neon futuristic project thumbnail ${p.name}`
          );
        }
      }

      if (section.type === "testimonials") {
        for (const t of section.items) {
          t.avatar = await generateImage(
            `neon cyberpunk avatar portrait ${t.name}`
          );
        }
      }
    }

    // 3️⃣ Normalize UI and return
    const normalized = normalizeUi(ui);
    return NextResponse.json(normalized);
  } catch (err: any) {
    console.error("SERVER ERROR:", err);
    return NextResponse.json(
      { error: "Server failed: " + err.message },
      { status: 500 }
    );
  }
}
