import * as path from "path";
import { ProjectFacts } from "./types";
import { listFiles, readText, hasFile, hasDir, structureLines } from "./scan";

const DEP_STACK: Record<string, string> = {
  react: "React", "react-dom": "React", express: "Express", fastify: "Fastify",
  "@nestjs/core": "NestJS", next: "Next.js", vue: "Vue", svelte: "Svelte",
  typescript: "TypeScript", vitest: "Vitest", jest: "Jest",
  prisma: "Prisma", "@prisma/client": "Prisma", mongoose: "MongoDB (Mongoose)",
  pg: "PostgreSQL", redis: "Redis", "socket.io": "Socket.IO",
  commander: "Commander (CLI)", yargs: "Yargs (CLI)",
};

function uniq(xs: string[]): string[] {
  return [...new Set(xs)];
}

export function detectProject(root: string): ProjectFacts {
  const files = listFiles(root);
  const folderName = path.basename(path.resolve(root));
  const facts: ProjectFacts = {
    root, folderName,
    name: null, description: null, version: null,
    license: null, licenseHolder: null,
    repositoryUrl: null, homepageUrl: null,
    languages: [], stack: [], features: [],
    installCommands: [], runCommands: [], testCommands: [], buildCommands: [],
    entryPoints: [], structure: structureLines(files),
    hasExistingReadme: hasFile(files, "README.md") || hasFile(files, "readme.md"),
    fileCount: files.length,
  };

  // ---- Node / TypeScript ----
  const pkgRaw = readText(root, "package.json");
  if (pkgRaw) {
    facts.languages.push(hasFile(files, "tsconfig.json") ? "TypeScript" : "JavaScript");
    facts.stack.push("Node.js");
    try {
      const pkg = JSON.parse(pkgRaw) as Record<string, any>;
      if (typeof pkg.name === "string") facts.name = pkg.name;
      if (typeof pkg.description === "string" && pkg.description.trim()) facts.description = pkg.description.trim();
      if (typeof pkg.version === "string") facts.version = pkg.version;
      if (typeof pkg.license === "string") facts.license = pkg.license;
      const repo = typeof pkg.repository === "string" ? pkg.repository : pkg.repository?.url;
      if (typeof repo === "string" && repo.startsWith("http")) facts.repositoryUrl = repo.replace(/^git\+/, "").replace(/\.git$/, "");
      if (typeof pkg.homepage === "string" && pkg.homepage.startsWith("http")) facts.homepageUrl = pkg.homepage;
      const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
      for (const d of Object.keys(deps)) if (DEP_STACK[d]) facts.stack.push(DEP_STACK[d]);
      facts.installCommands.push(hasFile(files, "package-lock.json") ? "npm install" : "npm install  # no lockfile detected");
      const scripts = (pkg.scripts ?? {}) as Record<string, string>;
      for (const [k, v] of Object.entries(scripts)) {
        if (k === "test") facts.testCommands.push("npm test");
        else if (k === "build") facts.buildCommands.push("npm run build");
        else if (k === "start") facts.runCommands.push("npm start");
        else if (k === "dev") facts.runCommands.push("npm run dev");
        else if (k === "demo") facts.runCommands.push("npm run demo");
        void v;
      }
      if (pkg.bin) {
        const bins = typeof pkg.bin === "string" ? [pkg.name ?? "cli"] : Object.keys(pkg.bin);
        for (const b of bins) facts.entryPoints.push(`CLI command: \`${b}\``);
      }
      if (typeof pkg.main === "string") facts.entryPoints.push(`Library entry: \`${pkg.main}\``);
    } catch { /* malformed package.json: leave fields null, they become TODOs */ }
  }

  // ---- Python ----
  const req = readText(root, "requirements.txt");
  const pyproject = readText(root, "pyproject.toml");
  const setupPy = readText(root, "setup.py");
  if (req || pyproject || setupPy || files.some((f) => f.endsWith(".py"))) {
    facts.languages.push("Python");
    if (req) {
      for (const line of req.split("\n")) {
        const name = line.trim().split(/[=<>~[]/)[0].toLowerCase();
        if (name === "flask") facts.stack.push("Flask");
        if (name === "fastapi") facts.stack.push("FastAPI");
        if (name === "django") facts.stack.push("Django");
        if (name === "pytest") facts.stack.push("pytest");
        if (name === "requests") facts.stack.push("Requests");
      }
      facts.installCommands.push("pip install -r requirements.txt");
      if (req.toLowerCase().includes("pytest")) facts.testCommands.push("pytest");
    }
    if (pyproject) {
      const nameM = pyproject.match(/^name\s*=\s*"([^"]+)"/m);
      if (nameM && !facts.name) facts.name = nameM[1];
      const descM = pyproject.match(/^description\s*=\s*"([^"]+)"/m);
      if (descM && !facts.description) facts.description = descM[1];
      if (!req) facts.installCommands.push("pip install .");
    }
  }

  // ---- Java / Maven ----
  const pom = readText(root, "pom.xml");
  if (pom) {
    facts.languages.push("Java");
    const art = pom.match(/<artifactId>([^<]+)<\/artifactId>/);
    if (art && !facts.name) facts.name = art[1];
    if (pom.includes("spring-boot")) facts.stack.push("Spring Boot");
    if (pom.includes("junit")) facts.stack.push("JUnit");
    facts.stack.push("Maven");
    facts.installCommands.push(hasFile(files, "mvnw") ? "./mvnw install" : "mvn install");
    facts.testCommands.push(hasFile(files, "mvnw") ? "./mvnw test" : "mvn test");
    facts.buildCommands.push(hasFile(files, "mvnw") ? "./mvnw package" : "mvn package");
  }

  // ---- Go / Rust ----
  if (hasFile(files, "go.mod")) { facts.languages.push("Go"); facts.installCommands.push("go mod download"); facts.testCommands.push("go test ./..."); facts.buildCommands.push("go build ./..."); }
  if (hasFile(files, "Cargo.toml")) { facts.languages.push("Rust"); facts.stack.push("Cargo"); facts.testCommands.push("cargo test"); facts.buildCommands.push("cargo build"); }

  // ---- License file ----
  const licText = readText(root, "LICENSE") ?? readText(root, "LICENSE.md") ?? readText(root, "LICENSE.txt");
  if (licText) {
    if (/MIT License/i.test(licText)) facts.license = facts.license ?? "MIT";
    else if (/Apache License/i.test(licText)) facts.license = facts.license ?? "Apache-2.0";
    const holder = licText.match(/Copyright \(c\)\s+\d{4}\s+(.+)/);
    if (holder) facts.licenseHolder = holder[1].trim();
  }

  // ---- Features, strictly from file presence ----
  const feat = (cond: boolean, text: string) => { if (cond) facts.features.push(text); };
  feat(hasDir(files, "src"), "Source code organised under `src/`");
  feat(hasDir(files, "test") || hasDir(files, "tests") || files.some((f) => /\.test\.[tj]s$/.test(f) || f.startsWith("test_") || f.endsWith("_test.py")), "Automated test suite included");
  feat(hasFile(files, "Dockerfile"), "Docker support (`Dockerfile` included)");
  feat(files.some((f) => f.startsWith(".github/workflows/")), "GitHub Actions CI workflows included");
  feat(hasFile(files, "tsconfig.json"), "TypeScript configuration (`tsconfig.json`) with strict mode settings as committed");
  feat(hasFile(files, ".env.example"), "Environment template (`.env.example`) included");
  feat(hasDir(files, "examples"), "Worked examples under `examples/`");
  feat(hasDir(files, "docs"), "Additional documentation under `docs/`");
  feat(hasFile(files, "SKILL.md"), "Ships as a Claude skill package (`SKILL.md` included)");
  feat(files.some((f) => /\.(png|jpg|jpeg|svg)$/i.test(f)), "Image assets included in the repository");

  facts.languages = uniq(facts.languages);
  facts.stack = uniq(facts.stack);
  facts.features = uniq(facts.features);
  if (!facts.name) facts.name = null;
  return facts;
}
