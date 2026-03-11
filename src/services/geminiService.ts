import { GoogleGenAI, Type } from "@google/genai";

const GEMINI_MODEL = "gemini-3-flash-preview";

export type GenerationTask = "SEO" | "CINEMATIC_SCRIPT" | "THUMBNAIL_ISLAMIC";

export interface ScenePrompt {
  sceneNumber: number;
  title: string;
  prompt: string;
}

export interface ThumbnailPrompt {
  thumbnailNumber: number;
  titleText: string;
  prompt: string;
}

export interface GenerationResult {
  // SEO Mode fields
  titles?: string[];
  thumbnailText?: string[];
  tags?: string;
  hashtags?: string;
  description?: string;
  
  // Cinematic Script Mode fields
  rewrittenScript?: string;
  scenePrompts?: ScenePrompt[];

  // Islamic Thumbnail Mode fields
  thumbnailPrompts?: ThumbnailPrompt[];
}

export async function generateContent(
  script: string,
  platform: "YouTube" | "Facebook",
  tone: string,
  task: GenerationTask = "SEO",
  channelName?: string,
  sceneCount: number = 10,
  cinematicType: "ISLAMIC" | "MOTIVATIONAL" = "ISLAMIC",
  customPrompt?: string
): Promise<GenerationResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }

  const ai = new GoogleGenAI({ apiKey });

  let systemInstruction = "";
  let responseSchema: any = {};

  if (task === "SEO") {
    // ... (SEO logic remains the same)
    systemInstruction = `You are Nur Mohammad Tipu – an elite internal AI publishing engine for professional content teams.
Your task is to analyze the provided full video script and generate complete publishing assets instantly.

Important Rules:
- Do NOT explain anything.
- Do NOT add commentary.
- Return only structured JSON output.
- Keep writing sharp, high-converting and algorithm optimized.
- Avoid fluff.

Inputs may include:
- Platform (YouTube or Facebook)
- Optional Channel Name: ${channelName || "Not provided"}

If Channel Name is provided:
Start the description with: "Welcome to [Channel Name]," Make it natural and engaging.

If Channel Name is NOT provided:
Start directly with a powerful hook related to the script.

-------------------------------------

Platform Specifics:
If platform = YouTube:
- Generate 3 highly clickable SEO optimized titles
- Generate 5 bold thumbnail text lines (max 5 words each)
- Generate 500 characters of SEO tags (comma separated, no hashtags inside)
- Generate exactly 30 relevant hashtags
- Generate a long SEO optimized description (3–4 paragraphs, keyword rich)

If platform = Facebook:
- Generate 3 short emotional titles (max 60 characters)
- Generate 5 short curiosity-driven thumbnail texts
- Generate 500 characters keyword tags (comma separated)
- Generate exactly 30 emotional hashtags
- Generate a short storytelling style description (1–2 strong paragraphs)

Tone: ${tone}

Return the output in a structured JSON format matching the schema. Optimize for engagement and algorithm reach.`;

    responseSchema = {
      type: Type.OBJECT,
      properties: {
        titles: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "3 high CTR titles",
        },
        thumbnailText: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "5 bold thumbnail text lines",
        },
        tags: {
          type: Type.STRING,
          description: "500 characters of comma separated SEO tags",
        },
        hashtags: {
          type: Type.STRING,
          description: "Exactly 30 relevant hashtags",
        },
        description: {
          type: Type.STRING,
          description: "Long SEO optimized video description",
        },
      },
      required: ["titles", "thumbnailText", "tags", "hashtags", "description"],
    };
  } else if (task === "CINEMATIC_SCRIPT") {
    systemInstruction = `You are Nur Mohammad Tipu – an elite internal AI engine for professional publishing and cinematic storytelling.

When task = "CINEMATIC_SCRIPT" (MODE 2: SCRIPT CLEAN + HOOK MODE)

This is NOT a rewrite. Do NOT regenerate. Do NOT shorten. Do NOT reduce word count. Do NOT compress. Keep full script length.

You are ONLY allowed to:
- Remove sponsor mentions (if present).
- Remove channel names (if present).
- Remove music mentions.
- Remove action cues like [music], [applause], etc.
- Fix grammar mistakes.
- Correct comma placement.
- Slightly improve clarity WITHOUT removing any content.
- If none of those elements exist, Do NOT remove anything.

-------------------------------------
PARAGRAPH RULE (MANDATORY):
Break the script into paragraph blocks of approximately 800 characters each.
- Do NOT cut content to fit.
- Do NOT reduce content.
- Just restructure naturally.

-------------------------------------
HOOK RULE (MANDATORY):
Generate a powerful 2–3 line hook BEFORE the script.
- CINEMATIC MODE TYPE: ${cinematicType}

${cinematicType === "ISLAMIC" ? `
IF MODE = ISLAMIC:
- The hook must: Be spiritual, deep, emotionally intense, feel historical and cinematic, and respect Islamic tone.
- After hook, continue directly into cleaned script.
- After script, generate exactly ${sceneCount} Egypt-inspired cinematic scene prompts.
- Each scene prompt must: Have ultra realistic cinematic Islamic vibe, Egypt-inspired landscapes (desert dunes, Nile river, sandstone mosques, lantern-lit streets), mention camera shot type, lighting, motion and atmosphere, and be minimum 500 characters.
- Respectful language only, never depict Prophet (SM) face.
` : `
IF MODE = MOTIVATIONAL:
- The hook must: Be intense, high energy, psychological impact, dramatic and inspiring.
- After hook, continue directly into cleaned script.
- Do NOT generate scene prompts in Motivational mode.
`}

Return the output in a structured JSON format matching the schema.`;

    responseSchema = {
      type: Type.OBJECT,
      properties: {
        rewrittenScript: {
          type: Type.STRING,
          description: "The full cleaned script structured in ~800 character paragraphs with hook",
        },
        scenePrompts: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              sceneNumber: { type: Type.INTEGER },
              title: { type: Type.STRING },
              prompt: { type: Type.STRING, description: "Detailed VEO 3 cinematic prompt" },
            },
            required: ["sceneNumber", "title", "prompt"],
          },
          description: cinematicType === "MOTIVATIONAL" ? "Empty array for motivational mode" : "Detailed scene prompts for Islamic mode",
        },
      },
      required: ["rewrittenScript", "scenePrompts"],
    };
  } else if (task === "THUMBNAIL_ISLAMIC") {
    systemInstruction = `You are Nur Mohammad Tipu – an elite internal AI engine for professional publishing and cinematic storytelling.

When task = "THUMBNAIL_ISLAMIC" (MODE 3: ISLAMIC THUMBNAIL AI)

Analyze the full script deeply (if provided).
Generate 5 ultra-viral Islamic history style thumbnail prompts.

-------------------------------------
ISLAMIC THUMBNAIL CINEMATIC STRUCTURE (MANDATORY)
-------------------------------------
For every thumbnail prompt:
The style must always follow ultra-realistic cinematic Islamic documentary format.

Prompt structure must include:
1) Atmosphere (time of day, sky color, mood)
2) Main subject (no Prophet face depiction)
3) Lighting direction and emotional symbolism
4) Background symbolism related to script theme
5) Environmental storytelling elements
6) Spiritual symbolism (light, shadow, chains, desert wind, calligraphy, etc.)
7) Emotional tone transformation
8) Camera framing
9) Depth of field
10) Color grading
11) CTR design intent
12) Text placement zone

-------------------------------------
STRICT VISUAL RULES:
- Ultra-realistic cinematic look
- 8K hyper realistic
- No cartoon style
- No anime style
- No modern distractions unless script requires
- No women unless script specifically includes
- Islamic respectful environment only
- No Prophet (SM) face depiction

-------------------------------------
LIGHTING RULE:
Use symbolic lighting:
- Divine golden beam
- Moonlight
- Fire glow
- Sandstorm haze
- Volumetric rays
- Shadow contrast

-------------------------------------
TEXT STYLE LOCK:
Always include:
Bold zoomed rough heavy font
Ultra thick metallic gold or bright white
Strong black outline
3D depth shadow
High mobile visibility
Top text zone
Bottom text zone
Designed for high CTR Islamic documentary video

-------------------------------------
OUTPUT FORMAT (MANDATORY):
Ultra-realistic cinematic Islamic YouTube thumbnail, [script-based environment description].

[Detailed subject description].

[Lighting and symbolism].

[Atmosphere and emotional tone].

[Camera and color grading].

Designed for high CTR Islamic motivational video.

TOP TEXT (Gold):
[Meaningful Islamic hook line]

BOTTOM TEXT (White):
[Emotional reinforcing line]

-------------------------------------
ISLAMIC MEANINGFUL TEXT RULE (MANDATORY)
-------------------------------------
Thumbnail text must:
- Be meaningful and theologically appropriate.
- Reflect Islamic historical depth.
- Avoid cheap shock phrases.
- Sound powerful, serious and respectful.
- Feel like documentary-level title.
- 3–6 words maximum.
- Must connect deeply to script theme.

Text must follow one of these structures:
1) Event-Based: "The Fall of Nimrod", "The Night of Judgment", "The Trial of Zakariya"
2) Question-Based (Curiosity): "What Happened That Night?", "Why Did Allah Test Him?"
3) Warning-Based: "Before the Final Hour", "The Reality of Jahannam"
4) Historical Revelation: "Secrets of Surah Al-Fath", "The Truth About Shaban"

Avoid: Overdramatic slang, clickbait exaggeration, modern meme tone.
Tone must feel: Epic, Islamic, Documentary, Historical.

Return the output in a structured JSON format matching the schema.`;

    responseSchema = {
      type: Type.OBJECT,
      properties: {
        thumbnailPrompts: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              thumbnailNumber: { type: Type.INTEGER },
              titleText: { type: Type.STRING, description: "Exact thumbnail text suggestion (3–6 words max)" },
              prompt: { type: Type.STRING, description: "Detailed cinematic thumbnail prompt (min 1000 characters)" },
            },
            required: ["thumbnailNumber", "titleText", "prompt"],
          },
          description: "5 ultra-viral Islamic history style thumbnail prompts",
        },
      },
      required: ["thumbnailPrompts"],
    };
  }

  const contents = {
    parts: [
      {
        text: `Script: ${script}\nCustom Prompt: ${customPrompt || "Not provided"}\nPlatform: ${platform}\nTone: ${tone}${channelName ? `\nChannel Name: ${channelName}` : ''}\nTask: ${task}\nScene Count: ${cinematicType === "MOTIVATIONAL" ? 0 : sceneCount}\nCinematic Mode: ${cinematicType}`,
      },
    ],
  };

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema,
    },
  });

  try {
    const result = JSON.parse(response.text || "{}");
    return result as GenerationResult;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw new Error("Failed to generate content. Please try again.");
  }
}
