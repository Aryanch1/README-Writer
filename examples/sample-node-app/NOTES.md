# Sample 1 — pantry-timer (Node / TypeScript)

The `project/` folder is a small fixture Node CLI. `README.md` next to this note is the unedited output of:

```bash
node dist/src/cli.js examples/sample-node-app/project --out examples/sample-node-app/README.md
```

**Detected from real files**

- Name `pantry-timer`, version `1.0.0`, and the description, all from `package.json`
- TypeScript (a `tsconfig.json` exists) and Commander (a real dependency)
- Install / build / run / test commands from the `package.json` scripts and the lockfile
- CLI command name from the `bin` field and the library entry from `main`
- MIT license and the copyright holder from the `LICENSE` file
- Features: `src/` layout, a test suite, and the TypeScript config — each backed by a real file

**Marked TODO**

- Usage: always a TODO. The generator never invents a usage example; a human adds one from the real code.
