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

/** The phase in which a canonical tool ships (API surface plan, section 2). */
export type ToolPhase = 'mvp' | 'next' | 'later';

/** One tool of the canonical list, as mirrored in `shared/tools.json`. */
export interface CanonicalTool {
  name: string;
  phase: ToolPhase;
  /** The description's first sentence: when to call the tool. */
  when: string;
}

/** A tool named in a shared or platform text that the plugin may not use. */
export interface ToolNameProblem {
  /** Repo-relative path of the text. */
  file: string;
  tool: string;
  /** `unknown`: not in the canonical list. `phase-not-reached`: in it, but after the phase the plugin targets. */
  problem: 'unknown' | 'phase-not-reached';
}
