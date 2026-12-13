---
name: readme-writer
description: Writes a complete GitHub README draft from a project folder by scanning the real files in it (package.json, pom.xml, requirements.txt, pyproject.toml, source tree, LICENSE, existing docs). Detected facts are written as facts; anything not detected becomes an explicit TODO placeholder. Never invents features, badges, links, or metrics.
author: Aryanmouli Cherupalli
---

# README Writer

Author: Aryanmouli Cherupalli

Writes a complete GitHub README draft from a project folder. The folder is the only source of truth: the skill scans what is actually there, writes what it finds, and marks everything it cannot find as a TODO for the human to fill in.

## How to trigger this skill

Use either trigger style. Both do exactly the same job.

**Command style**

- `/readme-writer`
- `/readme-writer <path to project folder>`
- `/readme-writer` followed by the project folder path

**Plain-words style** — say any of these, or anything that clearly means the same thing:

- "Write a README for this project folder"
- "Generate a README from my project"
- "Use README Writer on this repo"
- "Draft the README for the project in this folder"

**Help style** — say any of these to hear what this skill does, without running it:

- `/readme-writer help`
- "readme-writer help"
- "What does /readme-writer do?"
- "Explain the README Writer skill"

When the help style is used, describe this skill in three to five plain lines — what it takes in, what it gives back, and its main honesty rule — and stop. Do not run the workflow.

If the user triggers the skill but does not say which folder, ask for the folder path in one short message and wait. Never guess a folder and never scan the whole home directory.

## What you give it

- **Required:** the path to one project folder (a local checkout or repo root).
- **Optional:** where to write the result (default: print the draft in chat and, if the user agrees, save it as `README.md` in that folder or a path they name).
- **Optional:** facts the user states in chat that are not in the folder (for example the intended audience). Stated facts may be used and are labelled as user-provided in the working notes, never presented as detected.

## Workflow

1. **Confirm the folder.** Check the path exists and is a project root (it contains source files or a build/package file). If it looks like the wrong folder, say so and stop.
2. **Scan the folder.** List the files, skipping `node_modules`, `.git`, `dist`, `build`, `target`, `coverage`, and virtualenv folders. Note the total file count.
3. **Read the manifest files that exist:** `package.json`, `pom.xml`, `build.gradle`, `requirements.txt`, `pyproject.toml`, `setup.py`, `go.mod`, `Cargo.toml`, `Makefile`, `Dockerfile`, `LICENSE`, `.github/workflows/`, and any existing `README.md` or docs.
4. **Detect, do not assume:**
   - Name, version, and description from the manifest files.
   - Languages and tech stack from the manifest files and file extensions actually present.
   - Install, build, run, and test commands from package scripts, build files, or a Makefile.
   - Entry points from `bin`/`main` fields or the real source layout.
   - Features only from signals in the files (a `src/` tree, a test folder, a Dockerfile, CI workflows, an examples folder). A feature with no file behind it is not written.
   - License name and copyright holder from the LICENSE file or the manifest license field.
5. **Generate the draft** in the exact output format below. Every section that could not be filled from detected facts gets a `<!-- TODO: ... -->` marker saying exactly what is missing.
6. **Run the honesty pass** (see Honesty rules) over the finished draft before showing it.
7. **Present the draft** plus a short detected-vs-TODO summary: what was found in the folder, and what the human still needs to fill in.
8. **Save only where the user said.** Never overwrite an existing `README.md` without asking first; if one exists, offer the draft as a replacement or a separate file.

The companion CLI in this repo does steps 2 to 6 mechanically: `node dist/src/cli.js <folder> [--out <file>] [--facts]`. When the CLI is available, prefer it for the scan and first draft, then do the honesty pass yourself.

## Exact output format

The draft always has these sections, in this order:

```markdown
# <project name, or the folder name if no name was detected>

<description from the manifest, or a TODO marker>

## Features

- <one bullet per feature detected from a real file>
(or a TODO marker if no feature signals were detected)

## Tech Stack

- Language: <detected languages>
- <one bullet per detected stack item>
- Version: <version, only if detected>

## Getting Started

### Install
<detected install commands in a bash code block, or a TODO marker>

### Build
<only present when build commands were detected>

### Run
<detected run commands in a bash code block, or a TODO marker>
<entry points, only if detected>

## Tests

<detected test commands in a bash code block, or a TODO marker>

## Project Structure

<the real top-level structure of the folder, in a text code block>

## Usage

<!-- TODO: a usage example is never invented; the human adds one from the real code -->

## License

<license name and holder, only if a LICENSE file or license field was detected;
otherwise a TODO marker>

---
_Draft generated by scanning this project folder (<N> files scanned). Every statement
above comes from a file in the folder; anything not detected is marked TODO._
```

After the draft, a short summary in chat:

- **Detected:** the name, stack, commands, and license that were found.
- **TODO for you:** each TODO marker in the draft, listed in plain words.

## Honesty rules

- Never invent a feature, badge, link, screenshot, metric, download count, or user claim. If it is not in the folder (or stated by the user and labelled as such), it does not go in as fact.
- Never generate badge images or badge URLs, and never add a repository, homepage, or demo URL that was not read verbatim from a project file.
- Undetected information is always an explicit `<!-- TODO: ... -->` marker, never a plausible-sounding guess and never a silently dropped section.
- The Usage section is always a TODO unless the folder contains a real example to quote (an `examples/` file or a usage block in existing docs); quote it, do not paraphrase a new one into existence.
- If an existing README makes claims the files do not support, flag the mismatch in the summary instead of repeating the claim.
- The skill writes drafts. It never publishes, pushes, or posts anything on its own.
