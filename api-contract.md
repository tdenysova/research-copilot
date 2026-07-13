# Research Copilot API Contract

This is the project contract implemented through the Week 3 quality-assessment workflow.

## Create Project

```http
POST /projects
```

### Request

```json
{
  "topic": "Effect of cognitive behavioral therapy on anxiety in adolescents",
  "database": "PubMed",
  "reviewType": "Systematic review"
}
```

### Response

```json
{
  "id": "project-123",
  "topic": "Effect of cognitive behavioral therapy on anxiety in adolescents",
  "database": "PubMed",
  "reviewType": "Systematic review",
  "createdAt": "2026-07-07T10:30:00.000Z",
  "extraction": {
    "source": "openai",
    "model": "gpt-5.5"
  },
  "concepts": [
    {
      "key": "population",
      "title": "Population",
      "description": "The people, patients, or setting the research question focuses on.",
      "isFallback": false,
      "terms": ["adolescents", "teenagers", "youth"]
    }
  ],
  "strategy": {
    "version": "Draft 1",
    "database": "PubMed",
    "includedConcepts": ["Population", "Intervention", "Outcome"],
    "metrics": {
      "groupCount": 3,
      "termCount": 7,
      "hasControlledVocabulary": true,
      "hasFieldTags": true,
      "controlledVocabularyCoverage": {
        "applicable": true,
        "mappedCount": 3,
        "conceptCount": 3,
        "missingConcepts": []
      },
      "booleanAnalysis": {
        "passedCount": 4,
        "checkCount": 4
      }
    },
    "quality": {
      "score": 100,
      "rating": "Strong start",
      "passedChecks": 5,
      "applicableChecks": 5,
      "checks": [
        {
          "key": "conceptCoverage",
          "label": "Core concept coverage",
          "earned": 35,
          "possible": 35,
          "status": "pass"
        }
      ]
    },
    "recommendations": [
      {
        "key": "expert-review",
        "priority": "Final check",
        "title": "Test the strategy in the selected database",
        "action": "Review query",
        "rank": 1,
        "scoreAtGeneration": 100
      }
    ],
    "warnings": [],
    "query": "(\"Adolescent\"[Mesh] OR adolescents[tiab] OR teenagers[tiab] OR youth[tiab])\nAND\n(\"Cognitive Behavioral Therapy\"[Mesh] OR \"cognitive behavioral therapy\"[tiab] OR CBT[tiab])\nAND\n(\"Anxiety Disorders\"[Mesh] OR anxiety[tiab] OR \"anxiety disorders\"[tiab])"
  },
  "history": [
    {
      "id": "project-123-history-initial",
      "type": "Initial draft",
      "label": "Generated first strategy",
      "createdAt": "2026-07-07T10:30:00.000Z",
      "strategyVersion": "Draft 1",
      "query": "(\"Adolescent\"[Mesh] OR adolescents[tiab])"
    }
  ]
}
```

## Get Project

```http
GET /projects/:id
```

Returns the same project shape as `POST /projects`.

## Submit User Testing Feedback

```http
POST /feedback
Content-Type: application/json
```

```json
{
  "role": "Researcher",
  "database": "PubMed",
  "completionTime": "Under 5 minutes",
  "workflowClarity": "5 - Very clear",
  "strategyConfidence": "4 - Confident",
  "qualityUsefulness": "4 - Useful",
  "topic": "Mindfulness programs for burnout among nurses",
  "observations": "The concept editing was clear.",
  "missing": "Would like CINAHL export.",
  "verdict": "Would use it for first-pass strategy drafting."
}
```

Returns the saved feedback response with server-generated `id` and `createdAt`.

## Get User Testing Feedback

```http
GET /feedback
```

Returns all feedback responses currently stored in server memory:

```json
{
  "count": 1,
  "feedback": []
}
```

## Implementation Notes

- The backend currently uses in-memory storage.
- The frontend stores the current project in `localStorage` for refresh persistence.
- User testing feedback is stored in server memory and mirrored to local JSON storage for MVP testing.
- Feedback can be downloaded from the hidden `#/feedback-review` page; use a real database before relying on it for long-term storage.
- OpenAI concept extraction now runs when `OPENAI_API_KEY` is set.
- The keyword extractor remains the fallback for local development and failed model calls.
- Strategy generation is database-aware for PubMed, Scopus, PsycINFO, and generic databases.
- PubMed strategy generation adds first-pass MeSH scaffolding for known mapped terms.
- Fallback concept groups include `isFallback: true` so warnings can flag weak inferred terms.
- Strategy metrics summarize searchable concept count, term count, field tags, and controlled-vocabulary use.
- Malformed JSON requests return `400` with `Request body must be valid JSON.`
- Week 2 concept edits are currently saved in browser storage.
- Edited concepts set `needsRegeneration: true` until the user regenerates the strategy.
- Regenerated strategies use `version: "Regenerated Draft"`.
- Project `history` stores initial drafts, concept edits, and regenerated strategy snapshots.
- PubMed export can be generated from the current concept list using PubMed syntax regardless of the project database.
- Scopus export can be generated from the current concept list using `TITLE-ABS-KEY(...)` syntax regardless of the project database.
- PsycINFO export can be generated from the current concept list using `TI(...)` and `AB(...)` field syntax.
- Strategy metrics include `emptyRequiredConcepts` and `fallbackConcepts` for export validation.
- Week 3 strategies include a quality score, five validation categories, MeSH coverage, and four Boolean checks.
- Recommendations are derived from current validation evidence and are available without an OpenAI API key.
- Quality and recommendations are recalculated locally after concept edits and when the strategy is regenerated.
