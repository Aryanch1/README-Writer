import { test } from "node:test";
import assert from "node:assert/strict";
import * as path from "path";
import { detectProject } from "../src/detect";
import { generateReadme } from "../src/generate";
import { readmeFromFolder } from "../src/index";

// Tests run from dist/test/, so fixtures are resolved from the source tree root.
const fx = (name: string) => path.join(__dirname, "..", "..", "test", "fixtures", name);

test("detects Node project name, version and description from package.json", () => {
  const f = detectProject(fx("node-app"));
  assert.equal(f.name, "tiny-notes-api");
  assert.equal(f.version, "0.3.0");
  assert.equal(f.description, "A tiny notes API for local demos.");
});

test("detects TypeScript language and Express stack from real deps", () => {
  const f = detectProject(fx("node-app"));
  assert.ok(f.languages.includes("TypeScript"));
  assert.ok(f.stack.includes("Express"));
  assert.ok(f.stack.includes("Node.js"));
});

test("detects npm install, build, start and test commands from scripts", () => {
  const f = detectProject(fx("node-app"));
  assert.ok(f.installCommands.some((c) => c.startsWith("npm install")));
  assert.ok(f.buildCommands.includes("npm run build"));
  assert.ok(f.runCommands.includes("npm start"));
  assert.ok(f.testCommands.includes("npm test"));
});

test("detects MIT license and holder from the LICENSE file", () => {
  const f = detectProject(fx("node-app"));
  assert.equal(f.license, "MIT");
  assert.equal(f.licenseHolder, "Aryanmouli Cherupalli");
});

test("detects CLI bin and library entry points", () => {
  const f = detectProject(fx("node-app"));
  assert.ok(f.entryPoints.some((e) => e.includes("tiny-notes")));
  assert.ok(f.entryPoints.some((e) => e.includes("dist/index.js")));
});

test("detects features only from files that exist (src, tests, tsconfig)", () => {
  const f = detectProject(fx("node-app"));
  assert.ok(f.features.some((x) => x.includes("src/")));
  assert.ok(f.features.some((x) => x.toLowerCase().includes("test suite")));
  assert.ok(!f.features.some((x) => x.includes("Dockerfile")));
});

test("detects Python stack: Flask, pytest and Requests from requirements.txt", () => {
  const f = detectProject(fx("python-lib"));
  assert.ok(f.languages.includes("Python"));
  assert.ok(f.stack.includes("Flask"));
  assert.ok(f.stack.includes("pytest"));
  assert.ok(f.testCommands.includes("pytest"));
  assert.ok(f.installCommands.includes("pip install -r requirements.txt"));
});

test("detects Python project name and description from pyproject.toml", () => {
  const f = detectProject(fx("python-lib"));
  assert.equal(f.name, "weatherlib");
  assert.equal(f.description, "Small helpers for weather text.");
});

test("detects Java, Spring Boot and Maven commands from pom.xml", () => {
  const f = detectProject(fx("java-app"));
  assert.equal(f.name, "task-api");
  assert.ok(f.languages.includes("Java"));
  assert.ok(f.stack.includes("Spring Boot"));
  assert.ok(f.testCommands.includes("mvn test"));
});

test("empty project: name, description and license stay null (nothing invented)", () => {
  const f = detectProject(fx("empty-project"));
  assert.equal(f.name, null);
  assert.equal(f.description, null);
  assert.equal(f.license, null);
  assert.equal(f.features.length, 0);
});

test("generated README has all core sections", () => {
  const md = generateReadme(detectProject(fx("node-app")));
  for (const h of ["## Features", "## Tech Stack", "## Getting Started", "## Tests", "## Project Structure", "## Usage", "## License"]) {
    assert.ok(md.includes(h), `missing section ${h}`);
  }
  assert.ok(md.startsWith("# tiny-notes-api"));
});

test("generated README uses the real description, not a placeholder, when one exists", () => {
  const md = generateReadme(detectProject(fx("node-app")));
  assert.ok(md.includes("A tiny notes API for local demos."));
});

test("missing info becomes explicit TODO markers, never invented text", () => {
  const md = generateReadme(detectProject(fx("empty-project")));
  const todos = (md.match(/<!-- TODO:/g) ?? []).length;
  assert.ok(todos >= 4, `expected at least 4 TODO markers, got ${todos}`);
});

test("usage section is always a TODO: usage examples are never invented", () => {
  const md = generateReadme(detectProject(fx("node-app")));
  const usage = md.split("## Usage")[1].split("## License")[0];
  assert.ok(usage.includes("<!-- TODO:"));
});

test("honesty: no badges are ever generated", () => {
  for (const name of ["node-app", "python-lib", "java-app", "empty-project"]) {
    const md = generateReadme(detectProject(fx(name)));
    assert.ok(!md.includes("shields.io"), `${name}: badge URL found`);
    assert.ok(!md.includes("!["), `${name}: image/badge markdown found`);
  }
});

test("honesty: no URLs appear when the project declares none", () => {
  const md = generateReadme(detectProject(fx("node-app")));
  assert.ok(!/https?:\/\//.test(md), "unexpected URL in generated README");
});

test("honesty: license section names MIT only because a LICENSE file exists", () => {
  const withLic = generateReadme(detectProject(fx("node-app")));
  assert.ok(withLic.includes("Licensed under the MIT License"));
  const without = generateReadme(detectProject(fx("python-lib")));
  assert.ok(without.includes("<!-- TODO: add a LICENSE file"));
});

test("structure section lists real top-level entries", () => {
  const md = generateReadme(detectProject(fx("node-app")));
  assert.ok(md.includes("package.json"));
  assert.ok(md.includes("src/"));
});

test("readmeFromFolder end-to-end returns a complete draft", () => {
  const md = readmeFromFolder(fx("python-lib"));
  assert.ok(md.startsWith("# weatherlib"));
  assert.ok(md.includes("pip install -r requirements.txt"));
});
