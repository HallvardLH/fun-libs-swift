// Function: generate-lib
// Writes a new Fun Libs story from a short idea with OpenAI. Used by the app and the website.
// POST { idea: string, kidFriendly?: boolean } with the user's access token.
// Returns { title, text, left } where `text` uses the editor's "(Adjective)" blank syntax.
// Needs the OPENAI_API_KEY secret: `npx supabase secrets set OPENAI_API_KEY=...`

import OpenAI from "npm:openai@7.24.0";
import { createClient } from "npm:@supabase/supabase-js@2.117.2";

const MODEL = "gpt-5.5";
const MAX_IDEA_LENGTH = 300;

// Keep in sync with src/game/quality.ts, so generated stories are never hidden as low quality.
const MIN_LETTERS = 40;
const MIN_LETTERS_PER_BLANK = 4;
const MIN_BLANKS = 4;
const MAX_BLANKS = 30;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SYSTEM_PROMPT = `You write stories for Fun Libs, a fill-in-the-blank word game like Mad Libs. Players are asked for words (an adjective, a name, a food…) without seeing the story, then read the finished story out loud and laugh at how their random words fit.

The user gives you an idea for a story: a theme, an occasion, people involved or inside jokes. Write one story based on it.

How blanks work:
- A blank is a word type in round brackets, like (Adjective). Players fill it in without context, so the type must make sense on its own.
- Use these word types, as written: (Adjective), (Noun), (Plural noun), (Verb), (Verb -ing), (Verb -ed), (Adverb), (Name), (Place), (Animal), (Food), (Beverage), (Emotion), (Occupation), (Sound), (Article of clothing), (Weather), (Number), (Superhero), (Historical figure), (Instrument), (Material).
- To reuse one answer several times, number the blank and repeat it exactly, like (Name 1) … (Name 1). Use this for a character who appears more than once.
- Never use round brackets for anything other than blanks. The title has no blanks.

What makes a good story:
- 90 to 180 words, with 8 to 15 blanks spread evenly through it.
- The story's own words carry the plot; blanks are the punchlines. Put blanks where any word makes the sentence funnier, not where the story needs a specific word to make sense.
- Real names and details from the idea go straight into the text, not into blanks.
- Warm, silly humour that's fun to read aloud at a party. No mean jokes about real people.
- A short, catchy title.

If the idea asks for sexual, hateful, violent or otherwise inappropriate content, or targets a real person cruelly, do not write it: set "declined" to true and explain briefly in "message". For anything that can be told in a friendly way, write a friendly version instead of declining.`;

const KID_FRIENDLY_NOTE =
  "\n\nThis story is for kids. Keep everything suitable for young children: no romance, alcohol, scary or gross-out content beyond mild silliness.";

const OUTPUT_SCHEMA = {
  type: "object",
  properties: {
    declined: { type: "boolean" },
    message: { type: "string", description: "Only when declined: a short, friendly reason shown to the user." },
    title: { type: "string" },
    story: { type: "string", description: "The story text with blanks in round brackets." },
  },
  required: ["declined", "message", "title", "story"],
  additionalProperties: false,
};

interface StoryOutput {
  declined: boolean;
  message: string;
  title: string;
  story: string;
}

class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}

/** The same checks the editor and the low-quality rule apply, so a generated story is publishable as is. */
function checkStory(story: string): string | null {
  const blanks = story.match(/\(([^)]+)\)/g) ?? [];
  // Numbered blanks like (Name 1) are filled once, however often they appear.
  const answered = new Set(blanks.map((b, i) => (/\d\)$/.test(b) ? b : `${b}#${i}`))).size;
  if (answered < MIN_BLANKS || answered > MAX_BLANKS) return `has ${answered} blanks`;
  const letters = story.replace(/\(([^)]+)\)/g, "").replace(/[^\p{L}]/gu, "").length;
  if (letters < Math.max(MIN_LETTERS, MIN_LETTERS_PER_BLANK * answered)) return "is mostly blanks";
  return null;
}

async function writeStory(client: OpenAI, idea: string, kidFriendly: boolean): Promise<StoryOutput> {
  let response;
  try {
    response = await client.responses.create({
      model: MODEL,
      reasoning: { effort: "medium" },
      instructions: SYSTEM_PROMPT + (kidFriendly ? KID_FRIENDLY_NOTE : ""),
      input: `Story idea: ${idea}`,
      text: { format: { type: "json_schema", name: "story", schema: OUTPUT_SCHEMA, strict: true } },
    });
  } catch (e) {
    if (e instanceof OpenAI.RateLimitError) {
      // OpenAI also uses 429 for an account without credits (code "insufficient_quota").
      console.error("OpenAI rate limit", e.code, e.message);
      throw new HttpError(503, "Lots of people are writing stories right now. Try again in a minute.");
    }
    if (e instanceof OpenAI.APIError) {
      console.error("OpenAI API error", e.status, e.message);
      throw new HttpError(502, "Couldn't write a story right now. Try again in a moment.");
    }
    throw e;
  }

  const content = response.output.flatMap((item) => (item.type === "message" ? item.content : []));
  if (content.some((c) => c.type === "refusal")) {
    return { declined: true, message: "That idea can't be turned into a Fun Libs story. Try a different one.", title: "", story: "" };
  }
  if (response.status !== "completed" || !response.output_text) {
    console.error("Unexpected response status", response.status, response.incomplete_details);
    throw new HttpError(502, "The story came out wrong. Try again.");
  }
  return JSON.parse(response.output_text) as StoryOutput;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders, status: 204 });
  if (req.method !== "POST") return json({ error: "Use POST." }, 405);

  const admin = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  let claimId: number | null = null;

  try {
    const token = req.headers.get("Authorization")?.replace(/^Bearer /, "");
    if (!token) throw new HttpError(401, "Sign in to write stories with AI.");
    const { data: { user } } = await admin.auth.getUser(token);
    if (!user || user.is_anonymous) throw new HttpError(401, "Sign in to write stories with AI.");

    const body = await req.json().catch(() => ({}));
    const idea = typeof body.idea === "string" ? body.idea.trim() : "";
    const kidFriendly = body.kidFriendly === true;
    if (idea.length < 3) throw new HttpError(400, "Describe what the story should be about.");
    if (idea.length > MAX_IDEA_LENGTH) throw new HttpError(400, `Keep the idea under ${MAX_IDEA_LENGTH} characters.`);

    const { data: claimed, error: claimError } = await admin.rpc("claim_ai_generation", { p_user: user.id, p_prompt: idea });
    if (claimError) throw claimError;
    if (claimed == null) return json({ error: "You've used this month's AI stories. More next month!", left: 0 }, 429);
    claimId = claimed as number;

    const openai = new OpenAI({ apiKey: Deno.env.get("OPENAI_API_KEY") });
    let output = await writeStory(openai, idea, kidFriendly);
    // One retry if the story doesn't meet the game's rules; the claim covers both attempts.
    if (!output.declined && checkStory(output.story)) output = await writeStory(openai, idea, kidFriendly);

    const left = await admin.rpc("ai_generations_left_for", { p_user: user.id }).then((r) => (r.data as number | null) ?? 0);
    if (output.declined) {
      // A declined idea still counts, so it can't be retried for free.
      claimId = null;
      return json({ error: output.message || "That idea can't be turned into a Fun Libs story. Try a different one.", left }, 422);
    }
    const problem = checkStory(output.story);
    if (problem) {
      console.error("Generated story rejected:", problem);
      throw new HttpError(502, "The story came out wrong. Try again.");
    }

    claimId = null;
    return json({ title: output.title.replace(/[()]/g, "").trim().slice(0, 80), text: output.story.trim(), left });
  } catch (e) {
    if (!(e instanceof HttpError)) console.error("generate-lib failed", e);
    return json({ error: e instanceof HttpError ? e.message : "Something went wrong. Try again." }, e instanceof HttpError ? e.status : 500);
  } finally {
    // Failed generations don't count against the user.
    if (claimId != null) await admin.from("ai_generations").delete().eq("id", claimId);
  }
});
