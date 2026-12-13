# Trial run ("train") — README Writer skill + CLI

Date: 2026-12-13. Trial target: the fixture project at `examples/sample-node-app/project/` (pantry-timer, a small Node/TypeScript CLI), run through the full SKILL.md workflow end to end.

## Steps run

1. Confirmed the folder is a project root: it contains `package.json`, `tsconfig.json`, `src/`, `test/`, and a `LICENSE` file.
2. Scanned with the CLI: `node dist/src/cli.js examples/sample-node-app/project --out examples/sample-node-app/README.md` — output: `wrote .../examples/sample-node-app/README.md (6 files scanned, project: pantry-timer)`.
3. Checked the detected facts with `--facts` (JSON) against the fixture's `package.json` by eye: name, version, description, Express-free stack (Commander + TypeScript), scripts, `bin` and `main` all matched the real files.
4. Honesty pass on the generated draft:
   - Badge check: `grep -c "shields.io|!["` on both generated example READMEs returned 0 and 0.
   - URL check: no `http://` or `https://` URL appears in either generated README, because neither fixture declares a repository or homepage.
   - TODO check: the Node example carries exactly 1 TODO (Usage, which is always a TODO); the Python example carries 2 (Usage, and Run commands, which its fixture genuinely lacks).
5. Full test suite: `npm test` — 19 tests, 19 passing, 0 failing. Typecheck: `npm run typecheck` — clean, no errors.

## Trial outcome

PASS. The workflow produced a complete README draft for the trial project in which every factual statement traces to a real file in the folder, the one undetectable section (Usage) is an explicit TODO, and no badge, link, or metric was invented. A second end-to-end run on the Python fixture (`examples/sample-python-lib/`) also passed the same checks.
