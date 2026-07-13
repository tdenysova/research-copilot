import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { extractConceptsWithOpenAI } from "./openai-client.mjs";
import { createProject } from "./research-engine.mjs";

const root = fileURLToPath(new URL(".", import.meta.url));
const port = Number.parseInt(process.env.PORT || "8000", 10);
const host = process.env.HOST || "0.0.0.0";
const projects = new Map();

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
};

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host}`);

    if (url.pathname === "/health") {
      return sendJson(response, 200, { status: "ok" });
    }

    if (url.pathname === "/projects" && request.method === "POST") {
      return handleCreateProject(request, response);
    }

    const projectMatch = url.pathname.match(/^\/projects\/([^/]+)$/);
    if (projectMatch && request.method === "GET") {
      return handleGetProject(projectMatch[1], response);
    }

    if (request.method === "GET" || request.method === "HEAD") {
      return serveStatic(url.pathname, request, response);
    }

    sendJson(response, 405, { error: "Method not allowed" });
  } catch (error) {
    sendJson(response, 500, { error: "Internal server error", detail: error.message });
  }
});

server.listen(port, host, () => {
  console.log(`Research Copilot running at http://localhost:${port}`);
});

async function handleCreateProject(request, response) {
  const body = await readJson(request, response);

  if (!body) {
    return sendJson(response, 400, { error: "Request body must be valid JSON." });
  }

  const validationError = validateProjectRequest(body);

  if (validationError) {
    return sendJson(response, 400, { error: validationError });
  }

  const projectInput = {
    topic: body.topic.trim(),
    database: body.database || "PubMed",
    reviewType: body.reviewType || "Systematic review",
  };
  const project = await createProjectWithExtraction(projectInput);

  projects.set(project.id, project);
  sendJson(response, 201, project);
}

async function createProjectWithExtraction(projectInput) {
  try {
    const { concepts, model } = await extractConceptsWithOpenAI(projectInput);

    return createProject({
      ...projectInput,
      concepts,
      extraction: {
        source: "openai",
        model,
      },
    });
  } catch (error) {
    const reason = getSafeExtractionFailure(error);
    console.warn(`OpenAI extraction unavailable: ${reason}`);

    return createProject({
      ...projectInput,
      extraction: {
        source: "keyword-fallback",
        reason,
      },
    });
  }
}

function getSafeExtractionFailure(error) {
  const message = String(error.message || "").toLowerCase();

  if (message.includes("not set")) {
    return "The OpenAI API key is not available to the server.";
  }

  if (error.status === 401 || message.includes("api key") || message.includes("authentication")) {
    return "The OpenAI API key was rejected. Create a new key and try again.";
  }

  if (
    error.status === 429 ||
    message.includes("quota") ||
    message.includes("billing") ||
    message.includes("rate limit")
  ) {
    return "The OpenAI account has no available API quota or reached a rate limit.";
  }

  if (error.status === 404 || message.includes("model") || message.includes("does not exist")) {
    return "The configured OpenAI model is not available for this API account.";
  }

  if (message.includes("fetch failed") || message.includes("network")) {
    return "The server could not connect to OpenAI.";
  }

  return "OpenAI could not complete concept extraction.";
}

function handleGetProject(id, response) {
  const project = projects.get(id);

  if (!project) {
    return sendJson(response, 404, { error: "Project not found" });
  }

  sendJson(response, 200, project);
}

async function serveStatic(pathname, request, response) {
  const requestedPath = pathname === "/" ? "/index.html" : decodeURIComponent(pathname);
  const filePath = resolve(root, `.${normalize(requestedPath)}`);

  if (!filePath.startsWith(root)) {
    return sendText(response, 403, "Forbidden");
  }

  try {
    const fileStat = await stat(filePath);

    if (!fileStat.isFile()) {
      return sendText(response, 404, "Not found");
    }

    response.writeHead(200, {
      "Cache-Control": "no-store",
      "Content-Length": fileStat.size,
      "Content-Type": contentTypes[extname(filePath)] || "application/octet-stream",
    });

    if (request.method === "HEAD") {
      return response.end();
    }

    createReadStream(filePath).pipe(response);
  } catch {
    sendText(response, 404, "Not found");
  }
}

function validateProjectRequest(body) {
  if (!body || typeof body !== "object") {
    return "Request body must be a JSON object.";
  }

  if (typeof body.topic !== "string" || body.topic.trim().length < 12) {
    return "Topic must be at least 12 characters.";
  }

  if (body.database && typeof body.database !== "string") {
    return "Database must be a string.";
  }

  if (body.reviewType && typeof body.reviewType !== "string") {
    return "Review type must be a string.";
  }

  return null;
}

async function readJson(request) {
  const chunks = [];

  for await (const chunk of request) {
    chunks.push(chunk);
  }

  const rawBody = Buffer.concat(chunks).toString("utf8");

  try {
    return rawBody ? JSON.parse(rawBody) : {};
  } catch {
    return null;
  }
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
  });
  response.end(JSON.stringify(payload, null, 2));
}

function sendText(response, statusCode, message) {
  response.writeHead(statusCode, {
    "Content-Type": "text/plain; charset=utf-8",
  });
  response.end(message);
}
