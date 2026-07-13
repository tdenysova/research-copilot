const app = document.querySelector("#app");
const storageKey = "research-copilot-current-project";
const onboardingStorageKey = "research-copilot-onboarding-dismissed";
const feedbackStorageKey = "research-copilot-testing-feedback";
const analyticsStorageKey = "research-copilot-analytics-events";

const sampleTopics = [
  {
    label: "CBT and adolescent anxiety",
    topic: "Effect of cognitive behavioral therapy on anxiety in adolescents",
    database: "PubMed",
    reviewType: "Systematic review",
  },
  {
    label: "Telehealth and diabetes adherence",
    topic: "Telehealth interventions for medication adherence in adults with diabetes",
    database: "Scopus",
    reviewType: "Scoping review",
  },
  {
    label: "Mindfulness and nurse burnout",
    topic: "Mindfulness programs for burnout among nurses",
    database: "PsycINFO",
    reviewType: "Evidence scan",
  },
  {
    label: "Mobile health and hypertension",
    topic: "Mobile health reminders for blood pressure control in older adults with hypertension",
    database: "PubMed",
    reviewType: "Rapid review",
  },
];

const conceptDefinitions = [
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

const routes = {
  "#/": renderHome,
  "#/new": renderNewProject,
  "#/concepts": renderConcepts,
  "#/strategy": renderStrategy,
  "#/testing": renderUserTesting,
  "#/analytics": renderAnalytics,
  "#/feedback-review": renderFeedbackReview,
};

function shell(content) {
  const current = getCurrentRoute();

  app.innerHTML = `
    <div class="app-shell">
      <header class="topbar">
        <a class="brand" href="#/" aria-label="Research Copilot home">
          <span class="brand-mark">R</span>
          <span>Research Copilot</span>
        </a>
        <nav class="nav" aria-label="Primary navigation">
          ${navLink("#/", "Overview", current)}
          ${navLink("#/new", "New Project", current)}
          ${navLink("#/concepts", "Concepts", current)}
          ${navLink("#/strategy", "Strategy", current)}
          ${navLink("#/testing", "User Testing", current)}
        </nav>
      </header>
      <main class="page">${content}</main>
    </div>
  `;
}

function navLink(href, label, current) {
  const isActive = current === href || (current === "" && href === "#/");
  return `<a class="${isActive ? "active" : ""}" href="${href}">${label}</a>`;
}

function renderHome() {
  const project = getProject();
  shell(`
    <section class="hero">
      <div>
        <p class="eyebrow">Week 3 quality assessment workflow</p>
        <h1>Research Copilot</h1>
        <p class="lede">
          Build, assess, improve, and export a database-ready scientific search strategy.
        </p>
        <div class="hero-actions">
          <a class="button" href="#/new">Start a project</a>
          <a class="button secondary" href="${project ? "#/strategy" : "#/concepts"}">View current workflow</a>
        </div>
        ${project ? renderCompletionSnapshot(project) : ""}
      </div>

      <aside class="workflow-panel" aria-label="MVP workflow">
        <ol class="workflow-list">
          <li>
            <span class="step-index">1</span>
            <div>
              <p class="step-title">Describe the question</p>
              <p class="step-copy">Capture the research topic in natural language.</p>
            </div>
          </li>
          <li>
            <span class="step-index">2</span>
            <div>
              <p class="step-title">Create a project</p>
              <p class="step-copy">Send topic, target database, and review type to the project API.</p>
            </div>
          </li>
          <li>
            <span class="step-index">3</span>
            <div>
              <p class="step-title">Extract concepts</p>
              <p class="step-copy">Identify population, intervention, outcomes, context, and study type.</p>
            </div>
          </li>
          <li>
            <span class="step-index">4</span>
            <div>
              <p class="step-title">Refine the strategy</p>
              <p class="step-copy">Edit terms and regenerate the database-specific Boolean query.</p>
            </div>
          </li>
          <li>
            <span class="step-index">5</span>
            <div>
              <p class="step-title">Assess and improve</p>
              <p class="step-copy">Review the quality score, validation checklist, and prioritized recommendations.</p>
            </div>
          </li>
          <li>
            <span class="step-index">6</span>
            <div>
              <p class="step-title">Export</p>
              <p class="step-copy">Copy or download the final PubMed, Scopus, and PsycINFO strategies.</p>
            </div>
          </li>
        </ol>
      </aside>
    </section>
  `);
}

function renderNewProject() {
  const project = getProject();
  shell(`
    <section class="page-header">
      <div>
        <p class="eyebrow">New research project</p>
        <h2>Enter a research topic</h2>
        <p>Create a project from a plain-language question. The app calls the backend API when available and keeps a local fallback for file previews.</p>
      </div>
    </section>

    ${renderOnboarding(project)}

    <form class="input-panel" id="topic-form">
      <div class="field full">
        <label for="topic">Research question or topic</label>
        <textarea id="topic" name="topic" required placeholder="Example: What is the effect of cognitive behavioral therapy on anxiety in adolescents?">${project ? escapeHtml(project.topic) : ""}</textarea>
        <p class="field-help">Minimum 12 characters. The API returns project metadata, editable concepts, metrics, warnings, and a first Boolean strategy.</p>
      </div>

      <div class="field-grid">
        <div class="field">
          <label for="database">Target database</label>
          <select id="database" name="database">
            ${renderOptions(["PubMed", "Scopus", "PsycINFO", "CINAHL"], project?.database || "PubMed")}
          </select>
        </div>
        <div class="field">
          <label for="review-type">Review type</label>
          <select id="review-type" name="review-type">
            ${renderOptions(["Systematic review", "Scoping review", "Rapid review", "Evidence scan"], project?.reviewType || "Systematic review")}
          </select>
        </div>
      </div>

      <div>
        <label>Example topics</label>
        <div class="samples">
          ${sampleTopics
            .map(
              (sample) => `
                <button
                  class="sample-button"
                  type="button"
                  data-topic="${escapeAttr(sample.topic)}"
                  data-database="${escapeAttr(sample.database)}"
                  data-review-type="${escapeAttr(sample.reviewType)}"
                >
                  <strong>${escapeHtml(sample.label)}</strong>
                  <span>${escapeHtml(sample.database)} · ${escapeHtml(sample.reviewType)}</span>
                </button>
              `,
            )
            .join("")}
        </div>
      </div>

      <div id="form-message" class="form-message" aria-live="polite"></div>

      <div class="form-actions">
        <button class="button" id="create-project" type="submit">Create project</button>
        ${project ? '<a class="button secondary" href="#/concepts">Continue current project</a>' : ""}
      </div>
    </form>
  `);

  document.querySelectorAll("[data-topic]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelector("#topic").value = button.dataset.topic;
      document.querySelector("#database").value = button.dataset.database;
      document.querySelector("#review-type").value = button.dataset.reviewType;
      document.querySelector("#topic").focus();
    });
  });

  document.querySelector("#dismiss-onboarding")?.addEventListener("click", () => {
    localStorage.setItem(onboardingStorageKey, "true");
    document.querySelector(".onboarding-panel")?.remove();
  });

  document.querySelector("#topic-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const topic = form.get("topic").trim();

    if (topic.length < 12) {
      renderFormMessage("Please enter a more specific research topic.", "error");
      return;
    }

    setProjectFormBusy(event.currentTarget, true);
    renderFormMessage("Creating the project and extracting research concepts. This may take a moment.", "loading");

    try {
      const nextProject = await createProjectFromApi({
        topic,
        database: form.get("database"),
        reviewType: form.get("review-type"),
      });

      saveProject(nextProject);
      trackProjectCreated(nextProject);
      renderFormMessage("Project created. Opening extracted concepts.", "success");
      setTimeout(() => {
        window.location.hash = "#/concepts";
      }, 350);
    } catch (error) {
      const fallbackProject = createLocalProject({
        topic,
        database: form.get("database"),
        reviewType: form.get("review-type"),
      });

      saveProject(fallbackProject);
      trackProjectCreated(fallbackProject);
      renderProjectCreationError(error, event.currentTarget);
    } finally {
      setProjectFormBusy(event.currentTarget, false);
    }
  });
}

function renderOnboarding(project) {
  if (project || localStorage.getItem(onboardingStorageKey) === "true") {
    return "";
  }

  return `
    <section class="onboarding-panel" aria-label="Getting started">
      <div class="onboarding-heading">
        <div>
          <p class="eyebrow">Getting started</p>
          <h3>Build a reproducible search in three steps</h3>
        </div>
        <button class="button secondary compact" id="dismiss-onboarding" type="button">Got it</button>
      </div>
      <ol>
        <li>
          <span>1</span>
          <div><strong>Describe the research question</strong><p>Use ordinary language. You do not need to write database syntax.</p></div>
        </li>
        <li>
          <span>2</span>
          <div><strong>Review the extracted concepts</strong><p>Add or remove terms before regenerating the strategy.</p></div>
        </li>
        <li>
          <span>3</span>
          <div><strong>Assess and export</strong><p>Use the quality checks, then copy the query for your database.</p></div>
        </li>
      </ol>
    </section>
  `;
}

function renderConcepts() {
  const project = getProject();

  if (!project) {
    renderEmptyProject("Concept extraction", "Create a research project to extract concepts from a topic.");
    return;
  }

  shell(`
    <section class="page-header">
      <div>
        <p class="eyebrow">Concept extraction</p>
        <h2>Editable research concepts</h2>
        <p>${escapeHtml(project.topic)}</p>
      </div>
      <div class="page-actions">
        <button class="button" id="regenerate-from-concepts" type="button">Regenerate strategy</button>
        <a class="button secondary" href="#/strategy">View strategy</a>
      </div>
    </section>

    ${renderRegenerationBanner(project)}
    ${renderValidationSummary(project)}
    ${renderConceptQualitySnapshot(project)}

    <section class="project-summary" aria-label="Project summary">
      <span>${escapeHtml(project.database)}</span>
      <span>${escapeHtml(project.reviewType)}</span>
      <span>Created ${formatDate(project.createdAt)}</span>
    </section>

    <section class="concept-grid" aria-label="Extracted concepts">
      ${project.concepts.map((concept) => renderConceptCard(concept)).join("")}
    </section>
  `);

  bindConceptEditing();
  bindRegenerationControls();
}

function renderConceptCard(concept) {
  const validationNote = getConceptValidationNote(concept);

  return `
    <article class="concept-card ${validationNote ? "needs-review" : ""}" data-concept-key="${escapeAttr(concept.key)}">
      <div class="concept-card-header">
        <h3>${escapeHtml(concept.title)}</h3>
        <span>${concept.terms.length} terms</span>
      </div>
      <p>${escapeHtml(concept.description)}</p>
      ${validationNote ? `<p class="concept-warning">${escapeHtml(validationNote)}</p>` : ""}
      ${
        concept.terms.length
          ? `<div class="tag-list">${concept.terms.map((term) => renderEditableTerm(concept.key, term)).join("")}</div>`
          : '<p class="empty-note">No clear terms found yet.</p>'
      }
      <form class="term-form" data-concept-key="${escapeAttr(concept.key)}">
        <label for="term-${escapeAttr(concept.key)}">Add synonym</label>
        <div class="term-form-row">
          <input id="term-${escapeAttr(concept.key)}" name="term" type="text" placeholder="New term" autocomplete="off" />
          <button class="button secondary compact" type="submit">Add</button>
        </div>
      </form>
    </article>
  `;
}

function renderEditableTerm(conceptKey, term) {
  return `
    <span class="tag editable-tag">
      <span>${escapeHtml(term)}</span>
      <button
        class="tag-remove"
        type="button"
        aria-label="Remove ${escapeAttr(term)}"
        data-concept-key="${escapeAttr(conceptKey)}"
        data-term="${escapeAttr(term)}"
      >x</button>
    </span>
  `;
}

function renderStrategy() {
  const project = getProject();

  if (!project) {
    renderEmptyProject("Search strategy", "Create a research project to generate a Boolean strategy.");
    return;
  }

  shell(`
    <section class="page-header">
      <div>
        <p class="eyebrow">Search strategy</p>
        <h2>${project.needsRegeneration ? "Strategy needs regeneration" : "First Boolean query"}</h2>
        <p>${escapeHtml(project.topic)}</p>
      </div>
      <a class="button secondary" href="#/new">New topic</a>
    </section>

    ${renderRegenerationBanner(project)}
    ${renderValidationSummary(project)}
    ${renderQualityScore(project)}
    ${renderQualityChecklist(project)}
    ${renderRecommendations(project)}

    <section class="strategy-layout">
      <div>
        <pre class="query-box" id="query-output">${escapeHtml(project.strategy.query)}</pre>
        <div class="strategy-actions">
          <button class="button" id="regenerate-strategy" type="button">Regenerate strategy</button>
          <button class="button" id="copy-query" type="button">Copy query</button>
          <button class="button secondary" id="download-query" type="button">Download full report</button>
          <button class="button secondary" id="reset-project" type="button">Clear project</button>
          <a class="button secondary" href="#/concepts">Back to concepts</a>
        </div>
        ${renderPubMedExport(project)}
        ${renderScopusExport(project)}
        ${renderPsycINFOExport(project)}
      </div>

      <aside class="preview-panel">
        <h3>Project status</h3>
        <ul class="status-list">
          <li><span>Database</span><span class="status-value">${escapeHtml(project.database)}</span></li>
          <li><span>Review type</span><span class="status-value">${escapeHtml(project.reviewType)}</span></li>
          <li><span>Extraction</span><span class="status-value">${escapeHtml(formatExtraction(project.extraction))}</span></li>
          ${
            project.extraction?.source === "keyword-fallback" && project.extraction.reason
              ? `<li class="status-detail"><span>AI status</span><span class="status-value">${escapeHtml(project.extraction.reason)}</span></li>`
              : ""
          }
          <li><span>Syntax</span><span class="status-value">${escapeHtml(project.strategy.database || project.database)}</span></li>
          <li><span>Concept groups</span><span class="status-value">${project.concepts.length}</span></li>
          <li><span>Search groups</span><span class="status-value">${project.strategy.metrics?.groupCount || "n/a"}</span></li>
          <li><span>Terms</span><span class="status-value">${project.strategy.metrics?.termCount || "n/a"}</span></li>
          <li><span>Status</span><span class="status-value">${project.needsRegeneration ? "Needs update" : "Current"}</span></li>
          <li><span>Strategy version</span><span class="status-value">${escapeHtml(project.strategy.version)}</span></li>
        </ul>
        ${renderStrategyNotes(project.strategy)}
        ${renderVersionHistory(project)}
        <p class="notice">
          Week 4 adds complete PubMed, Scopus, and PsycINFO export options.
        </p>
      </aside>
    </section>
  `);

  bindRegenerationControls();

  document.querySelector("#copy-query").addEventListener("click", async () => {
    const copyButton = document.querySelector("#copy-query");
    trackExportEvent(project, "Current strategy", "copy");

    try {
      await navigator.clipboard.writeText(project.strategy.query);
      copyButton.textContent = "Copied";
    } catch {
      copyButton.textContent = "Copy unavailable";
    }
  });

  document.querySelector("#download-query").addEventListener("click", () => {
    trackExportEvent(project, "Full report", "download");
    const blob = new Blob([formatProjectExport(project)], {
      type: "text/plain;charset=utf-8",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `research-copilot-${project.id}.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
  });

  document.querySelector("#copy-pubmed").addEventListener("click", async () => {
    const copyButton = document.querySelector("#copy-pubmed");
    const pubMedExport = buildPubMedExport(project.concepts);
    trackExportEvent(project, "PubMed", "copy");

    try {
      await navigator.clipboard.writeText(pubMedExport.query);
      copyButton.textContent = "PubMed copied";
    } catch {
      copyButton.textContent = "Copy unavailable";
    }
  });

  document.querySelector("#download-pubmed").addEventListener("click", () => {
    const pubMedExport = buildPubMedExport(project.concepts);
    trackExportEvent(project, "PubMed", "download");
    const blob = new Blob([formatPubMedExport(project, pubMedExport)], {
      type: "text/plain;charset=utf-8",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `pubmed-${project.id}.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
  });

  document.querySelector("#copy-scopus").addEventListener("click", async () => {
    const copyButton = document.querySelector("#copy-scopus");
    const scopusExport = buildScopusExport(project.concepts);
    trackExportEvent(project, "Scopus", "copy");

    try {
      await navigator.clipboard.writeText(scopusExport.query);
      copyButton.textContent = "Scopus copied";
    } catch {
      copyButton.textContent = "Copy unavailable";
    }
  });

  document.querySelector("#download-scopus").addEventListener("click", () => {
    const scopusExport = buildScopusExport(project.concepts);
    trackExportEvent(project, "Scopus", "download");
    const blob = new Blob([formatDatabaseExport(project, scopusExport)], {
      type: "text/plain;charset=utf-8",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `scopus-${project.id}.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
  });

  document.querySelector("#copy-psycinfo").addEventListener("click", async () => {
    const copyButton = document.querySelector("#copy-psycinfo");
    const psycINFOExport = buildPsycINFOExport(project.concepts);
    trackExportEvent(project, "PsycINFO", "copy");

    try {
      await navigator.clipboard.writeText(psycINFOExport.query);
      copyButton.textContent = "PsycINFO copied";
    } catch {
      copyButton.textContent = "Copy unavailable";
    }
  });

  document.querySelector("#download-psycinfo").addEventListener("click", () => {
    const psycINFOExport = buildPsycINFOExport(project.concepts);
    trackExportEvent(project, "PsycINFO", "download");
    const blob = new Blob([formatDatabaseExport(project, psycINFOExport)], {
      type: "text/plain;charset=utf-8",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `psycinfo-${project.id}.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
  });

  document.querySelector("#reset-project").addEventListener("click", () => {
    localStorage.removeItem(storageKey);
    window.location.hash = "#/new";
  });

  bindRecommendationAnalytics(project);
}

function renderUserTesting() {
  const latestProject = getProject();

  shell(`
    <section class="page-header">
      <div>
        <p class="eyebrow">Research Copilot user test</p>
        <h2>Test the search strategy workflow</h2>
        <p>Please try the app independently, then submit feedback at the bottom of this page.</p>
      </div>
      <a class="button" href="#/new">Start test</a>
    </section>

    <section class="testing-layout">
      <div class="testing-main">
        <section class="testing-panel" aria-label="Testing script">
          <div class="testing-panel-heading">
            <p class="eyebrow">Before you start</p>
            <h3>What to do</h3>
          </div>
          <ol class="testing-steps">
            <li><span>1</span><p>Create a project from a real research topic or one of the example topics.</p></li>
            <li><span>2</span><p>Review the extracted concepts and edit at least one synonym.</p></li>
            <li><span>3</span><p>Regenerate the strategy and review the quality score, checklist, and recommendations.</p></li>
            <li><span>4</span><p>Copy or download a final strategy for PubMed, Scopus, or PsycINFO.</p></li>
            <li><span>5</span><p>Return to this page and submit your feedback.</p></li>
          </ol>
          <div class="testing-note">
            <strong>AI request limit:</strong>
            Please create no more than 3 new projects. After that, continue by editing concepts, regenerating the strategy, reviewing the quality score, and testing exports.
          </div>
        </section>

        <section class="testing-panel" aria-label="Tester tasks">
          <div class="testing-panel-heading">
            <p class="eyebrow">Tester tasks</p>
            <h3>Your checklist</h3>
          </div>
          <div class="task-grid">
            ${renderTestingTask("Create", "Start from a research question and choose a target database.")}
            ${renderTestingTask("Refine", "Edit concepts by adding, removing, or changing synonyms.")}
            ${renderTestingTask("Assess", "Use the quality score and checklist to decide what needs review.")}
            ${renderTestingTask("Improve", "Apply at least one recommendation or explain why you would reject it.")}
            ${renderTestingTask("Export", "Copy or download a final strategy for one database.")}
            ${renderTestingTask("Compare", "Estimate whether this saved time versus building the query manually.")}
          </div>
        </section>

        <section class="testing-panel" aria-label="Feedback form">
          <div class="testing-panel-heading">
            <p class="eyebrow">Feedback</p>
            <h3>Submit your feedback</h3>
          </div>
          <form class="feedback-form" id="feedback-form">
            <div class="field-grid">
              <div class="field">
                <label for="tester-role">Your role</label>
                <select id="tester-role" name="role">
                  ${renderOptions(["Researcher", "Librarian", "Student", "Clinician", "Other"], "Researcher")}
                </select>
              </div>
              <div class="field">
                <label for="tester-database">Database tested</label>
                <select id="tester-database" name="database">
                  ${renderOptions(["PubMed", "Scopus", "PsycINFO", "CINAHL", "Multiple"], latestProject?.database || "PubMed")}
                </select>
              </div>
              <div class="field">
                <label for="completion-time">Completion time</label>
                <select id="completion-time" name="completionTime">
                  ${renderOptions(["Under 5 minutes", "5-8 minutes", "More than 8 minutes", "Did not finish"], "Under 5 minutes")}
                </select>
              </div>
              <div class="field">
                <label for="workflow-clarity">Workflow clarity</label>
                <select id="workflow-clarity" name="workflowClarity">
                  ${renderOptions(["5 - Very clear", "4 - Clear", "3 - Mixed", "2 - Confusing", "1 - Very confusing"], "5 - Very clear")}
                </select>
              </div>
              <div class="field">
                <label for="strategy-confidence">Strategy confidence</label>
                <select id="strategy-confidence" name="strategyConfidence">
                  ${renderOptions(["5 - Very confident", "4 - Confident", "3 - Unsure", "2 - Low confidence", "1 - No confidence"], "4 - Confident")}
                </select>
              </div>
              <div class="field">
                <label for="quality-usefulness">Quality score usefulness</label>
                <select id="quality-usefulness" name="qualityUsefulness">
                  ${renderOptions(["5 - Very useful", "4 - Useful", "3 - Somewhat useful", "2 - Not useful", "1 - Misleading"], "4 - Useful")}
                </select>
              </div>
            </div>

            <div class="field full">
              <label for="tester-topic">Topic used</label>
              <input id="tester-topic" name="topic" type="text" value="${escapeAttr(latestProject?.topic || "")}" placeholder="Research topic tested" />
            </div>
            <div class="field full">
              <label for="tester-observations">What worked well or felt confusing?</label>
              <textarea id="tester-observations" name="observations" placeholder="Please mention anything that was easy, confusing, slow, surprising, or unclear."></textarea>
            </div>
            <div class="field full">
              <label for="tester-missing">Missing features or concerns</label>
              <textarea id="tester-missing" name="missing" placeholder="Accuracy concerns, confusing labels, missing databases, export needs, or trust issues"></textarea>
            </div>
            <div class="field full">
              <label for="tester-verdict">Would you use it?</label>
              <textarea id="tester-verdict" name="verdict" placeholder="Your honest final reaction"></textarea>
            </div>

            <div id="feedback-message" class="form-message" aria-live="polite"></div>
            <div class="form-actions">
              <button class="button" id="submit-feedback" type="submit">Submit feedback</button>
            </div>
          </form>
        </section>
      </div>

      <aside class="preview-panel">
        <h3>Testing guide</h3>
        <ul class="status-list">
          <li><span>AI request cap</span><span class="status-value">3 projects</span></li>
          <li><span>Target time</span><span class="status-value">Under 5 min</span></li>
          <li><span>Feedback</span><span class="status-value">Submit here</span></li>
        </ul>
        <div class="strategy-notes">
          <h3>Success signals</h3>
          <ul>
            <li>You can complete the workflow without extra explanation.</li>
            <li>The concept and synonym edits make sense.</li>
            <li>The quality score feels useful, not mysterious.</li>
            <li>The exported query is good enough for expert review.</li>
          </ul>
        </div>
      </aside>
    </section>
  `);

  document.querySelector("#feedback-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const entry = {
      id: `feedback-${Date.now()}`,
      createdAt: new Date().toISOString(),
      role: form.get("role"),
      database: form.get("database"),
      completionTime: form.get("completionTime"),
      workflowClarity: form.get("workflowClarity"),
      strategyConfidence: form.get("strategyConfidence"),
      qualityUsefulness: form.get("qualityUsefulness"),
      topic: form.get("topic").trim(),
      observations: form.get("observations").trim(),
      missing: form.get("missing").trim(),
      verdict: form.get("verdict").trim(),
    };

    try {
      setFeedbackFormBusy(event.currentTarget, true);
      const savedEntry = await submitTestingFeedback(entry);
      saveTestingFeedback([...getTestingFeedback(), savedEntry]);
      trackAnalyticsEvent("feedback_saved", {
        role: savedEntry.role,
        database: savedEntry.database,
        completionTime: savedEntry.completionTime,
        workflowClarity: savedEntry.workflowClarity,
        strategyConfidence: savedEntry.strategyConfidence,
        qualityUsefulness: savedEntry.qualityUsefulness,
      });
      event.currentTarget.reset();
      renderFeedbackMessage("Feedback submitted. Thank you for testing Research Copilot.", "success");
    } catch {
      saveTestingFeedback([...getTestingFeedback(), entry]);
      renderFeedbackMessage("Feedback saved in this browser, but the server could not be reached. Please tell Tetiana.", "error");
    } finally {
      setFeedbackFormBusy(event.currentTarget, false);
    }
  });
}

function renderFeedbackReview() {
  shell(`
    <section class="page-header">
      <div>
        <p class="eyebrow">Hidden owner view</p>
        <h2>User testing feedback</h2>
        <p>Feedback submitted by testers appears here after it is saved to the server.</p>
      </div>
      <div class="page-actions">
        <button class="button secondary" id="download-feedback" type="button" disabled>Download feedback</button>
        <button class="button secondary" id="copy-feedback" type="button" disabled>Copy feedback</button>
      </div>
    </section>
    <section class="testing-panel" id="feedback-review-content">
      <p class="form-message loading">Loading feedback responses...</p>
    </section>
  `);

  loadFeedbackForReview();
}

async function loadFeedbackForReview() {
  const target = document.querySelector("#feedback-review-content");

  try {
    const serverFeedback = await fetchTestingFeedback();
    const localFeedback = getTestingFeedback();
    const feedback = mergeFeedback(serverFeedback, localFeedback);

    target.innerHTML = `
      <div class="testing-panel-heading">
        <p class="eyebrow">Responses</p>
        <h3>${feedback.length} saved feedback ${feedback.length === 1 ? "response" : "responses"}</h3>
      </div>
      ${renderFeedbackList(feedback)}
    `;

    document.querySelector("#download-feedback").disabled = false;
    document.querySelector("#copy-feedback").disabled = false;
    document.querySelector("#download-feedback").addEventListener("click", () => {
      downloadTextFile("research-copilot-user-testing-feedback.json", formatTestingFeedbackJson(feedback));
    });
    document.querySelector("#copy-feedback").addEventListener("click", async () => {
      const copyButton = document.querySelector("#copy-feedback");

      try {
        await navigator.clipboard.writeText(formatTestingFeedbackMarkdown(feedback));
        copyButton.textContent = "Copied";
      } catch {
        copyButton.textContent = "Copy unavailable";
      }
    });
  } catch {
    target.innerHTML = `
      <p class="form-message error">Could not load server feedback. Any feedback saved in this browser is shown below.</p>
      ${renderFeedbackList(getTestingFeedback())}
    `;
  }
}

function renderAnalytics() {
  const events = getAnalyticsEvents();
  const summary = buildAnalyticsSummary(events);

  shell(`
    <section class="page-header">
      <div>
        <p class="eyebrow">Week 4 analytics</p>
        <h2>Testing analytics dashboard</h2>
        <p>Track lightweight MVP signals on this browser: project volume, quality scores, edits, recommendation decisions, and export usage.</p>
      </div>
      <div class="page-actions">
        <button class="button secondary" id="download-analytics" type="button">Download analytics</button>
        <button class="button secondary" id="clear-analytics" type="button">Clear analytics</button>
      </div>
    </section>

    <section class="analytics-grid" aria-label="Analytics summary">
      ${renderMetricCard("Generated projects", summary.projectCount)}
      ${renderMetricCard("Average quality score", summary.averageQualityScore === null ? "n/a" : `${summary.averageQualityScore}/100`)}
      ${renderMetricCard("Concept edits", summary.editCount)}
      ${renderMetricCard("Exports used", summary.exportCount)}
      ${renderMetricCard("Suggestions applied", summary.acceptedRecommendations)}
      ${renderMetricCard("Suggestions rejected", summary.rejectedRecommendations)}
    </section>

    <section class="analytics-layout">
      <div class="analytics-main">
        ${renderAnalyticsPanel("Projects by database", summary.projectsByDatabase)}
        ${renderAnalyticsPanel("Most common edits", summary.commonEdits)}
        ${renderAnalyticsPanel("Export usage", summary.exportUsage)}
        ${renderAnalyticsPanel("Recommendation decisions", summary.recommendationDecisions)}
      </div>

      <aside class="preview-panel">
        <h3>Analytics status</h3>
        <ul class="status-list">
          <li><span>Total events</span><span class="status-value">${events.length}</span></li>
          <li><span>Tracked locally</span><span class="status-value">This browser</span></li>
          <li><span>AI request cap</span><span class="status-value">3 per tester</span></li>
          <li><span>Feedback responses</span><span class="status-value">${getTestingFeedback().length}</span></li>
        </ul>
        <div class="strategy-notes">
          <h3>What this means</h3>
          <ul>
            <li>These numbers are for lightweight MVP testing, not production analytics.</li>
            <li>Clearing browser data also clears local analytics.</li>
            <li>Download analytics after each testing round if you want a permanent copy.</li>
          </ul>
        </div>
        ${renderRecentEvents(events)}
      </aside>
    </section>
  `);

  document.querySelector("#download-analytics").addEventListener("click", () => {
    downloadTextFile("research-copilot-analytics.json", formatAnalyticsExport(getAnalyticsEvents()));
  });

  document.querySelector("#clear-analytics").addEventListener("click", () => {
    localStorage.removeItem(analyticsStorageKey);
    renderAnalytics();
  });
}

function renderMetricCard(label, value) {
  return `
    <article class="metric-card">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
    </article>
  `;
}

function renderAnalyticsPanel(title, items) {
  return `
    <section class="analytics-panel">
      <h3>${escapeHtml(title)}</h3>
      ${
        items.length
          ? `<ul>${items
              .map(
                (item) => `
                  <li>
                    <span>${escapeHtml(item.label)}</span>
                    <strong>${escapeHtml(item.value)}</strong>
                  </li>
                `,
              )
              .join("")}</ul>`
          : '<p class="empty-note">No data yet.</p>'
      }
    </section>
  `;
}

function renderRecentEvents(events) {
  const recent = events.slice(-6).reverse();

  if (!recent.length) {
    return `
      <div class="strategy-notes">
        <h3>No events yet</h3>
        <p>Analytics will appear after testers create projects, edit terms, use recommendations, or export strategies.</p>
      </div>
    `;
  }

  return `
    <div class="feedback-list">
      <h3>Recent activity</h3>
      <ol>
        ${recent
          .map(
            (event) => `
              <li>
                <strong>${escapeHtml(formatEventType(event.type))}</strong>
                <span>${escapeHtml(formatTime(event.createdAt))}</span>
                <p>${escapeHtml(formatEventDetail(event))}</p>
              </li>
            `,
          )
          .join("")}
      </ol>
    </div>
  `;
}

function renderTestingTask(title, body) {
  return `
    <article class="task-card">
      <strong>${escapeHtml(title)}</strong>
      <p>${escapeHtml(body)}</p>
    </article>
  `;
}

function renderFeedbackList(feedback) {
  if (!feedback.length) {
    return `
      <div class="strategy-notes">
        <h3>No responses yet</h3>
        <p>Saved feedback will appear here during testing.</p>
      </div>
    `;
  }

  return `
    <div class="feedback-list">
      <h3>Recent feedback</h3>
      <ol>
        ${feedback
          .slice(-5)
          .reverse()
          .map(
            (item) => `
              <li>
                <strong>${escapeHtml(item.role)} · ${escapeHtml(item.database)}</strong>
                <span>${escapeHtml(item.completionTime)}</span>
                <p>${escapeHtml(item.verdict || item.observations || "No notes added.")}</p>
              </li>
            `,
          )
          .join("")}
      </ol>
    </div>
  `;
}

function renderEmptyProject(title, message) {
  shell(`
    <section class="empty-state">
      <p class="eyebrow">${escapeHtml(title)}</p>
      <h2>No project yet</h2>
      <p>${escapeHtml(message)}</p>
      <a class="button" href="#/new">Start a project</a>
    </section>
  `);
}

function bindConceptEditing() {
  document.querySelectorAll(".tag-remove").forEach((button) => {
    button.addEventListener("click", () => {
      removeConceptTerm(button.dataset.conceptKey, button.dataset.term);
    });
  });

  document.querySelectorAll(".term-form").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const term = formData.get("term").trim();

      if (!term) {
        return;
      }

      addConceptTerm(form.dataset.conceptKey, term);
    });
  });
}

function bindRegenerationControls() {
  document.querySelectorAll("#regenerate-strategy, #regenerate-from-concepts, #regenerate-banner").forEach((button) => {
    button.addEventListener("click", () => {
      regenerateProjectStrategy();
    });
  });
}

function addConceptTerm(conceptKey, term) {
  const project = getProject();

  if (!project) {
    return;
  }

  const concept = project.concepts.find((item) => item.key === conceptKey);

  if (!concept) {
    return;
  }

  const normalizedTerm = normalizeTerm(term);

  if (!normalizedTerm || concept.terms.some((item) => item.toLowerCase() === normalizedTerm.toLowerCase())) {
    return;
  }

  concept.terms = unique([...concept.terms, normalizedTerm]);
  concept.isFallback = false;
  trackAnalyticsEvent("concept_edit", {
    projectId: project.id,
    action: "added",
    conceptKey,
    conceptTitle: concept.title,
    term: normalizedTerm,
  });
  markProjectNeedsRegeneration(project, `Added "${term}" to ${concept.title}`);
  renderConcepts();
}

function removeConceptTerm(conceptKey, term) {
  const project = getProject();

  if (!project) {
    return;
  }

  const concept = project.concepts.find((item) => item.key === conceptKey);

  if (!concept) {
    return;
  }

  concept.terms = concept.terms.filter((item) => item !== term);
  concept.isFallback = false;
  trackAnalyticsEvent("concept_edit", {
    projectId: project.id,
    action: "removed",
    conceptKey,
    conceptTitle: concept.title,
    term,
  });
  markProjectNeedsRegeneration(project, `Removed "${term}" from ${concept.title}`);
  renderConcepts();
}

function markProjectNeedsRegeneration(project, label) {
  ensureProjectHistory(project);
  project.updatedAt = new Date().toISOString();
  project.needsRegeneration = true;
  project.strategy = {
    ...project.strategy,
    version: "Edited, not regenerated",
  };
  addHistoryEntry(project, {
    type: "Concept edit",
    label,
    strategyVersion: project.strategy.version,
    query: project.strategy.query,
  });
  saveProject(project);
}

function regenerateProjectStrategy() {
  const project = getProject();

  if (!project) {
    return;
  }

  ensureProjectHistory(project);
  project.updatedAt = new Date().toISOString();
  project.needsRegeneration = false;
  project.strategy = {
    ...buildBooleanStrategy(project.concepts, project.database),
    version: "Regenerated Draft",
  };
  trackAnalyticsEvent("strategy_regenerated", {
    projectId: project.id,
    database: project.database,
    qualityScore: project.strategy.quality.score,
    termCount: project.strategy.metrics.termCount,
    groupCount: project.strategy.metrics.groupCount,
  });
  addHistoryEntry(project, {
    type: "Regenerated strategy",
    label: "Rebuilt query from edited concepts",
    strategyVersion: project.strategy.version,
    query: project.strategy.query,
  });
  saveProject(project);

  if (getCurrentRoute() === "#/strategy") {
    renderStrategy();
    return;
  }

  window.location.hash = "#/strategy";
}

function renderCompletionSnapshot(project) {
  const currentStrategy = buildBooleanStrategy(project.concepts, project.database);
  const quality = currentStrategy.quality;

  return `
    <section class="completion-snapshot" aria-label="Current project status">
      <h2>Week 3 assessment ready</h2>
      <dl>
        <div><dt>Database</dt><dd>${escapeHtml(project.database)}</dd></div>
        <div><dt>Quality score</dt><dd>${quality.score}/100</dd></div>
        <div><dt>Checks passed</dt><dd>${quality.passedChecks}/${quality.applicableChecks}</dd></div>
        <div><dt>Recommendations</dt><dd>${currentStrategy.recommendations.length}</dd></div>
        <div><dt>Exports</dt><dd>PubMed, Scopus, PsycINFO</dd></div>
      </dl>
    </section>
  `;
}

function renderRegenerationBanner(project) {
  if (!project.needsRegeneration) {
    return "";
  }

  return `
    <section class="regen-banner" aria-live="polite">
      <div>
        <h3>Concept edits are not in the strategy yet</h3>
        <p>Regenerate when you are ready to rebuild the Boolean query from the edited concepts.</p>
      </div>
      <button class="button compact" id="regenerate-banner" type="button">Regenerate strategy</button>
    </section>
  `;
}

function renderValidationSummary(project) {
  const metrics = buildBooleanStrategy(project.concepts, project.database).metrics;
  const emptyRequiredConcepts = metrics.emptyRequiredConcepts || [];
  const fallbackConcepts = metrics.fallbackConcepts || [];

  if (!emptyRequiredConcepts.length && !fallbackConcepts.length) {
    return "";
  }

  return `
    <section class="validation-summary" aria-label="Concept validation">
      <h3>Review before export</h3>
      <ul>
        ${emptyRequiredConcepts.map((concept) => `<li>${escapeHtml(concept)} has no terms.</li>`).join("")}
        ${fallbackConcepts.map((concept) => `<li>${escapeHtml(concept)} is using fallback terms.</li>`).join("")}
      </ul>
    </section>
  `;
}

function renderQualityScore(project) {
  const quality = buildBooleanStrategy(project.concepts, project.database).quality;
  const tone = getQualityTone(quality.score);

  return `
    <section class="quality-summary quality-${tone}" aria-label="Search Quality Score">
      <div class="quality-score">
        <span class="quality-number">${quality.score}</span>
        <span>out of 100</span>
        ${renderScoreMeter(quality.score)}
      </div>
      <div class="quality-details">
        <p class="eyebrow">Search Quality Score</p>
        <h3>${escapeHtml(quality.rating)}</h3>
        <p>A first-pass estimate based on the structure of your current concepts and database syntax.</p>
        <ul class="quality-breakdown">
          ${quality.checks
            .map(
              (check) => `
                <li>
                  <span>${escapeHtml(check.label)}</span>
                  <strong>${check.applicable === false ? "Not needed" : `${check.earned}/${check.possible}`}</strong>
                </li>
              `,
            )
            .join("")}
        </ul>
      </div>
    </section>
  `;
}

function renderConceptQualitySnapshot(project) {
  const strategy = buildBooleanStrategy(project.concepts, project.database);
  const quality = strategy.quality;
  const reviewCount = quality.checks.filter((check) => check.status === "review").length;

  return `
    <section class="concept-quality-snapshot quality-${getQualityTone(quality.score)}" aria-label="Live quality snapshot">
      <div>
        <p class="eyebrow">Live quality snapshot</p>
        <div class="snapshot-score">
          <strong>${quality.score}</strong>
          <span>${escapeHtml(quality.rating)}</span>
        </div>
        ${renderScoreMeter(quality.score)}
      </div>
      <div class="snapshot-details">
        <strong>${quality.passedChecks} of ${quality.applicableChecks} checks passed</strong>
        <p>${reviewCount ? `${reviewCount} areas still need review.` : "Automated checks are ready for final database testing."}</p>
      </div>
      <a class="button secondary compact" href="#/strategy">View full assessment</a>
    </section>
  `;
}

function renderScoreMeter(score) {
  return `
    <div
      class="score-track"
      role="progressbar"
      aria-label="Search quality score"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow="${score}"
    >
      <span style="width: ${score}%"></span>
    </div>
  `;
}

function getQualityTone(score) {
  return score >= 80 ? "strong" : score >= 50 ? "developing" : "attention";
}

function renderQualityChecklist(project) {
  const quality = buildBooleanStrategy(project.concepts, project.database).quality;

  return `
    <section class="quality-checklist" aria-label="Search validation checklist">
      <div class="checklist-heading">
        <div>
          <p class="eyebrow">Validation checklist</p>
          <h3>${quality.passedChecks} of ${quality.applicableChecks} checks passed</h3>
        </div>
        <a class="button secondary compact" href="#/concepts">Edit concepts</a>
      </div>
      <ul>
        ${quality.checks
          .map(
            (check) => `
              <li class="checklist-item ${check.status}">
                <span class="check-status">${formatCheckStatus(check.status)}</span>
                <div>
                  <strong>${escapeHtml(check.label)}</strong>
                  <p>${escapeHtml(check.detail)}</p>
                  ${renderCheckItems(check.items)}
                </div>
              </li>
            `,
          )
          .join("")}
      </ul>
    </section>
  `;
}

function renderCheckItems(items) {
  if (!items?.length) {
    return "";
  }

  return `
    <ul class="check-detail-list">
      ${items
        .map(
          (item) => `
            <li class="${escapeAttr(item.status || "")}">
              <span>${escapeHtml(item.label || item.concept)}</span>
              <strong>${escapeHtml(formatCheckItemResult(item))}</strong>
            </li>
          `,
        )
        .join("")}
    </ul>
  `;
}

function formatCheckItemResult(item) {
  if (item.result) {
    return item.result;
  }

  if (item.status === "notApplicable") {
    return "Not needed";
  }

  return item.mappedTerms.length ? item.mappedTerms.join(", ") : "MeSH review needed";
}

function formatCheckStatus(status) {
  if (status === "pass") {
    return "Passed";
  }

  return status === "notApplicable" ? "Not needed" : "Review";
}

function renderRecommendations(project) {
  const recommendations = buildBooleanStrategy(project.concepts, project.database).recommendations;

  return `
    <section class="recommendations" aria-label="Improvement recommendations">
      <div class="recommendations-heading">
        <div>
          <p class="eyebrow">AI improvement recommendations</p>
          <h3>What to improve next</h3>
          <p>Prioritized from the validation evidence in your current strategy.</p>
        </div>
      </div>
      <ol>
        ${recommendations
          .map(
            (recommendation) => `
              <li>
                <span class="recommendation-rank">${recommendation.rank}</span>
                <div>
                  <span class="recommendation-priority ${recommendation.priority.toLowerCase().replaceAll(" ", "-")}">
                    ${escapeHtml(recommendation.priority)}
                  </span>
                  <h4>${escapeHtml(recommendation.title)}</h4>
                  <p>${escapeHtml(recommendation.detail)}</p>
                </div>
                <div class="recommendation-actions">
                  <a
                    class="button secondary compact recommendation-link"
                    data-recommendation-key="${escapeAttr(recommendation.key)}"
                    data-recommendation-title="${escapeAttr(recommendation.title)}"
                    href="${recommendation.action === "Edit concepts" ? "#/concepts" : "#/strategy"}"
                  >
                    ${escapeHtml(recommendation.action)}
                  </a>
                  <button
                    class="button secondary compact recommendation-decision"
                    type="button"
                    data-decision="accepted"
                    data-recommendation-key="${escapeAttr(recommendation.key)}"
                    data-recommendation-title="${escapeAttr(recommendation.title)}"
                  >Applied</button>
                  <button
                    class="button secondary compact recommendation-decision"
                    type="button"
                    data-decision="rejected"
                    data-recommendation-key="${escapeAttr(recommendation.key)}"
                    data-recommendation-title="${escapeAttr(recommendation.title)}"
                  >Rejected</button>
                </div>
              </li>
            `,
          )
          .join("")}
      </ol>
    </section>
  `;
}

function renderPubMedExport(project) {
  const pubMedExport = buildPubMedExport(project.concepts);

  return `
    <section class="export-panel" aria-label="PubMed export">
      <div class="export-panel-header">
        <div>
          <h3>PubMed export</h3>
          <p>Built from the current concept terms, using MeSH where mapped and text-word tags.</p>
        </div>
        <div class="export-panel-actions">
          <span>${pubMedExport.metrics.termCount} terms</span>
          <button class="button secondary compact" id="copy-pubmed" type="button">Copy</button>
          <button class="button secondary compact" id="download-pubmed" type="button">Download</button>
        </div>
      </div>
      <pre class="export-query">${escapeHtml(pubMedExport.query)}</pre>
    </section>
  `;
}

function renderScopusExport(project) {
  const scopusExport = buildScopusExport(project.concepts);

  return `
    <section class="export-panel" aria-label="Scopus export">
      <div class="export-panel-header">
        <div>
          <h3>Scopus export</h3>
          <p>Built from the current concept terms using Scopus title, abstract, and keyword fields.</p>
        </div>
        <div class="export-panel-actions">
          <span>${scopusExport.metrics.termCount} terms</span>
          <button class="button secondary compact" id="copy-scopus" type="button">Copy</button>
          <button class="button secondary compact" id="download-scopus" type="button">Download</button>
        </div>
      </div>
      <pre class="export-query">${escapeHtml(scopusExport.query)}</pre>
    </section>
  `;
}

function renderPsycINFOExport(project) {
  const psycINFOExport = buildPsycINFOExport(project.concepts);

  return `
    <section class="export-panel" aria-label="PsycINFO export">
      <div class="export-panel-header">
        <div>
          <h3>PsycINFO export</h3>
          <p>Built from the current concept terms using title and abstract field searches.</p>
        </div>
        <div class="export-panel-actions">
          <span>${psycINFOExport.metrics.termCount} terms</span>
          <button class="button secondary compact" id="copy-psycinfo" type="button">Copy</button>
          <button class="button secondary compact" id="download-psycinfo" type="button">Download</button>
        </div>
      </div>
      <pre class="export-query">${escapeHtml(psycINFOExport.query)}</pre>
    </section>
  `;
}

function ensureProjectHistory(project) {
  if (project.history?.length) {
    return;
  }

  project.history = [
    {
      id: `history-${Date.now()}-initial`,
      type: "Initial draft",
      label: "Generated first strategy",
      createdAt: project.createdAt || new Date().toISOString(),
      strategyVersion: project.strategy.version,
      query: project.strategy.query,
    },
  ];
}

function addHistoryEntry(project, entry) {
  ensureProjectHistory(project);
  project.history = [
    ...project.history,
    {
      id: `history-${Date.now()}-${project.history.length + 1}`,
      createdAt: new Date().toISOString(),
      ...entry,
    },
  ].slice(-8);
}

function renderVersionHistory(project) {
  const history = project.history || [];

  if (!history.length) {
    return "";
  }

  return `
    <section class="version-history" aria-label="Version history">
      <h3>Version history</h3>
      <ol>
        ${history
          .map(
            (entry) => `
              <li>
                <span class="history-type">${escapeHtml(entry.type)}</span>
                <span class="history-label">${escapeHtml(entry.label)}</span>
                <span class="history-meta">${escapeHtml(entry.strategyVersion)} · ${formatTime(entry.createdAt)}</span>
              </li>
            `,
          )
          .join("")}
      </ol>
    </section>
  `;
}

async function createProjectFromApi(payload) {
  if (window.location.protocol === "file:") {
    const error = new Error("The server is unavailable from a file preview.");
    error.code = "FILE_PREVIEW";
    throw error;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  let response;

  try {
    response = await fetch("/projects", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }

  const rawResult = await response.text();
  let result;

  try {
    result = rawResult ? JSON.parse(rawResult) : {};
  } catch {
    result = {};
  }

  if (!response.ok) {
    const error = new Error(result.error || "The server could not create the project.");
    error.code = "API_RESPONSE";
    error.status = response.status;
    throw error;
  }

  return result;
}

async function submitTestingFeedback(payload) {
  if (window.location.protocol === "file:") {
    const error = new Error("The server is unavailable from a file preview.");
    error.code = "FILE_PREVIEW";
    throw error;
  }

  const response = await fetch("/feedback", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(result.error || "Feedback could not be submitted.");
  }

  return result;
}

async function fetchTestingFeedback() {
  const response = await fetch("/feedback");
  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(result.error || "Feedback could not be loaded.");
  }

  return result.feedback || [];
}

function mergeFeedback(primary, secondary) {
  const feedbackById = new Map();

  [...primary, ...secondary].forEach((item) => {
    feedbackById.set(item.id || `${item.createdAt}-${item.topic}`, item);
  });

  return [...feedbackById.values()].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
}

function createLocalProject({ topic, database, reviewType }) {
  const concepts = extractConcepts(topic, reviewType);
  const strategy = buildBooleanStrategy(concepts, database);
  const createdAt = new Date().toISOString();

  return {
    id: `project-${Date.now()}`,
    topic,
    database,
    reviewType,
    createdAt,
    concepts,
    strategy,
    history: [
      {
        id: `history-${Date.now()}-initial`,
        type: "Initial draft",
        label: "Generated first strategy",
        createdAt,
        strategyVersion: strategy.version,
        query: strategy.query,
      },
    ],
  };
}

function extractConcepts(topic, reviewType) {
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

function buildBooleanStrategy(concepts, database = "PubMed") {
  const searchableConcepts = concepts.filter(
    (concept) => concept.terms.length && concept.key !== "comparison" && concept.key !== "studyType",
  );
  const queryGroups = searchableConcepts.map((concept) => formatConceptGroup(concept, database));
  const query = queryGroups.join("\nAND\n");
  const controlledVocabularyCoverage = buildControlledVocabularyCoverage(concepts, database);
  const booleanAnalysis = buildBooleanAnalysis(searchableConcepts, queryGroups, query);
  const metrics = {
    groupCount: searchableConcepts.length,
    termCount: searchableConcepts.reduce((count, concept) => count + concept.terms.length, 0),
    emptyRequiredConcepts: concepts
      .filter((concept) => ["population", "intervention", "outcome"].includes(concept.key) && !concept.terms.length)
      .map((concept) => concept.title),
    fallbackConcepts: concepts.filter((concept) => concept.isFallback && concept.terms.length).map((concept) => concept.title),
    hasControlledVocabulary: database === "PubMed" && query.includes("[Mesh]"),
    controlledVocabularyCoverage,
    booleanAnalysis,
    hasFieldTags: /\[(tiab|Mesh)\]|TITLE-ABS-KEY|TI\(|AB\(/.test(query),
  };
  const quality = buildSearchQuality(concepts, database, metrics);

  return {
    version: "Draft 1",
    database,
    includedConcepts: searchableConcepts.map((concept) => concept.title),
    metrics,
    quality,
    recommendations: buildImprovementRecommendations(concepts, database, metrics, quality),
    warnings: buildStrategyWarnings(concepts, database),
    query,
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

function buildSearchQuality(concepts, database, metrics) {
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
      earned: Math.round((strongRequired.length / 3) * 35),
      possible: 35,
      status: strongRequired.length === 3 ? "pass" : "review",
      detail: `${strongRequired.length} of 3 core concepts have specific terms.`,
    },
    {
      key: "synonymDepth",
      label: "Synonym depth",
      earned: Math.round(synonymRatio * 25),
      possible: 25,
      status: conceptsWithSynonyms.length === 3 ? "pass" : "review",
      detail: `${conceptsWithSynonyms.length} of 3 core concepts have at least two terms.`,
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

function buildImprovementRecommendations(concepts, database, metrics, quality) {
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

function buildPubMedExport(concepts) {
  const strategy = buildBooleanStrategy(concepts, "PubMed");

  return {
    database: "PubMed",
    label: "PubMed export",
    query: strategy.query,
    warnings: strategy.warnings,
    metrics: strategy.metrics,
  };
}

function buildScopusExport(concepts) {
  const strategy = buildBooleanStrategy(concepts, "Scopus");

  return {
    database: "Scopus",
    label: "Scopus export",
    query: strategy.query,
    warnings: strategy.warnings,
    metrics: strategy.metrics,
  };
}

function buildPsycINFOExport(concepts) {
  const strategy = buildBooleanStrategy(concepts, "PsycINFO");

  return {
    database: "PsycINFO",
    label: "PsycINFO export",
    query: strategy.query,
    warnings: strategy.warnings,
    metrics: strategy.metrics,
  };
}

function formatConceptGroup(concept, database) {
  return `(${unique(concept.terms.flatMap((term) => formatTerm(term, database))).join(" OR ")})`;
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
  const requiredConcepts = ["population", "intervention", "outcome"];

  requiredConcepts.forEach((key) => {
    if (!concepts.some((concept) => concept.key === key && concept.terms.length && !concept.isFallback)) {
      warnings.push(`${key} terms are weak or missing.`);
    }
  });

  if (database === "PubMed") {
    const hasMesh = concepts.some((concept) => concept.terms.some((term) => meshTerms.has(term.toLowerCase())));

    if (!hasMesh) {
      warnings.push("No mapped MeSH terms found yet; review controlled vocabulary manually.");
    }
  }

  return warnings;
}

function quoteTerm(term) {
  const escaped = term.replaceAll('"', '\\"');
  return /[\s-]/.test(escaped) ? `"${escaped}"` : escaped;
}

function normalizeTerm(term) {
  return String(term).trim().replace(/\s+/g, " ");
}

function getConceptValidationNote(concept) {
  if (!concept.terms.length && ["population", "intervention", "outcome"].includes(concept.key)) {
    return "Required concept has no terms.";
  }

  if (concept.isFallback && concept.terms.length) {
    return "Using fallback terms; review before export.";
  }

  return "";
}

function getProject() {
  try {
    const rawProject = localStorage.getItem(storageKey);
    const project = rawProject ? JSON.parse(rawProject) : null;

    if (project) {
      ensureProjectHistory(project);
    }

    return project;
  } catch {
    return null;
  }
}

function saveProject(project) {
  ensureProjectHistory(project);
  localStorage.setItem(storageKey, JSON.stringify(project));
}

function getTestingFeedback() {
  try {
    return JSON.parse(localStorage.getItem(feedbackStorageKey)) || [];
  } catch {
    return [];
  }
}

function saveTestingFeedback(feedback) {
  localStorage.setItem(feedbackStorageKey, JSON.stringify(feedback));
}

function getAnalyticsEvents() {
  try {
    return JSON.parse(localStorage.getItem(analyticsStorageKey)) || [];
  } catch {
    return [];
  }
}

function saveAnalyticsEvents(events) {
  localStorage.setItem(analyticsStorageKey, JSON.stringify(events.slice(-500)));
}

function trackAnalyticsEvent(type, detail = {}) {
  const event = {
    id: `event-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    type,
    createdAt: new Date().toISOString(),
    ...detail,
  };

  saveAnalyticsEvents([...getAnalyticsEvents(), event]);
}

function trackProjectCreated(project) {
  const strategy = buildBooleanStrategy(project.concepts, project.database);

  trackAnalyticsEvent("project_created", {
    projectId: project.id,
    database: project.database,
    reviewType: project.reviewType,
    extractionSource: project.extraction?.source || "local",
    extractionModel: project.extraction?.model || "",
    qualityScore: strategy.quality.score,
    termCount: strategy.metrics.termCount,
    groupCount: strategy.metrics.groupCount,
  });
}

function trackExportEvent(project, database, action) {
  trackAnalyticsEvent("export_used", {
    projectId: project.id,
    database,
    action,
    qualityScore: buildBooleanStrategy(project.concepts, project.database).quality.score,
  });
}

function bindRecommendationAnalytics(project) {
  document.querySelectorAll(".recommendation-link").forEach((link) => {
    link.addEventListener("click", () => {
      trackAnalyticsEvent("recommendation_opened", {
        projectId: project.id,
        database: project.database,
        recommendationKey: link.dataset.recommendationKey,
        recommendationTitle: link.dataset.recommendationTitle,
        qualityScore: buildBooleanStrategy(project.concepts, project.database).quality.score,
      });
    });
  });

  document.querySelectorAll(".recommendation-decision").forEach((button) => {
    button.addEventListener("click", () => {
      trackAnalyticsEvent("recommendation_decision", {
        projectId: project.id,
        database: project.database,
        decision: button.dataset.decision,
        recommendationKey: button.dataset.recommendationKey,
        recommendationTitle: button.dataset.recommendationTitle,
        qualityScore: buildBooleanStrategy(project.concepts, project.database).quality.score,
      });
      button.textContent = button.dataset.decision === "accepted" ? "Applied saved" : "Rejected saved";
    });
  });
}

function buildAnalyticsSummary(events) {
  const projectEvents = events.filter((event) => event.type === "project_created");
  const qualityScores = projectEvents.map((event) => Number(event.qualityScore)).filter(Number.isFinite);
  const recommendationEvents = events.filter((event) => event.type === "recommendation_decision");
  const exportEvents = events.filter((event) => event.type === "export_used");
  const editEvents = events.filter((event) => event.type === "concept_edit");

  return {
    projectCount: projectEvents.length,
    averageQualityScore: qualityScores.length
      ? Math.round(qualityScores.reduce((total, score) => total + score, 0) / qualityScores.length)
      : null,
    editCount: editEvents.length,
    exportCount: exportEvents.length,
    acceptedRecommendations: recommendationEvents.filter((event) => event.decision === "accepted").length,
    rejectedRecommendations: recommendationEvents.filter((event) => event.decision === "rejected").length,
    projectsByDatabase: countBy(projectEvents, (event) => event.database || "Unknown"),
    commonEdits: countBy(editEvents, (event) => `${event.action} ${event.conceptTitle || "concept"}`),
    exportUsage: countBy(exportEvents, (event) => `${event.database} ${event.action}`),
    recommendationDecisions: countBy(
      recommendationEvents,
      (event) => `${event.decision === "accepted" ? "Applied" : "Rejected"}: ${event.recommendationTitle || "Suggestion"}`,
    ),
  };
}

function countBy(items, getLabel) {
  const counts = new Map();

  items.forEach((item) => {
    const label = getLabel(item);
    counts.set(label, (counts.get(label) || 0) + 1);
  });

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 8)
    .map(([label, value]) => ({ label, value }));
}

function renderOptions(options, selected) {
  return options
    .map((option) => `<option ${option === selected ? "selected" : ""}>${escapeHtml(option)}</option>`)
    .join("");
}

function renderFormMessage(message, tone) {
  const target = document.querySelector("#form-message");
  target.className = `form-message ${tone}`;
  target.textContent = message;
}

function renderFeedbackMessage(message, tone) {
  const target = document.querySelector("#feedback-message");
  target.className = `form-message ${tone}`;
  target.textContent = message;
}

function setProjectFormBusy(form, isBusy) {
  const submitButton = form.querySelector("#create-project");
  form.setAttribute("aria-busy", String(isBusy));
  submitButton.disabled = isBusy;
  submitButton.textContent = isBusy ? "Creating project..." : "Create project";
}

function setFeedbackFormBusy(form, isBusy) {
  const submitButton = form.querySelector("#submit-feedback");
  form.setAttribute("aria-busy", String(isBusy));
  submitButton.disabled = isBusy;
  submitButton.textContent = isBusy ? "Submitting..." : "Submit feedback";
}

function renderProjectCreationError(error, form) {
  const target = document.querySelector("#form-message");
  const message = getFriendlyProjectError(error);
  target.className = "form-message error error-panel";
  target.innerHTML = `
    <strong>${escapeHtml(message.title)}</strong>
    <span>${escapeHtml(message.detail)} A local draft has been saved.</span>
    <div class="error-actions">
      <button class="button secondary compact" id="retry-project" type="button">Try again</button>
      <button class="button compact" id="continue-local" type="button">Continue locally</button>
    </div>
  `;

  target.querySelector("#retry-project").addEventListener("click", () => form.requestSubmit());
  target.querySelector("#continue-local").addEventListener("click", () => {
    window.location.hash = "#/concepts";
  });
}

function getFriendlyProjectError(error) {
  if (error.name === "AbortError") {
    return {
      title: "The request took longer than expected.",
      detail: "The server may still be busy. You can try again now or continue with the local version.",
    };
  }

  if (error.code === "FILE_PREVIEW") {
    return {
      title: "The app is open in preview mode.",
      detail: "Start the local server to use AI-assisted extraction, or continue with the local version.",
    };
  }

  if (error.code === "API_RESPONSE") {
    return {
      title: "The server could not create this project.",
      detail:
        error.status >= 500
          ? "The service had a temporary problem."
          : "Please review the topic and project settings.",
    };
  }

  return {
    title: "The server could not be reached.",
    detail: "Check that Research Copilot is running, then try again.",
  };
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(dateString));
}

function formatTime(dateString) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(dateString));
}

function formatExtraction(extraction) {
  if (!extraction) {
    return "Local";
  }

  if (extraction.source === "openai") {
    return extraction.model || "OpenAI";
  }

  return "Fallback";
}

function formatProjectExport(project) {
  const strategy = buildBooleanStrategy(project.concepts, project.database);
  const conceptLines = project.concepts.map(
    (concept) => `- ${concept.title}: ${concept.terms.join(", ") || "No terms"}`,
  );
  const checkLines = strategy.quality.checks.map(
    (check) =>
      `- ${check.label}: ${
        check.status === "notApplicable" ? "Not needed" : check.status === "pass" ? "Passed" : "Review"
      } - ${check.detail}`,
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
    `Extraction: ${formatExtraction(project.extraction)}`,
    `Created: ${formatDate(project.createdAt)}`,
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

function formatPubMedExport(project, pubMedExport) {
  return formatDatabaseExport(project, pubMedExport);
}

function formatDatabaseExport(project, exportResult) {
  return [
    `Research Copilot ${exportResult.database} Export`,
    "",
    `Topic: ${project.topic}`,
    `Review type: ${project.reviewType}`,
    `Source strategy version: ${project.strategy.version}`,
    `Export database: ${exportResult.database}`,
    "",
    `${exportResult.database} query:`,
    exportResult.query,
    "",
    "Review notes:",
    exportResult.warnings.length ? exportResult.warnings.map((warning) => `- ${warning}`).join("\n") : "None",
    "",
  ].join("\n");
}

function formatTestingFeedbackJson(feedback) {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      product: "Research Copilot",
      requestGuidance: "Limit each tester to 3 new AI-generated projects.",
      responseCount: feedback.length,
      feedback,
    },
    null,
    2,
  );
}

function formatTestingFeedbackMarkdown(feedback) {
  if (!feedback.length) {
    return "No Research Copilot user testing feedback saved yet.";
  }

  return [
    "# Research Copilot User Testing Feedback",
    "",
    `Exported: ${new Date().toISOString()}`,
    "Request guidance: Limit each tester to 3 new AI-generated projects.",
    "",
    ...feedback.flatMap((item, index) => [
      `## Response ${index + 1}`,
      `- Role: ${item.role}`,
      `- Database: ${item.database}`,
      `- Completion time: ${item.completionTime}`,
      `- Workflow clarity: ${item.workflowClarity}`,
      `- Strategy confidence: ${item.strategyConfidence}`,
      `- Quality score usefulness: ${item.qualityUsefulness}`,
      `- Topic: ${item.topic || "Not captured"}`,
      "",
      `Observations: ${item.observations || "Not captured"}`,
      "",
      `Missing features or concerns: ${item.missing || "Not captured"}`,
      "",
      `Would they use it: ${item.verdict || "Not captured"}`,
      "",
    ]),
  ].join("\n");
}

function formatAnalyticsExport(events) {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      product: "Research Copilot",
      scope: "Local browser MVP analytics",
      summary: buildAnalyticsSummary(events),
      events,
    },
    null,
    2,
  );
}

function formatEventType(type) {
  const labels = {
    project_created: "Project created",
    concept_edit: "Concept edited",
    strategy_regenerated: "Strategy regenerated",
    export_used: "Export used",
    recommendation_opened: "Recommendation opened",
    recommendation_decision: "Recommendation decision",
    feedback_saved: "Feedback saved",
  };

  return labels[type] || type;
}

function formatEventDetail(event) {
  if (event.type === "project_created") {
    return `${event.database || "Unknown database"} project, score ${event.qualityScore ?? "n/a"}/100`;
  }

  if (event.type === "concept_edit") {
    return `${event.action} "${event.term}" in ${event.conceptTitle}`;
  }

  if (event.type === "strategy_regenerated") {
    return `${event.database} strategy regenerated, score ${event.qualityScore ?? "n/a"}/100`;
  }

  if (event.type === "export_used") {
    return `${event.action} ${event.database}`;
  }

  if (event.type === "recommendation_decision") {
    return `${event.decision} "${event.recommendationTitle}"`;
  }

  if (event.type === "recommendation_opened") {
    return `Opened "${event.recommendationTitle}"`;
  }

  if (event.type === "feedback_saved") {
    return `${event.role} feedback, ${event.completionTime}`;
  }

  return "Tracked activity";
}

function downloadTextFile(filename, content) {
  const blob = new Blob([content], {
    type: "text/plain;charset=utf-8",
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

function renderStrategyNotes(strategy) {
  const includedConcepts = strategy.includedConcepts || [];
  const warnings = strategy.warnings || [];

  if (!includedConcepts.length && !warnings.length) {
    return "";
  }

  return `
    <div class="strategy-notes">
      ${
        includedConcepts.length
          ? `<h3>Included groups</h3><p>${includedConcepts.map(escapeHtml).join(", ")}</p>`
          : ""
      }
      ${
        warnings.length
          ? `<h3>Review notes</h3><ul>${warnings.map((warning) => `<li>${escapeHtml(warning)}</li>`).join("")}</ul>`
          : ""
      }
    </div>
  `;
}

function unique(items) {
  return [...new Set(items)];
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttr(value) {
  return escapeHtml(value);
}

function getCurrentRoute() {
  const hash = window.location.hash || "#/";
  return hash.split("?")[0];
}

function renderRoute() {
  const route = routes[getCurrentRoute()] || renderHome;
  route();
}

window.addEventListener("hashchange", renderRoute);
renderRoute();
