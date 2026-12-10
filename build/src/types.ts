// Shapes the build steps share. The tests hold the public contracts in ../test/types.ts; these match them.

/** The shared connector, read from `shared/connector.json`. */
export interface Connector {
  server: string;
  url: string;
  displayName: string;
  description: string;
  privacy: string;
}

/** What building one platform gives: the generated files by repo-relative path, and the roots the build owns. */
export interface PlatformBuild {
  /** Repo-relative paths of the files or folders the build owns, such as `platforms/claude/skills`. */
  generatedRoots: string[];
  /** Repo-relative path to file content. */
  files: Map<string, string>;
}

/** Placeholder name to the text it stands for, such as `connector.url`. */
export type TemplateValues = Record<string, string>;
