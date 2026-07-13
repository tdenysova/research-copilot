export const conceptDefinitions = [
  {
    key: "population",
    title: "Population",
    description: "The people, patients, or setting the research question focuses on.",
  },
  {
    key: "intervention",
    title: "Intervention",
    description: "The treatment, exposure, program, or phenomenon being studied.",
  },
  {
    key: "comparison",
    title: "Comparison",
    description: "The alternative intervention or control condition when one is present.",
  },
  {
    key: "outcome",
    title: "Outcome",
    description: "The main effect, condition, or result the researcher wants to find.",
  },
  {
    key: "context",
    title: "Context",
    description: "Useful limits such as setting, discipline, geography, or care model.",
  },
  {
    key: "studyType",
    title: "Study Type",
    description: "Optional methods terms that may help shape the first search.",
  },
];

const keywordSets = {
  population: [
    ["adolescent", ["adolescents", "teenagers", "youth"]],
    ["older adult", ["older adults", "elderly", "aged"]],
    ["elderly", ["older adults", "elderly", "aged"]],
    ["adult", ["adults", "adult patients"]],
    ["diabetes", ["adults with diabetes", "diabetic patients"]],
    ["hypertension", ["adults with hypertension", "hypertensive patients"]],
    ["nurse", ["nurses", "nursing staff"]],
    ["patient", ["patients", "service users"]],
    ["pregnan", ["pregnant people", "pregnant women"]],
    ["student", ["students", "learners"]],
    ["child", ["children", "pediatric patients"]],
  ],
  intervention: [
    ["cognitive behavioral therapy", ["cognitive behavioral therapy", "CBT"]],
    ["telehealth", ["telehealth", "telemedicine", "remote consultation"]],
    ["mobile health", ["mobile health", "mHealth", "mobile application"]],
    ["mhealth", ["mobile health", "mHealth", "mobile application"]],
    ["mindfulness", ["mindfulness", "mindfulness-based intervention"]],
    ["exercise", ["exercise", "physical activity"]],
    ["screening", ["screening", "early detection"]],
    ["intervention", ["intervention", "program"]],
  ],
  comparison: [
    ["usual care", ["usual care", "standard care"]],
    ["placebo", ["placebo", "control group"]],
    ["waitlist", ["waitlist control", "delayed treatment"]],
  ],
  outcome: [
    ["anxiety", ["anxiety", "anxiety disorders"]],
    ["adherence", ["medication adherence", "treatment adherence"]],
    ["burnout", ["burnout", "occupational stress"]],
    ["blood pressure", ["blood pressure", "hypertension control"]],
    ["hypertension", ["blood pressure", "hypertension control"]],
    ["depression", ["depression", "depressive symptoms"]],
    ["quality of life", ["quality of life", "health-related quality of life"]],
    ["pain", ["pain", "pain management"]],
  ],
  context: [
    ["school", ["school-based care", "education setting"]],
    ["community", ["community setting", "community health"]],
    ["primary care", ["primary care", "general practice"]],
    ["hospital", ["hospital", "inpatient care"]],
    ["mental health", ["mental health", "behavioral health"]],
  ],
  studyType: [
    ["systematic review", ["systematic review", "meta-analysis"]],
    ["randomized", ["randomized controlled trial", "clinical trial"]],
    ["qualitative", ["qualitative study", "interviews"]],
    ["cohort", ["cohort study", "longitudinal study"]],
  ],
};

const fallbackTerms = {
  population: ["patients", "participants"],
  intervention: ["intervention", "program"],
  comparison: [],
  outcome: ["outcomes", "effectiveness"],
  context: [],
  studyType: [],
};

const meshTerms = new Map([
  ["adolescents", "Adolescent"],
  ["teenagers", "Adolescent"],
  ["youth", "Adolescent"],
  ["children", "Child"],
  ["older adults", "Aged"],
  ["elderly", "Aged"],
  ["aged", "Aged"],
  ["cognitive behavioral therapy", "Cognitive Behavioral Therapy"],
  ["cbt", "Cognitive Behavioral Therapy"],
  ["telehealth", "Telemedicine"],
  ["telemedicine", "Telemedicine"],
  ["anxiety", "Anxiety Disorders"],
  ["anxiety disorders", "Anxiety Disorders"],
  ["depression", "Depression"],
  ["depressive symptoms", "Depression"],
  ["diabetes", "Diabetes Mellitus"],
  ["hypertension", "Hypertension"],
  ["adults with hypertension", "Hypertension"],
  ["hypertensive patients", "Hypertension"],
  ["blood pressure", "Blood Pressure"],
  ["hypertension control", "Hypertension"],
  ["mobile health", "Mobile Applications"],
  ["mhealth", "Mobile Applications"],
  ["mobile application", "Mobile Applications"],
  ["medication adherence", "Medication Adherence"],
  ["treatment adherence", "Medication Adherence"],
  ["burnout", "Burnout, Professional"],
  ["nurses", "Nurses"],
  ["nursing staff", "Nursing Staff"],
  ["mindfulness", "Mindfulness"],
  ["quality of life", "Quality of Life"],
  ["pain", "Pain"],
]);

export function createProject({ topic, database, reviewType, concepts, extraction }) {
  const projectConcepts = concepts || extractConcepts(topic, reviewType);
  const strategy = buildBooleanStrategy(projectConcepts, database);
  const id = `project-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  const createdAt = new Date().toISOString();

  return {
    id,
    topic,
    database,
    reviewType,
    createdAt,
    extraction: extraction || {
      source: "keyword-fallback",
    },
    concepts: projectConcepts,
    strategy,
    history: [
      {
        id: `${id}-history-initial`,
        type: "Initial draft",
        label: "Generated first strategy",
        createdAt,
        strategyVersion: strategy.version,
        query: strategy.query,
      },
    ],
  };
}

export function extractConcepts(topic, reviewType) {
  const normalizedTopic = topic.toLowerCase();

  return conceptDefinitions.map((definition) => {
    const matches = keywordSets[definition.key].flatMap(([needle, terms]) =>
      normalizedTopic.includes(needle) ? terms : [],
    );
    const isFallback = !matches.length;
    const terms = unique(isFallback ? fallbackTerms[definition.key] : matches);

    if (definition.key === "studyType" && !terms.length && reviewType) {
      terms.push(reviewType.toLowerCase());
    }

    return {
      ...definition,
      isFallback,
      terms,
    };
  });
}

export function buildBooleanStrategy(concepts, database = "PubMed") {
  const searchableConcepts = concepts.filter(
    (concept) => concept.terms.length && concept.key !== "comparison" && concept.key !== "studyType",
  );
  const includedConcepts = searchableConcepts.map((concept) => concept.title);
  const queryGroups = searchableConcepts.map((concept) => formatConceptGroup(concept, database));
  const warnings = buildStrategyWarnings(concepts, database);
  const metrics = buildStrategyMetrics(concepts, searchableConcepts, queryGroups, database);
  const quality = buildSearchQuality(concepts, database, metrics);
  const recommendations = buildImprovementRecommendations(concepts, database, metrics, quality);

  return {
    version: "Draft 1",
    database,
    includedConcepts,
    metrics,
    quality,
    recommendations,
    warnings,
    query: queryGroups.join("\nAND\n"),
  };
}

export function buildBooleanQuery(concepts, database = "PubMed") {
  return buildBooleanStrategy(concepts, database).query;
}

export function buildPubMedExport(concepts) {
  const strategy = buildBooleanStrategy(concepts, "PubMed");

  return {
    database: "PubMed",
    label: "PubMed export",
    query: strategy.query,
    warnings: strategy.warnings,
    metrics: strategy.metrics,
  };
}

export function buildScopusExport(concepts) {
  const strategy = buildBooleanStrategy(concepts, "Scopus");

  return {
    database: "Scopus",
    label: "Scopus export",
    query: strategy.query,
    warnings: strategy.warnings,
    metrics: strategy.metrics,
  };
}

export function buildPsycINFOExport(concepts) {
  const strategy = buildBooleanStrategy(concepts, "PsycINFO");

  return {
    database: "PsycINFO",
    label: "PsycINFO export",
    query: strategy.query,
    warnings: strategy.warnings,
    metrics: strategy.metrics,
  };
}

export function buildProjectReport(project) {
  const strategy = buildBooleanStrategy(project.concepts, project.database);
  const conceptLines = project.concepts.map(
    (concept) => `- ${concept.title}: ${concept.terms.join(", ") || "No terms"}`,
  );
  const checkLines = strategy.quality.checks.map(
    (check) => `- ${check.label}: ${check.status === "notApplicable" ? "Not needed" : check.status === "pass" ? "Passed" : "Review"} - ${check.detail}`,
  );
  const recommendationLines = strategy.recommendations.map(
    (recommendation) =>
      `${recommendation.rank}. [${recommendation.priority}] ${recommendation.title} - ${recommendation.detail}`,
  );

  return [
    "Research Copilot Search Strategy Report",
    "",
    `Topic: ${project.topic}`,
    `Database: ${project.database}`,
    `Review type: ${project.reviewType}`,
    `Created: ${project.createdAt}`,
    `Strategy version: ${project.strategy.version}`,
    "",
    `Search Quality Score: ${strategy.quality.score}/100 (${strategy.quality.rating})`,
    `Validation checks passed: ${strategy.quality.passedChecks}/${strategy.quality.applicableChecks}`,
    "",
    "Concepts and terms:",
    ...conceptLines,
    "",
    `${project.database} query:`,
    strategy.query,
    "",
    "Validation checklist:",
    ...checkLines,
    "",
    "Improvement recommendations:",
    ...recommendationLines,
    "",
  ].join("\n");
}

function formatConceptGroup(concept, database) {
  const formattedTerms = concept.terms.flatMap((term) => formatTerm(term, database));
  return `(${unique(formattedTerms).join(" OR ")})`;
}

function formatTerm(term, database) {
  if (database === "PubMed") {
    const textWord = `${quoteTerm(term)}[tiab]`;
    const meshTerm = meshTerms.get(term.toLowerCase());
    return meshTerm ? [`"${meshTerm}"[Mesh]`, textWord] : [textWord];
  }

  if (database === "Scopus") {
    return [`TITLE-ABS-KEY(${quoteTerm(term)})`];
  }

  if (database === "PsycINFO") {
    return [`TI(${quoteTerm(term)}) OR AB(${quoteTerm(term)})`];
  }

  return [quoteTerm(term)];
}

function buildStrategyWarnings(concepts, database) {
  const warnings = [];
  const populatedConcepts = concepts.filter((concept) => concept.terms.length);
  const hasOutcome = concepts.some(
    (concept) => concept.key === "outcome" && concept.terms.length && !concept.isFallback,
  );
  const hasPopulation = concepts.some(
    (concept) => concept.key === "population" && concept.terms.length && !concept.isFallback,
  );
  const hasIntervention = concepts.some(
    (concept) => concept.key === "intervention" && concept.terms.length && !concept.isFallback,
  );

  if (!hasPopulation) {
    warnings.push("Population terms are weak or missing.");
  }

  if (!hasIntervention) {
    warnings.push("Intervention or exposure terms are weak or missing.");
  }

  if (!hasOutcome) {
    warnings.push("Outcome terms are weak or missing.");
  }

  if (database === "PubMed") {
    const hasMesh = populatedConcepts.some((concept) =>
      concept.terms.some((term) => meshTerms.has(term.toLowerCase())),
    );

    if (!hasMesh) {
      warnings.push("No mapped MeSH terms found yet; review controlled vocabulary manually.");
    }
  }

  if (populatedConcepts.length > 4) {
    warnings.push("Query includes many concept groups; consider whether every group is required.");
  }

  return warnings;
}

function buildStrategyMetrics(concepts, searchableConcepts, queryGroups, database) {
  const query = queryGroups.join("\nAND\n");
  const requiredConcepts = new Set(["population", "intervention", "outcome"]);
  const controlledVocabularyCoverage = buildControlledVocabularyCoverage(concepts, database);
  const booleanAnalysis = buildBooleanAnalysis(searchableConcepts, queryGroups, query);

  return {
    groupCount: searchableConcepts.length,
    termCount: searchableConcepts.reduce((count, concept) => count + concept.terms.length, 0),
    emptyRequiredConcepts: concepts
      .filter((concept) => requiredConcepts.has(concept.key) && !concept.terms.length)
      .map((concept) => concept.title),
    fallbackConcepts: concepts.filter((concept) => concept.isFallback && concept.terms.length).map((concept) => concept.title),
    hasControlledVocabulary: database === "PubMed" && query.includes("[Mesh]"),
    controlledVocabularyCoverage,
    booleanAnalysis,
    hasFieldTags: /\[(tiab|Mesh)\]|TITLE-ABS-KEY|TI\(|AB\(/.test(query),
  };
}

function buildBooleanAnalysis(searchableConcepts, queryGroups, query) {
  const groupCount = searchableConcepts.length;
  const termCount = searchableConcepts.reduce((total, concept) => total + concept.terms.length, 0);
  const andCount = (query.match(/\nAND\n/g) || []).length;
  let depth = 0;
  let balancedParentheses = true;

  for (const character of query) {
    if (character === "(") depth += 1;
    if (character === ")") depth -= 1;
    if (depth < 0) balancedParentheses = false;
  }

  balancedParentheses = balancedParentheses && depth === 0 && query.length > 0;
  const items = [
    {
      label: "Concept connections",
      status: groupCount >= 2 && andCount === groupCount - 1 ? "pass" : "review",
      result:
        groupCount >= 2 && andCount === groupCount - 1
          ? `${groupCount} groups correctly connected with AND`
          : "At least two correctly connected groups are needed",
    },
    {
      label: "Synonym operators",
      status: searchableConcepts.every(
        (concept, index) => concept.terms.length <= 1 || queryGroups[index].includes(" OR "),
      )
        ? "pass"
        : "review",
      result: "Multiple terms within each group should use OR",
    },
    {
      label: "Parentheses",
      status: balancedParentheses ? "pass" : "review",
      result: balancedParentheses ? "Grouping parentheses are balanced" : "Grouping parentheses need correction",
    },
    {
      label: "Query complexity",
      status: groupCount <= 4 && termCount <= 40 ? "pass" : "review",
      result:
        groupCount <= 4 && termCount <= 40
          ? `${groupCount} groups and ${termCount} terms are within the review threshold`
          : `${groupCount} groups and ${termCount} terms may be difficult to review`,
    },
  ];

  return {
    passedCount: items.filter((item) => item.status === "pass").length,
    checkCount: items.length,
    items,
  };
}

function buildControlledVocabularyCoverage(concepts, database) {
  const coreConcepts = concepts.filter((concept) =>
    ["population", "intervention", "outcome"].includes(concept.key),
  );
  const items = coreConcepts.map((concept) => {
    const mappedTerms = unique(
      concept.terms.map((term) => meshTerms.get(term.toLowerCase())).filter(Boolean),
    );

    return {
      concept: concept.title,
      mappedTerms,
      status: database !== "PubMed" ? "notApplicable" : mappedTerms.length ? "pass" : "review",
    };
  });
  const populatedItems = items.filter((item, index) => coreConcepts[index].terms.length);
  const mappedCount = populatedItems.filter((item) => item.status === "pass").length;

  return {
    applicable: database === "PubMed",
    mappedCount,
    conceptCount: populatedItems.length,
    missingConcepts: populatedItems.filter((item) => item.status === "review").map((item) => item.concept),
    items,
  };
}

export function buildSearchQuality(concepts, database, metrics) {
  const requiredKeys = ["population", "intervention", "outcome"];
  const required = requiredKeys.map((key) => concepts.find((concept) => concept.key === key));
  const strongRequired = required.filter((concept) => concept?.terms.length && !concept.isFallback);
  const conceptsWithSynonyms = required.filter((concept) => (concept?.terms.length || 0) >= 2);
  const synonymRatio =
    required.reduce((total, concept) => total + Math.min(concept?.terms.length || 0, 3) / 3, 0) / requiredKeys.length;
  const vocabulary = metrics.controlledVocabularyCoverage;
  const vocabularyRatio = vocabulary.conceptCount ? vocabulary.mappedCount / vocabulary.conceptCount : 0;
  const booleanAnalysis = metrics.booleanAnalysis;
  const checks = [
    {
      key: "conceptCoverage",
      label: "Core concept coverage",
      earned: Math.round((strongRequired.length / requiredKeys.length) * 35),
      possible: 35,
      status: strongRequired.length === requiredKeys.length ? "pass" : "review",
      detail: `${strongRequired.length} of ${requiredKeys.length} core concepts have specific terms.`,
    },
    {
      key: "synonymDepth",
      label: "Synonym depth",
      earned: Math.round(synonymRatio * 25),
      possible: 25,
      status: conceptsWithSynonyms.length === requiredKeys.length ? "pass" : "review",
      detail: `${conceptsWithSynonyms.length} of ${requiredKeys.length} core concepts have at least two terms.`,
    },
    {
      key: "fieldTags",
      label: "Database field tags",
      earned: metrics.hasFieldTags ? 15 : 0,
      possible: 15,
      status: metrics.hasFieldTags ? "pass" : "review",
      detail: metrics.hasFieldTags
        ? `The query uses ${database}-appropriate field tags.`
        : `Add ${database}-appropriate field tags to focus the search.`,
    },
    {
      key: "booleanStructure",
      label: "Boolean structure",
      earned: Math.round((booleanAnalysis.passedCount / booleanAnalysis.checkCount) * 10),
      possible: 10,
      status: booleanAnalysis.passedCount === booleanAnalysis.checkCount ? "pass" : "review",
      detail: `${booleanAnalysis.passedCount} of ${booleanAnalysis.checkCount} Boolean structure checks passed.`,
      items: booleanAnalysis.items,
    },
    {
      key: "controlledVocabulary",
      label: "Controlled vocabulary",
      earned: Math.round(vocabularyRatio * 15),
      possible: 15,
      applicable: database === "PubMed",
      status:
        database !== "PubMed"
          ? "notApplicable"
          : vocabulary.conceptCount > 0 && vocabulary.mappedCount === vocabulary.conceptCount
            ? "pass"
            : "review",
      detail:
        database !== "PubMed"
          ? "This PubMed-specific check is not required for the selected database."
          : `${vocabulary.mappedCount} of ${vocabulary.conceptCount} populated core concepts include a mapped MeSH term.`,
      items: vocabulary.items,
    },
  ];
  const applicableChecks = checks.filter((check) => check.applicable !== false);
  const earned = applicableChecks.reduce((total, check) => total + check.earned, 0);
  const possible = applicableChecks.reduce((total, check) => total + check.possible, 0);
  const score = Math.round((earned / possible) * 100);
  const passedChecks = applicableChecks.filter((check) => check.status === "pass").length;

  return {
    score,
    rating: score >= 80 ? "Strong start" : score >= 50 ? "Developing" : "Needs attention",
    passedChecks,
    applicableChecks: applicableChecks.length,
    checks,
  };
}

export function buildImprovementRecommendations(concepts, database, metrics, quality) {
  const coreConcepts = concepts.filter((concept) =>
    ["population", "intervention", "outcome"].includes(concept.key),
  );
  const weakConcepts = coreConcepts.filter((concept) => !concept.terms.length || concept.isFallback);
  const thinConcepts = coreConcepts.filter((concept) => concept.terms.length > 0 && concept.terms.length < 2);
  const recommendations = [];

  if (weakConcepts.length) {
    recommendations.push({
      key: "strengthen-concepts",
      priority: "High",
      title: "Strengthen the core concepts",
      detail: `Add specific terms for ${formatList(weakConcepts.map((concept) => concept.title))}.`,
      action: "Edit concepts",
    });
  }

  if (thinConcepts.length) {
    recommendations.push({
      key: "expand-synonyms",
      priority: "Medium",
      title: "Add broader synonyms",
      detail: `Add spelling variants, abbreviations, or related terms for ${formatList(
        thinConcepts.map((concept) => concept.title),
      )}.`,
      action: "Edit concepts",
    });
  }

  if (database === "PubMed" && metrics.controlledVocabularyCoverage.missingConcepts.length) {
    recommendations.push({
      key: "add-mesh",
      priority: "High",
      title: "Review missing MeSH terms",
      detail: `Check the PubMed MeSH Database for ${formatList(
        metrics.controlledVocabularyCoverage.missingConcepts,
      )}.`,
      action: "Edit concepts",
    });
  }

  const booleanIssues = metrics.booleanAnalysis.items.filter((item) => item.status === "review");

  if (booleanIssues.length) {
    recommendations.push({
      key: "repair-boolean",
      priority: "High",
      title: "Review the Boolean structure",
      detail: `${formatList(booleanIssues.map((item) => item.label))} ${
        booleanIssues.length === 1 ? "needs" : "need"
      } attention before export.`,
      action: "Edit concepts",
    });
  }

  if (!recommendations.length) {
    recommendations.push({
      key: "expert-review",
      priority: "Final check",
      title: "Test the strategy in the selected database",
      detail: `The automated checks passed. Run the query in ${database} and review whether the first results match the research question.`,
      action: "Review query",
    });
  }

  return recommendations.slice(0, 4).map((recommendation, index) => ({
    ...recommendation,
    rank: index + 1,
    scoreAtGeneration: quality.score,
  }));
}

function formatList(items) {
  if (items.length < 2) return items[0] || "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items.at(-1)}`;
}

function quoteTerm(term) {
  const escaped = term.replaceAll('"', '\\"');
  return /[\s-]/.test(escaped) ? `"${escaped}"` : escaped;
}

function unique(items) {
  return [...new Set(items)];
}
