import test from "node:test";
import assert from "node:assert/strict";
import {
  buildBooleanStrategy,
  buildPsycINFOExport,
  buildProjectReport,
  buildPubMedExport,
  buildScopusExport,
  conceptDefinitions,
  createProject,
} from "../research-engine.mjs";

const fixtures = [
  {
    name: "PubMed CBT anxiety adolescent query",
    input: {
      topic: "Effect of cognitive behavioral therapy on anxiety in adolescents",
      database: "PubMed",
      reviewType: "Systematic review",
    },
    expected: {
      includes: ['"Adolescent"[Mesh]', '"Cognitive Behavioral Therapy"[Mesh]', '"Anxiety Disorders"[Mesh]', "CBT[tiab]"],
      databaseSyntax: "[tiab]",
      groupCount: 3,
      hasControlledVocabulary: true,
    },
  },
  {
    name: "Scopus telehealth adherence diabetes query",
    input: {
      topic: "Telehealth interventions for medication adherence in adults with diabetes",
      database: "Scopus",
      reviewType: "Scoping review",
    },
    expected: {
      includes: [
        "TITLE-ABS-KEY(telehealth)",
        'TITLE-ABS-KEY("medication adherence")',
        'TITLE-ABS-KEY("adults with diabetes")',
      ],
      databaseSyntax: "TITLE-ABS-KEY",
      groupCount: 3,
      hasControlledVocabulary: false,
    },
  },
  {
    name: "PsycINFO mindfulness burnout nurses query",
    input: {
      topic: "Mindfulness programs for burnout among nurses",
      database: "PsycINFO",
      reviewType: "Evidence scan",
    },
    expected: {
      includes: ["TI(mindfulness)", "AB(mindfulness)", "TI(burnout)", "AB(burnout)", "TI(nurses)", "AB(nurses)"],
      databaseSyntax: "TI(",
      groupCount: 3,
      hasControlledVocabulary: false,
    },
  },
  {
    name: "PubMed mobile health hypertension older adults query",
    input: {
      topic: "Mobile health reminders for blood pressure control in older adults with hypertension",
      database: "PubMed",
      reviewType: "Rapid review",
    },
    expected: {
      includes: ['"Aged"[Mesh]', '"Mobile Applications"[Mesh]', '"Blood Pressure"[Mesh]', '"Hypertension"[Mesh]'],
      databaseSyntax: "[tiab]",
      groupCount: 3,
      hasControlledVocabulary: true,
    },
  },
];

for (const fixture of fixtures) {
  test(fixture.name, () => {
    const project = createProject(fixture.input);

    assert.equal(project.strategy.database, fixture.input.database);
    assert.equal(project.history.length, 1);
    assert.equal(project.history[0].type, "Initial draft");
    assert.equal(project.strategy.metrics.groupCount, fixture.expected.groupCount);
    assert.equal(project.strategy.metrics.hasControlledVocabulary, fixture.expected.hasControlledVocabulary);
    assert.equal(project.strategy.metrics.hasFieldTags, true);
    assert.match(project.strategy.query, /\nAND\n/);
    assert.ok(project.strategy.query.includes(fixture.expected.databaseSyntax));

    for (const expectedText of fixture.expected.includes) {
      assert.ok(
        project.strategy.query.includes(expectedText),
        `Expected query to include ${expectedText}\n\n${project.strategy.query}`,
      );
    }
  });
}

test("flags weak topics with review warnings", () => {
  const project = createProject({
    topic: "Digital tools in healthcare",
    database: "PubMed",
    reviewType: "Scoping review",
  });

  assert.ok(project.strategy.warnings.includes("Population terms are weak or missing."));
  assert.ok(project.strategy.warnings.includes("Outcome terms are weak or missing."));
  assert.ok(project.strategy.metrics.hasFieldTags);
});

test("builds PubMed export from non-PubMed projects", () => {
  const project = createProject({
    topic: "Telehealth interventions for medication adherence in adults with diabetes",
    database: "Scopus",
    reviewType: "Scoping review",
  });
  const pubMedExport = buildPubMedExport(project.concepts);

  assert.equal(pubMedExport.database, "PubMed");
  assert.ok(pubMedExport.query.includes("[tiab]"));
  assert.ok(pubMedExport.query.includes('"Telemedicine"[Mesh]'));
  assert.ok(!pubMedExport.query.includes("TITLE-ABS-KEY"));
  assert.equal(pubMedExport.metrics.hasControlledVocabulary, true);
});

test("builds Scopus export from non-Scopus projects", () => {
  const project = createProject({
    topic: "Effect of cognitive behavioral therapy on anxiety in adolescents",
    database: "PubMed",
    reviewType: "Systematic review",
  });
  const scopusExport = buildScopusExport(project.concepts);

  assert.equal(scopusExport.database, "Scopus");
  assert.ok(scopusExport.query.includes("TITLE-ABS-KEY"));
  assert.ok(scopusExport.query.includes('TITLE-ABS-KEY("cognitive behavioral therapy")'));
  assert.ok(!scopusExport.query.includes("[Mesh]"));
  assert.ok(!scopusExport.query.includes("[tiab]"));
  assert.equal(scopusExport.metrics.hasControlledVocabulary, false);
});

test("builds PsycINFO export from non-PsycINFO projects", () => {
  const project = createProject({
    topic: "Effect of cognitive behavioral therapy on anxiety in adolescents",
    database: "PubMed",
    reviewType: "Systematic review",
  });
  const psycINFOExport = buildPsycINFOExport(project.concepts);

  assert.equal(psycINFOExport.database, "PsycINFO");
  assert.ok(psycINFOExport.query.includes("TI("));
  assert.ok(psycINFOExport.query.includes("AB("));
  assert.ok(psycINFOExport.query.includes(" OR "));
  assert.ok(!psycINFOExport.query.includes("[Mesh]"));
  assert.ok(!psycINFOExport.query.includes("TITLE-ABS-KEY"));
  assert.equal(psycINFOExport.metrics.hasFieldTags, true);
});

test("week 4 exports all database formats from one concept set", () => {
  const project = createProject({
    topic: "Mobile health reminders for blood pressure control in older adults with hypertension",
    database: "PubMed",
    reviewType: "Rapid review",
  });
  const pubMedExport = buildPubMedExport(project.concepts);
  const scopusExport = buildScopusExport(project.concepts);
  const psycINFOExport = buildPsycINFOExport(project.concepts);

  assert.equal(pubMedExport.metrics.groupCount, scopusExport.metrics.groupCount);
  assert.equal(pubMedExport.metrics.groupCount, psycINFOExport.metrics.groupCount);
  assert.equal(pubMedExport.metrics.termCount, scopusExport.metrics.termCount);
  assert.equal(pubMedExport.metrics.termCount, psycINFOExport.metrics.termCount);
  assert.ok(pubMedExport.query.includes('"Mobile Applications"[Mesh]'));
  assert.ok(scopusExport.query.includes("TITLE-ABS-KEY"));
  assert.ok(psycINFOExport.query.includes("TI("));
  assert.ok(psycINFOExport.query.includes("AB("));
  assert.ok(!scopusExport.query.includes("[Mesh]"));
  assert.ok(!psycINFOExport.query.includes("[Mesh]"));
});

test("reports empty required concept groups in metrics", () => {
  const concepts = conceptDefinitions.map((concept) => ({
    ...concept,
    isFallback: false,
    terms: concept.key === "intervention" ? ["telehealth"] : [],
  }));
  const strategy = buildBooleanStrategy(concepts, "PubMed");

  assert.deepEqual(strategy.metrics.emptyRequiredConcepts, ["Population", "Outcome"]);
  assert.equal(strategy.metrics.groupCount, 1);
  assert.ok(strategy.warnings.includes("Population terms are weak or missing."));
  assert.ok(strategy.warnings.includes("Outcome terms are weak or missing."));
});

test("scores a well-formed PubMed strategy out of 100", () => {
  const project = createProject({
    topic: "Effect of cognitive behavioral therapy on anxiety in adolescents",
    database: "PubMed",
    reviewType: "Systematic review",
  });

  assert.ok(project.strategy.quality.score >= 80);
  assert.equal(project.strategy.quality.rating, "Strong start");
  assert.equal(project.strategy.quality.checks.length, 5);
});

test("gives an incomplete strategy a lower quality score", () => {
  const concepts = conceptDefinitions.map((concept) => ({
    ...concept,
    isFallback: false,
    terms: concept.key === "intervention" ? ["novel therapy"] : [],
  }));
  const strategy = buildBooleanStrategy(concepts, "PubMed");

  assert.ok(strategy.quality.score < 50);
  assert.equal(strategy.quality.rating, "Needs attention");
  assert.ok(strategy.quality.score >= 0 && strategy.quality.score <= 100);
});

test("marks controlled vocabulary as not applicable outside PubMed", () => {
  const project = createProject({
    topic: "Telehealth interventions for medication adherence in adults with diabetes",
    database: "Scopus",
    reviewType: "Scoping review",
  });
  const controlledVocabulary = project.strategy.quality.checks.find(
    (check) => check.key === "controlledVocabulary",
  );

  assert.equal(controlledVocabulary.applicable, false);
  assert.equal(controlledVocabulary.status, "notApplicable");
  assert.ok(project.strategy.quality.score >= 0 && project.strategy.quality.score <= 100);
});

test("returns checklist statuses and explanations for every quality rule", () => {
  const project = createProject({
    topic: "Effect of cognitive behavioral therapy on anxiety in adolescents",
    database: "PubMed",
    reviewType: "Systematic review",
  });
  const quality = project.strategy.quality;

  assert.equal(quality.applicableChecks, 5);
  assert.equal(quality.passedChecks, 5);
  assert.ok(quality.checks.every((check) => ["pass", "review", "notApplicable"].includes(check.status)));
  assert.ok(quality.checks.every((check) => check.detail.length > 10));
});

test("checklist identifies the rules that need review", () => {
  const concepts = conceptDefinitions.map((concept) => ({
    ...concept,
    isFallback: false,
    terms: concept.key === "intervention" ? ["novel therapy"] : [],
  }));
  const quality = buildBooleanStrategy(concepts, "PubMed").quality;
  const reviewKeys = quality.checks.filter((check) => check.status === "review").map((check) => check.key);

  assert.ok(reviewKeys.includes("conceptCoverage"));
  assert.ok(reviewKeys.includes("synonymDepth"));
  assert.ok(reviewKeys.includes("booleanStructure"));
  assert.ok(reviewKeys.includes("controlledVocabulary"));
  assert.equal(quality.passedChecks, 1);
});

test("reports MeSH coverage for each populated core concept", () => {
  const project = createProject({
    topic: "Effect of cognitive behavioral therapy on anxiety in adolescents",
    database: "PubMed",
    reviewType: "Systematic review",
  });
  const coverage = project.strategy.metrics.controlledVocabularyCoverage;

  assert.equal(coverage.applicable, true);
  assert.equal(coverage.conceptCount, 3);
  assert.equal(coverage.mappedCount, 3);
  assert.deepEqual(coverage.missingConcepts, []);
  assert.ok(coverage.items.every((item) => item.mappedTerms.length > 0));
});

test("names core concepts that are missing mapped MeSH terms", () => {
  const concepts = conceptDefinitions.map((concept) => ({
    ...concept,
    isFallback: false,
    terms:
      concept.key === "population"
        ? ["adolescents"]
        : concept.key === "intervention"
          ? ["novel therapy"]
          : concept.key === "outcome"
            ? ["anxiety"]
            : [],
  }));
  const strategy = buildBooleanStrategy(concepts, "PubMed");
  const coverage = strategy.metrics.controlledVocabularyCoverage;
  const vocabularyCheck = strategy.quality.checks.find((check) => check.key === "controlledVocabulary");

  assert.equal(coverage.mappedCount, 2);
  assert.deepEqual(coverage.missingConcepts, ["Intervention"]);
  assert.equal(vocabularyCheck.earned, 10);
  assert.equal(vocabularyCheck.status, "review");
});

test("validates Boolean connections, OR operators, parentheses, and complexity", () => {
  const project = createProject({
    topic: "Effect of cognitive behavioral therapy on anxiety in adolescents",
    database: "PubMed",
    reviewType: "Systematic review",
  });
  const analysis = project.strategy.metrics.booleanAnalysis;
  const booleanCheck = project.strategy.quality.checks.find((check) => check.key === "booleanStructure");

  assert.equal(analysis.checkCount, 4);
  assert.equal(analysis.passedCount, 4);
  assert.ok(analysis.items.every((item) => item.status === "pass"));
  assert.equal(booleanCheck.earned, 10);
  assert.equal(booleanCheck.status, "pass");
});

test("flags a one-group query and an overly complex query", () => {
  const oneGroupConcepts = conceptDefinitions.map((concept) => ({
    ...concept,
    isFallback: false,
    terms: concept.key === "intervention" ? ["therapy"] : [],
  }));
  const oneGroupAnalysis = buildBooleanStrategy(oneGroupConcepts, "Scopus").metrics.booleanAnalysis;
  const complexConcepts = conceptDefinitions.map((concept) => ({
    ...concept,
    isFallback: false,
    terms: ["population", "intervention", "outcome", "context"].includes(concept.key)
      ? Array.from({ length: 11 }, (_, index) => `${concept.key} term ${index + 1}`)
      : [],
  }));
  const complexAnalysis = buildBooleanStrategy(complexConcepts, "Scopus").metrics.booleanAnalysis;

  assert.equal(oneGroupAnalysis.items.find((item) => item.label === "Concept connections").status, "review");
  assert.equal(complexAnalysis.items.find((item) => item.label === "Query complexity").status, "review");
});

test("creates prioritized recommendations from validation findings", () => {
  const concepts = conceptDefinitions.map((concept) => ({
    ...concept,
    isFallback: concept.key === "population",
    terms:
      concept.key === "population"
        ? ["people"]
        : concept.key === "intervention"
          ? ["novel therapy"]
          : concept.key === "outcome"
            ? ["anxiety"]
            : [],
  }));
  const strategy = buildBooleanStrategy(concepts, "PubMed");
  const keys = strategy.recommendations.map((recommendation) => recommendation.key);

  assert.ok(keys.includes("strengthen-concepts"));
  assert.ok(keys.includes("expand-synonyms"));
  assert.ok(keys.includes("add-mesh"));
  assert.ok(strategy.recommendations.every((recommendation, index) => recommendation.rank === index + 1));
  assert.ok(strategy.recommendations.every((recommendation) => recommendation.scoreAtGeneration === strategy.quality.score));
});

test("recommends database testing when automated checks pass", () => {
  const project = createProject({
    topic: "Effect of cognitive behavioral therapy on anxiety in adolescents",
    database: "PubMed",
    reviewType: "Systematic review",
  });

  assert.equal(project.strategy.recommendations.length, 1);
  assert.equal(project.strategy.recommendations[0].key, "expert-review");
  assert.match(project.strategy.recommendations[0].detail, /PubMed/);
});

test("week 3 handoff assesses every supported database workflow", () => {
  const cases = [
    {
      topic: "Effect of cognitive behavioral therapy on anxiety in adolescents",
      database: "PubMed",
      reviewType: "Systematic review",
    },
    {
      topic: "Telehealth interventions for medication adherence in adults with diabetes",
      database: "Scopus",
      reviewType: "Scoping review",
    },
    {
      topic: "Mindfulness programs for burnout among nurses",
      database: "PsycINFO",
      reviewType: "Evidence scan",
    },
  ];

  for (const input of cases) {
    const strategy = createProject(input).strategy;
    const controlledVocabulary = strategy.quality.checks.find(
      (check) => check.key === "controlledVocabulary",
    );

    assert.ok(strategy.quality.score >= 0 && strategy.quality.score <= 100);
    assert.equal(strategy.quality.checks.length, 5);
    assert.equal(strategy.metrics.booleanAnalysis.checkCount, 4);
    assert.ok(strategy.recommendations.length >= 1);
    assert.ok(strategy.recommendations.every((recommendation) => recommendation.detail.length > 20));
    assert.equal(controlledVocabulary.applicable, input.database === "PubMed");
  }
});

test("builds a reproducible full project report", () => {
  const project = createProject({
    topic: "Effect of cognitive behavioral therapy on anxiety in adolescents",
    database: "PubMed",
    reviewType: "Systematic review",
  });
  const report = buildProjectReport(project);

  assert.match(report, /Search Quality Score: \d+\/100/);
  assert.match(report, /Concepts and terms:/);
  assert.match(report, /Population: adolescents, teenagers, youth/);
  assert.match(report, /Validation checklist:/);
  assert.match(report, /Improvement recommendations:/);
  assert.match(report, /PubMed query:/);
  assert.match(report, /"Adolescent"\[Mesh\]/);
});
