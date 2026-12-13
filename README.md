# README Writer

A Claude skill package plus a TypeScript CLI that writes a complete GitHub README draft from a project folder. It scans the real files in the folder — manifests, build files, source tree, LICENSE, existing docs — writes what it finds as fact, and marks everything it cannot find as an explicit TODO. It never invents features, badges, links, or metrics.

## What it does

- **Skill (`SKILL.md`)** — a complete skill package: triggers (command style and plain words), a help trigger, inputs, an eight step workflow, an exact output format, and honesty rules.
- **CLI + library (`src/`)** — scans a folder and generates the draft mechanically:
  - Detects name, version, and description from `package.json`, `pyproject.toml`, or `pom.xml`
  - Detects languages and tech stack from real dependencies and build files (Node/TypeScript, Python, Java/Maven, Go, Rust signals)
  - Detects install, build, run, and test commands from package scripts and build files
  - Detects features only from files that exist (`src/`, tests, Dockerfile, CI workflows, examples, docs)
  - Reads the license name and copyright holder from the LICENSE file
  - Prints the real top level project structure
- **Honesty by construction** — no badges are ever generated; no URL is printed unless it was read verbatim from a project file; the Usage section is always a TODO, because a usage example must come from the real code, not from a generator.

## Architecture

```text
src/
  scan.ts      recursive file listing (skips node_modules, .git, dist, target, ...)
  detect.ts    folder -> ProjectFacts (manifests, stack, commands, license, features)
  generate.ts  ProjectFacts -> README markdown, TODO markers for anything undetected
  cli.ts       readme-writer <folder> [--out <file>] [--facts]
  index.ts     library entry: readmeFromFolder(root)
test/
  readme-writer.test.ts   19 tests over four fixture projects
  fixtures/               node-app, python-lib, java-app, empty-project
examples/
  sample-node-app/        fixture project + its generated README + notes
  sample-python-lib/      fixture project + its generated README + notes
SKILL.md                  the skill package
TRIAL.md                  the recorded end to end trial run
```

## Run the CLI

```bash
npm install
npm run build

# print a README draft for any project folder
node dist/src/cli.js <project-folder>

# write it to a file, or inspect the detected facts as JSON
node dist/src/cli.js <project-folder> --out <file>
node dist/src/cli.js <project-folder> --facts
```

As a library:

```ts
import { readmeFromFolder, detectProject } from "readme-writer";

const draft = readmeFromFolder("./some-project");
const facts = detectProject("./some-project"); // name, stack, commands, license, ...
```

## Use the skill

Trigger it with `/readme-writer <folder>`, or in plain words: "Write a README for this project folder". Ask `readme-writer help` to hear what it does without running it. The full workflow and output format are in `SKILL.md`.

## Demo

`npm run demo` regenerates both example READMEs. Real output from the 2026-12-13 build run:

```text
wrote .../examples/sample-node-app/README.md (6 files scanned, project: pantry-timer)
wrote .../examples/sample-python-lib/README.md (5 files scanned, project: weatherlib)
```

The generated drafts are committed under `examples/` next to a `NOTES.md` in each folder listing what was detected and what was marked TODO. The Node example carries exactly one TODO (Usage); the Python example carries two (Usage, and Run commands its fixture genuinely lacks). Neither contains a badge or a URL, because neither fixture declares one.

## Tests

```bash
npm test          # builds, then runs the suite with node:test
npm run typecheck # tsc --noEmit, strict mode
```

Real result from the 2026-12-13 build run: **19 tests, 19 passing, 0 failing**, covering detection (stack, scripts, license, entry points), generation (all sections present, TODO markers for missing info), and the honesty rules (no invented badges, no invented URLs, license named only when a LICENSE file exists). Typecheck passes clean. The trial run of the skill workflow itself is recorded in `TRIAL.md`.

Runtime dependencies: none. Dev dependencies are only TypeScript and `@types/node` from the official npm registry. (`npm audit` could not be completed in the build environment — the registry audit endpoint returned an error on repeated attempts; with zero runtime dependencies the shipped surface is the compiled `dist/` output only.)

## License

MIT License. Copyright (c) 2026 Aryanmouli Cherupalli. See `LICENSE` for the full text.

© 2026 Aryanmouli Cherupalli
