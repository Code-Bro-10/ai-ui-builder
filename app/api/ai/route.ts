import Groq from "groq-sdk";
import { NextResponse } from "next/server";

// -------------------- SETUP --------------------
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY!,
});

// -------------------- JSON EXTRACTOR --------------------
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

// -------------------- FAL IMAGE GENERATOR --------------------
async function generateImage(prompt: string) {
  try {
    const response = await fetch("https://fal.run/fal-ai/flux/schnell", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.FAL_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt,
        image_size: "1024x1024",
      }),
    });

    const data = await response.json();

    // FAL returns:  { images: [ { url } ] }
    if (data?.images?.length > 0) {
      return data.images[0].url;
    }

    return "";
  } catch (err) {
    console.error("FAL IMAGE ERROR:", err);
    return "";
  }
}

// -------------------- MAIN API --------------------
export async function POST(req: Request) {
  try {
    const { message } = await req.json();

    // 1️⃣ Ask Groq to generate JSON UI
    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "system",
          content: `
RETURN JSON ONLY.
NO markdown. NO backticks. NO explanation.

YOU MUST ALWAYS RETURN:

{
  "theme": "futuristic-neon",
  "sections": [
    { "type": "navbar", "logo": "string", "links": ["Home","About","Projects","Contact"] },
    { "type": "hero", "title": "string", "subtitle": "string", "background": "" },
    { "type": "about", "title": "string", "content": "string", "image": "" },
    { "type": "services", "items": [ { "name": "string", "description": "string", "icon": "⚡" } ] },
    { "type": "projects", "items": [ { "name": "string", "description": "string", "image": "" } ] },
    { "type": "testimonials", "items": [ { "name": "string", "quote": "string", "avatar": "" } ] },
    { "type": "cta", "title": "string", "button": "string", "link": "/" },
    { "type": "contact", "email": "mail@mail.com", "phone": "12345", "location": "string" },
    { "type": "footer", "text": "© 2025 Neon Futuristic Website" }
  ]
}

RULES:
- ALWAYS return all sections.
- NEVER return empty fields.
- ALWAYS follow futuristic neon theme.
        `,
        },
        { role: "user", content: message },
      ],
    });

    let raw = completion.choices[0].message.content || "";
    raw = raw
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    let ui = extractJSON(raw);

    // 2️⃣ Auto-Generate Images With FAL
    for (const section of ui.sections) {
      if (section.type === "hero") {
        section.background = await generateImage(
          `futuristic neon cyberpunk landscape ${section.title}`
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
            `cyberpunk neon futuristic project showcase ${p.name}`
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

    // 3️⃣ Normalize and return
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
