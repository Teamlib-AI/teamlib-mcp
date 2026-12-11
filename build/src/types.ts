// Shapes the build steps share. The tests hold the public contracts in ../test/types.ts; these match them.

/** The shared connector, read from `shared/connector.json`. */
export interface Connector {
  server: string;
  url: string;
  /** The plain headers the plugins send, which name the plugin as the client so the server offers capture tools. */
  pluginHeaders: Record<string, string>;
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
export type ToolPhase = 'served' | 'mvp' | 'next' | 'later';

/** One tool of the canonical list, as mirrored in `shared/tools.json`. */
export interface CanonicalTool {
  name: string;
  phase: ToolPhase;
  /** The description's first sentence: when to call the tool. The server's own words once the tool is live. */
  when: string;
  /** Live tools only, as the server lists them in `tools/list`: its title, full description and schemas. */
  title?: string;
  description?: string;
  inputSchema?: JsonSchema;
  outputSchema?: JsonSchema;
  annotations?: Record<string, unknown>;
  /** Left out of tools/list; still run by its name through `exec_read_tool` or `exec_write_tool`. */
  hidden?: true;
  /** Served only to the plugin's connection (its client header): the capture tools. */
  pluginOnly?: true;
}

/** A JSON Schema as MCP's `tools/list` carries it; the root of a tool's schema is always an object. */
export interface JsonSchema {
  type: string;
  [keyword: string]: unknown;
}

/** One tool as Teamlib-AI/teamlib main's MCP server lists it in `tools/list`, every field kept as served. */
export interface ServedTool {
  name: string;
  title?: string;
  description: string;
  inputSchema: JsonSchema;
  outputSchema?: JsonSchema;
  annotations?: Record<string, unknown>;
  /** Left out of tools/list; still run by its name through `exec_read_tool` or `exec_write_tool`. */
  hidden?: true;
  /** Served only to the plugin's connection (its client header): the capture tools. */
  pluginOnly?: true;
  [field: string]: unknown;
}

/** What the sync step reads from Teamlib-AI/teamlib main's MCP server: its instructions and its `tools/list`. */
export interface ServedToolList {
  instructions: string;
  tools: ServedTool[];
}

/** A checkout of Teamlib-AI/teamlib with the MCP server's dependencies installed, and how to clean it up. */
export interface TeamlibCheckout {
  root: string;
  remove(): Promise<void>;
}

/** A tool named in a shared or platform text that the plugin may not use. */
export interface ToolNameProblem {
  /** Repo-relative path of the text. */
  file: string;
  tool: string;
  /**
   * `unknown`: not in the canonical list. `phase-not-reached`: in it, but after the phase the plugin targets.
   * `hidden-without-run`: a tool Teamlib does not list, named in a text that never names its runner.
   */
  problem: 'unknown' | 'phase-not-reached' | 'hidden-without-run';
}

/** A platform with a folder in `platforms/`. */
export type Platform =
  | 'claude'
  | 'codex'
  | 'codex-directory'
  | 'generic'
  | 'cursor'
  | 'chatgpt'
  | 'gemini';

/** One platform's side of a PR, as the version-bump check sees it. */
export interface PlatformChange {
  platform: Platform;
  /** Repo-relative paths the PR changes. */
  changedFiles: string[];
  versionBefore: string;
  versionAfter: string;
}

/** A platform whose built files a PR changes without a new version. */
export interface VersionBumpProblem {
  platform: Platform;
  problem: 'version-unchanged';
}

/** What a release tag such as `claude-v1.2.0` releases. */
export interface ReleaseTag {
  platform: Platform;
  version: string;
  /** Repo-relative path of the manifest that holds the platform's version. */
  manifestPath: string;
}

/** A release tag whose version is not the one in its platform's manifest. */
export interface ReleaseTagProblem {
  problem: 'version-mismatch';
  tagVersion: string;
  manifestVersion: string;
}

/** One part of a turn as a platform's capture hook sends it: the hook event and the capture tool's input. */
export interface CapturePart {
  event: string;
  input: Record<string, string>;
}

/** The capture contract in shared/capture.json: the capture tool, the tools it assumes, and each platform's hooks. */
export interface CaptureContract {
  status: string;
  tool: string;
  tools: Record<string, string>;
  searchKinds: string[];
  platforms: Record<string, { agentTool: string; parts: Record<string, CapturePart>; timeoutSeconds: number }>;
}

/** An agent host that gets the plugin pair built from the shared texts: a key of `hosts` in constants. */
export type Host = 'claude' | 'codex';

/** `shared/toolList.json`: the tools Teamlib lists, the one that finds the hidden rest and the two that run them. */
export interface ToolList {
  status: string;
  loaded: string[];
  find: string;
  /** The runner for a hidden tool that only reads (`readOnlyHint: true`). */
  runRead: string;
  /** The runner for a hidden tool that changes data. */
  runWrite: string;
  /** The hidden tool that takes an entry's facts after `write_entry`. */
  facts: string;
  /** Hidden tools the plugin names before the server serves them, each with what it takes. */
  hidden: Record<string, string>;
}
