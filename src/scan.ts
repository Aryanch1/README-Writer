import * as fs from "fs";
import * as path from "path";

const IGNORED = new Set([
  "node_modules", ".git", "dist", "build", ".next", "coverage",
  "__pycache__", ".venv", "venv", "target", ".idea", ".vscode",
]);

/** Recursively list files under root as forward-slash relative paths, sorted. */
export function listFiles(root: string, maxDepth = 4): string[] {
  const out: string[] = [];
  const walk = (dir: string, depth: number): void => {
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      if (IGNORED.has(e.name)) continue;
      const full = path.join(dir, e.name);
      const rel = path.relative(root, full).split(path.sep).join("/");
      if (e.isDirectory()) {
        if (depth < maxDepth) walk(full, depth + 1);
      } else if (e.isFile()) {
        out.push(rel);
      }
    }
  };
  walk(root, 1);
  return out.sort();
}

export function readText(root: string, rel: string): string | null {
  try {
    return fs.readFileSync(path.join(root, rel), "utf8");
  } catch {
    return null;
  }
}

export function hasFile(files: string[], rel: string): boolean {
  return files.includes(rel);
}

export function hasDir(files: string[], dir: string): boolean {
  return files.some((f) => f.startsWith(dir + "/"));
}

/** Top-two-level structure lines for the README tree section. */
export function structureLines(files: string[]): string[] {
  const seen = new Set<string>();
  const lines: string[] = [];
  for (const f of files) {
    const parts = f.split("/");
    const key = parts.length > 1 ? parts[0] + "/" : parts[0];
    if (!seen.has(key)) {
      seen.add(key);
      lines.push(key);
    }
    if (parts.length === 2) {
      const sub = parts[0] + "/" + parts[1];
      if (!seen.has(sub)) {
        seen.add(sub);
        lines.push("  " + parts[1] + (f.endsWith("/") ? "" : ""));
      }
    }
  }
  return lines;
}
