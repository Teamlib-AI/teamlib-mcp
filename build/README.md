# Build and checks

Turns `shared/` into each platform's files (committed in `platforms/<platform>/`) and holds the checks CI runs on
every PR: the build check (committed files match the build), the tool-name check, the version checks, the release
tag check and the secrets check.

Only the expected behaviour exists so far: `test/*.spec.ts`, written as `it.fails`, with the flows in
[test/TESTING.md](test/TESTING.md). The step modules arrive in `src/` with the solution PRs.
