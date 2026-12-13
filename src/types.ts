export interface ProjectFacts {
  root: string;
  folderName: string;
  name: string | null;
  description: string | null;
  version: string | null;
  license: string | null;
  licenseHolder: string | null;
  repositoryUrl: string | null;
  homepageUrl: string | null;
  languages: string[];
  stack: string[];
  features: string[];
  installCommands: string[];
  runCommands: string[];
  testCommands: string[];
  buildCommands: string[];
  entryPoints: string[];
  structure: string[];
  hasExistingReadme: boolean;
  fileCount: number;
}

export const TODO = (what: string): string => `<!-- TODO: ${what} -->`;
