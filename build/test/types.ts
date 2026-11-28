// The contracts of the build steps that the solution PRs add to `build/src/`. The tests load each step by name
// (stepLoad.ts) and are checked against these types now. Flows: TESTING.md.

/** A platform with a folder in `platforms/`; only `claude` is built. */
export type Platform = 'claude' | 'codex' | 'cursor' | 'chatgpt' | 'gemini';

/** The phase in which a canonical tool ships (API surface plan, section 2). */
export type ToolPhase = 'mvp' | 'next' | 'later';

/** One tool of the canonical list, as mirrored in `shared/`. */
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
