// The contracts of the build steps that the solution PRs add to `build/src/`. The tests load each step by name
// (stepLoad.ts) and are checked against these types now. Flows: TESTING.md.

/** A platform with a folder in `platforms/`. */
export type Platform =
  | 'claude'
  | 'claude-capture'
  | 'codex'
  | 'codex-capture'
  | 'codex-directory'
  | 'generic'
  | 'cursor'
  | 'chatgpt'
  | 'gemini';

/** The phase in which a canonical tool ships (API surface plan, section 2). */
export type ToolPhase = 'served' | 'mvp' | 'next' | 'later';

/** One tool of the canonical list, as mirrored in `shared/`. */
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
  /** Left out of tools/list; still run by its name through `run_tool`. */
  hidden?: true;
}

/** A JSON Schema as MCP's `tools/list` carries it; the root of a tool's schema is always an object. */
export interface JsonSchema {
  type: string;
  [keyword: string]: unknown;
}

/** One tool as Teamlib-AI/teamlib main's MCP server lists it in `tools/list`. */
export interface ServedTool {
  name: string;
  title?: string;
  description: string;
  inputSchema: JsonSchema;
  outputSchema?: JsonSchema;
  annotations?: Record<string, unknown>;
  /** Left out of tools/list; still run by its name through `run_tool`. */
  hidden?: true;
}

/** What the sync step reads from Teamlib-AI/teamlib main's MCP server: its instructions and its `tools/list`. */
export interface ServedToolList {
  instructions: string;
  tools: ServedTool[];
}

/** A tool named in a shared or platform text that the plugin may not use. */
export interface ToolNameProblem {
  /** Repo-relative path of the text. */
  file: string;
  tool: string;
  /**
   * `unknown`: not in the canonical list. `phase-not-reached`: in it, but after the phase the plugin targets.
   * `hidden-without-run`: a tool Teamlib does not list, named in a text that never says `run_tool`.
   */
  problem: 'unknown' | 'phase-not-reached' | 'hidden-without-run';
}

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

/** Exit code and output of one `claude plugin validate --strict` run (claudeValidate.ts). */
export interface ClaudeValidateResult {
  exitCode: number;
  output: string;
}

/** The parts of the Claude marketplace file the tests read. */
export interface Marketplace {
  name: string;
  plugins: { name: string; source: string; version?: string }[];
}

/** `build/src/toolMirrorRead.ts` */
export interface ToolMirrorReadModule {
  /** Reads the canonical tool list mirrored in `shared/`. */
  toolMirrorRead(repoRoot: string): Promise<CanonicalTool[]>;
}

/** `build/src/toolMirrorBuild.ts` */
export interface ToolMirrorBuildModule {
  /**
   * Joins the plan's canonical list with what the server serves: a served tool keeps its canonical name and phase and
   * takes its description, schemas and when-to-call sentence from the server. Throws on a served tool that is not
   * canonical.
   */
  toolMirrorBuild(canonical: CanonicalTool[], served: ServedToolList): CanonicalTool[];
}

/** `build/src/toolNamesCheck.ts` */
export interface ToolNamesCheckModule {
  /** Every tool named in `shared/` and `platforms/` that is not canonical or not yet in the plugin's phase. */
  toolNamesCheck(repoRoot: string): Promise<ToolNameProblem[]>;
}

/** `build/src/buildCheck.ts` */
export interface BuildCheckModule {
  /** Builds every built platform from `shared/` and returns the committed files that differ, repo-relative. */
  buildCheck(repoRoot: string): Promise<string[]>;
}

/** `build/src/secretsFind.ts` */
export interface SecretsFindModule {
  /** Repo-relative paths of files a member installs that hold a secret: a token, key or `Authorization` header. */
  secretsFind(repoRoot: string): Promise<string[]>;
}

/** `build/src/versionSources.ts` */
export interface VersionSourcesModule {
  /** Every file that declares a version for the platform, repo-relative. */
  versionSources(repoRoot: string, platform: Platform): Promise<string[]>;
}

/** `build/src/versionBumpCheck.ts` */
export interface VersionBumpCheckModule {
  versionBumpCheck(change: PlatformChange): VersionBumpProblem[];
}

/** `build/src/releaseTagRead.ts` */
export interface ReleaseTagReadModule {
  /** What the tag releases, or null when it names no built platform. */
  releaseTagRead(tag: string): ReleaseTag | null;
}

/** `build/src/releaseTagCheck.ts` */
export interface ReleaseTagCheckModule {
  /** Null when the tag's version is the manifest's, else the mismatch. */
  releaseTagCheck(tag: string, manifestVersion: string): ReleaseTagProblem | null;
}

/** The Claude Code hook events the plugin uses in phase 2 (hooks reference). */
export type HookEvent = 'SessionStart' | 'UserPromptSubmit' | 'Stop' | 'SessionEnd';

/** What the plugin's hooks gave Claude for one event, as hookRun.ts reads their output. */
export interface HookResult {
  /** What the model gets: `additionalContext`, or plain stdout where it counts. */
  context: string | null;
  /** What the member sees: `systemMessage`. */
  notice: string | null;
  /** A Stop hook's ask to continue the turn: the `reason` of `decision: "block"`. */
  stopAsk: string | null;
}

/** One handler in the plugin's `hooks/hooks.json`, the fields the harness reads. */
export interface HookHandler {
  type: string;
  command?: string;
  args?: string[];
  server?: string;
  tool?: string;
  input?: Record<string, unknown>;
}

/** The plugin's `hooks/hooks.json`: event name to matcher groups. */
export interface HookConfig {
  hooks: Partial<Record<HookEvent, { matcher?: string; hooks: HookHandler[] }[]>>;
}

/** The parts of the Claude plugin manifest the checkpoint tests read. */
export interface PluginManifest {
  name: string;
  dependencies?: (string | { name: string })[];
  userConfig?: Record<string, { type: string; default?: unknown }>;
}

/** The capture contract in shared/capture.json, as far as the tests read it. */
export interface CaptureContract {
  tool: string;
  tools: {
    pause: string;
    resume: string;
    status: string;
    sessionList: string;
    sessionRead: string;
    sessionAnnotate: string;
    turnRead: string;
    link: string;
  };
  /** What each hidden capture tool takes, for the skills that run it through `run_tool`. */
  toolArguments: Record<string, string>;
  searchKinds: string[];
}

/** The split of Teamlib's tools in shared/toolList.json, as far as the tests read it. */
export interface ToolListSplit {
  loaded: string[];
  run: string;
  facts: string;
}

/** One call the Teamlib stand-in received: the tool's name and its arguments. */
export interface StandInCall {
  tool: string;
  arguments: Record<string, unknown>;
}
