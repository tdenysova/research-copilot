import { conceptDefinitions } from "./research-engine.mjs";

const openAiUrl = "https://api.openai.com/v1/responses";
const defaultModel = "gpt-5.5";

const conceptSchema = {
  type: "object",
  additionalProperties: false,
  required: ["population", "intervention", "comparison", "outcome", "context", "studyType"],
  properties: {
    population: termArray("People, patients, populations, or participant groups."),
    intervention: termArray("Treatments, exposures, programs, phenomena, or core concepts."),
    comparison: termArray("Comparators, controls, alternatives, or usual care terms."),
    outcome: termArray("Outcomes, effects, conditions, endpoints, or dependent variables."),
    context: termArray("Settings, care contexts, disciplines, locations, or other useful limits."),
    studyType: termArray("Review or study design terms when useful."),
  },
};

export async function extractConceptsWithOpenAI({ topic, database, reviewType }) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not set.");
  }

  const model = process.env.OPENAI_MODEL || defaultModel;
  const response = await fetch(openAiUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      input: [
        {
          role: "system",
          content:
            "You are a research librarian helping build reproducible scientific database searches. Extract concise search concepts and synonyms only. Do not invent study facts not implied by the topic.",
        },
        {
          role: "user",
          content: [
            `Research topic: ${topic}`,
            `Target database: ${database}`,
            `Review type: ${reviewType}`,
            "Return useful terms for Boolean search strategy construction.",
            "For each present concept, include 3 to 8 high-value search terms where possible: acronyms, spelling variants, broader terms, and common scientific phrases.",
            "Do not include Boolean operators, field tags, parentheses, database syntax, or complete search lines.",
            "Include empty arrays when a concept is not present.",
          ].join("\n"),
        },
      ],
      text: {
        format: {
          type: "json_schema",
          name: "research_concepts",
          strict: true,
          schema: conceptSchema,
        },
      },
    }),
  });

  const payload = await response.json();

  if (!response.ok) {
    const error = new Error(payload.error?.message || "OpenAI concept extraction failed.");
    error.status = response.status;
    error.code = payload.error?.code || "OPENAI_REQUEST_FAILED";
    throw error;
  }

  return {
    concepts: normalizeConcepts(JSON.parse(extractOutputText(payload))),
    model,
  };
}

function normalizeConcepts(rawConcepts) {
  return conceptDefinitions.map((definition) => ({
    ...definition,
    terms: normalizeTerms(rawConcepts[definition.key]),
  }));
}

function normalizeTerms(terms) {
  if (!Array.isArray(terms)) {
    return [];
  }

  return [...new Set(terms.map((term) => String(term).trim()).filter(Boolean))].slice(0, 8);
}

function extractOutputText(payload) {
  if (typeof payload.output_text === "string") {
    return payload.output_text;
  }

  const text = payload.output
    ?.flatMap((item) => item.content || [])
    .find((content) => content.type === "output_text")?.text;

  if (!text) {
    throw new Error("OpenAI response did not include output text.");
  }

  return text;
}

function termArray(description) {
  return {
    type: "array",
    description,
    items: {
      type: "string",
    },
  };
}
