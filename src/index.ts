export { detectProject } from "./detect";
export { generateReadme } from "./generate";
export { listFiles } from "./scan";
export { ProjectFacts, TODO } from "./types";

import { detectProject } from "./detect";
import { generateReadme } from "./generate";

/** One-call helper: scan a folder and return the README draft. */
export function readmeFromFolder(root: string): string {
  return generateReadme(detectProject(root));
}
