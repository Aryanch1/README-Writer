#!/usr/bin/env node
import * as fs from "fs";
import * as path from "path";
import { detectProject } from "./detect";
import { generateReadme } from "./generate";

function usage(): string {
  return [
    "readme-writer — generate an honest README draft from a project folder",
    "",
    "Usage:",
    "  readme-writer <project-folder> [--out <file>] [--facts]",
    "",
    "Options:",
    "  --out <file>   Write the README to <file> instead of stdout",
    "  --facts        Print the detected facts as JSON instead of a README",
    "  --help         Show this help",
  ].join("\n");
}

function main(argv: string[]): number {
  const args = argv.slice(2);
  if (args.includes("--help") || args.length === 0) {
    console.log(usage());
    return args.length === 0 ? 1 : 0;
  }
  const folder = args[0];
  if (!fs.existsSync(folder) || !fs.statSync(folder).isDirectory()) {
    console.error(`error: not a folder: ${folder}`);
    return 1;
  }
  const facts = detectProject(folder);
  if (args.includes("--facts")) {
    console.log(JSON.stringify(facts, null, 2));
    return 0;
  }
  const md = generateReadme(facts);
  const outIdx = args.indexOf("--out");
  if (outIdx >= 0 && args[outIdx + 1]) {
    const outPath = path.resolve(args[outIdx + 1]);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, md, "utf8");
    console.log(`wrote ${outPath} (${facts.fileCount} files scanned, project: ${facts.name ?? facts.folderName})`);
  } else {
    process.stdout.write(md);
  }
  return 0;
}

if (require.main === module) {
  process.exit(main(process.argv));
}
