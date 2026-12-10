---
name: release
description: Publish a version of the dashboard and of its SDK `@vtherm/dashboard-sdk`. Use when the user asks to release, publish, tag or bump the version (for example "release 0.1.0-beta5", "make a release", "tag the version"), optionally after merging a branch into master. Archives the finished OpenSpec changes, bumps every version file, writes the section of the changelog, commits, tags, pushes, then follows the release workflow to the GitHub Release and npm.
license: MIT
metadata:
  version: "1.0"
---

Publish a version: bump, commit, tag, push, and follow `.github/workflows/release.yml` until the Release and the package exist.

The reference is [Releasing](../../../docs/contributing/releasing.md) and [Publishing](../../../docs/contributing/publishing.md).
This skill is the same procedure, in an order that can be followed step by step. When they differ, the workflow
(`.github/workflows/release.yml`) and `scripts/validate-release-tag.ts` are the source.

**Input**: the version, without `v` (for example `0.1.0-beta5` or `0.2.0`), and optionally a branch to merge into `master` first.
If the user gives no version, read the current one in `package.json`, propose the next one (the next beta for a beta, else the
next patch) and ask before going on.

**Authorization**: the user's request to release authorizes the OpenSpec archive commit, the release commit, the tag and the pushes of this procedure, for that version
only. Anything else (force push of `master`, deleting a Release or a version on npm) needs its own confirmation.

## Steps
1. **Archive the OpenSpec changes.** List the active changes: `ls openspec/changes` (ignore `archive`), or `openspec list`.
   - None: go to step 2.
   - Otherwise keep the ones that can be archived: all their tasks are done (`openspec status --change "<name>"`, or `tasks.md` fully
     checked). Leave the others alone and mention them in the report.
   - For each archivable change, run the skill `openspec-sync-specs` (delta specs into the main specs), then the skill
     `openspec-archive-change`. Do not ask the questions of those skills again when the answer is obvious: sync, then archive.
   - Commit the result: `git add -A openspec`, then `git commit -m "chore: archive openspec changes"` (no trailers). If nothing was
     archived, there is nothing to commit.

2. **Check the version.** `v<version>` must match the format of the tag: `v<major>.<minor>.<patch>`, an optional pre-release suffix
   (`-beta4`, `-rc.1`), no build metadata (`+...`), no leading zero. A version without suffix is stable, one with a suffix is a
   pre-release. Check that the tag does not exist yet: `git ls-remote --tags origin "v<version>"` prints nothing.

3. **Start from an up-to-date `master`.**
   - `git fetch origin`, then `git status`: the working tree must be clean. If it is not, stop and ask what to do with the changes.
   - With a branch to merge: `git checkout master`, `git merge --ff-only <branch>` (a fast-forward keeps the commits that the CI
     tested), then `git push origin master`. If the fast-forward is refused, stop and ask: the branch must be rebased first.
   - Without a branch: `git checkout master` and `git merge --ff-only origin/master`.
   - A stable tag must be on the history of `origin/master`. A pre-release tag may be on another branch, but its npm publication is
     then only a dry run: release from `master` unless the user asks otherwise.

4. **Bump the version, from `<old>` to `<version>`.** The same `version` in these five files (the list is `VERSION_FILES` in
   `scripts/validate-release-tag.ts`):
   - `custom_components/vtherm_dashboard/manifest.json`
   - `package.json`
   - `packages/sdk/package.json`
   - `frontend/package.json`
   - `examples/vtherm_sample_plugin/ui/package.json`, and in the same file the range of the dependency `@vtherm/dashboard-sdk`:
     `^<version>`.

   Also:
   - `package-lock.json`: the `version` of the root, of `packages[""]`, of `packages["frontend"]` and of `packages["packages/sdk"]`
     (four lines). Replace only `"version": "<old>"`; do not run `npm install`, which would change other lines.
   - `docs/contributing/publishing.md`: the range `^<version>` of the sample plugin in the table of the files.

   Check: `git grep -n "<old>" -- '*.json' docs/contributing/publishing.md` finds nothing (outside `node_modules`).

5. **Write the changelog.** In `CHANGELOG.md`, the content of `## [Unreleased]` becomes the section of the version:
   - Keep an empty `## [Unreleased]` at the top, then `## [<version>]` with one sentence (for example "The fourth beta.").
   - The parts are, in this order and only when they have content: `### Added`, `### Changed`, `### Fixed`, `### For contributors`,
     `### For plugin authors`.
   - `### For plugin authors` is always there: what changed in the SDK, the hooks, the placements or the command that lists the plugins,
     and what to change in a plugin, or "Nothing changes for plugins."
   - Read `git log --oneline v<previous>..HEAD` and complete the sections with what the commits changed and the changelog lacks, in the
     style of the earlier sections. The changelog is in English.

6. **Check before committing.** In the dev container (or with the same tools):
   - `RELEASE_TAG=v<version> node scripts/validate-release-tag.ts` passes: the format, the five versions, and `master`.
   - `npx vitest run scripts`: the tests of the release files.
   - `npm run check:docs`.

   Fix anything that fails before going on.

7. **Commit on a release branch and wait for its CI.** The rules of `master` and of the tags require the checks `python`, `frontend`
   and `checks` on the commit, and the tags cannot be deleted or moved. The CI and CodeQL run on every branch `release/**`, so the
   commit gets its checks and its code scanning results there, then reaches `master` unchanged by a fast-forward, without a pull
   request.
   - `git checkout -b release/<version>`, from the up-to-date `master` of step 3.
   - `git add -A` (only the files of steps 4 and 5 must be in `git status`), then `git commit -m "chore: release <version>"`. The
     message is exactly that, without trailers, as the earlier release commits.
   - `git push origin release/<version>`.
   - `gh run list --workflow ci.yml --branch release/<version> --limit 1 --json databaseId,status,conclusion,headSha` gives its run
     (it can take a few seconds to appear; `headSha` is `git rev-parse HEAD`), then `gh run watch <id> --exit-status` waits for it.
     It runs in the background when the tool allows it: do not poll in a loop. Every job must succeed.
   - If the CI fails: read `gh run view <id> --log-failed`, fix the cause in a new commit on the branch, push it, and wait for its CI
     again. Nothing is on `master` and no tag exists yet.

8. **Merge, tag and push.**
   - `git checkout master`, `git merge --ff-only release/<version>`, then `git push origin master`. The fast-forward keeps the commit
     that the CI tested, so the rules of `master` accept it. If the fast-forward is refused, `master` moved: `git fetch origin`,
     rebase the branch on `origin/master` (`git checkout release/<version>`, `git rebase origin/master`), push it with
     `git push --force-with-lease origin release/<version>` (allowed: only `master` and the tags are protected), wait for its CI again,
     and redo this step.
   - `git tag v<version>`: a lightweight tag, as the earlier ones, on that same commit, then `git push origin v<version>`. The tag
     starts `release.yml`.
   - `git push --delete origin release/<version>`, then `git branch -d release/<version>`.

9. **Follow the release.**
   - `gh run list --workflow release.yml --limit 3` gives the run of the tag (`headBranch` is the tag).
   - `gh run watch <id> --exit-status` waits for it. It runs in the background when the tool allows it: do not poll in a loop.
   - Then `gh run view <id> --json jobs --jq '.jobs[] | "\(.name): \(.conclusion)"'`: `validate`, `ci` (and its jobs), `package`,
     `publish` and `publish-npm` must succeed.
   - `gh release view v<version>`: the Release exists, marked pre-release when the version has a suffix, with `vtherm_dashboard.zip`.
   - `npm view @vtherm/dashboard-sdk dist-tags`: `next` is the version for a pre-release, `latest` for a stable one.
   - Report the CI run of step 7 too. The push on `master` starts a short CI (`python` and `frontend` only) and CodeQL; report them.

10. **Report**: the commit, the tag, each job, the link of the Release and the npm tag.

## When it fails
Read the log of the failed job: `gh run view <id> --log-failed`.

The rules of the repository forbid deleting or moving a tag `v*.*`, for everyone. A failed tag stays where it is.

- **A job fails for a reason outside the code** (a network error, a service of GitHub or npm down): rerun it on the same tag,
  `gh run rerun <id> --failed`.
- **`validate`, `ci` or `package` fails because of the code**: nothing was published, but the tag cannot be reused. Release the next
  version instead:
  - The next version is the next suffix for a pre-release (`0.4.0-beta5` becomes `0.4.0-beta6`, `-rc.1` becomes `-rc.2`), the next
    patch for a stable one (`0.3.1` becomes `0.3.2`). Ask the user to confirm it.
  - Fix the cause in its own commit on a new branch `release/<next>`, from `master`.
  - In `CHANGELOG.md`, rename the section `## [<version>]` to `## [<next>]`: the failed version was never published.
  - Go back to step 4 with `<next>`, on that branch.
- **`publish-npm` fails and the Release exists**: fix the cause, then rerun the job (`gh run rerun <id> --failed`). If the version is
  already on npm, the failure is harmless.
- **The Release must be redone**: rerun the workflow, which replaces the archive of the existing Release.
- Never delete a Release or unpublish a version from npm without the user's explicit confirmation.

## Guardrails
- One version for everything: the five files, the lock, the sample range and the tag always agree.
- Do not change anything else in the release commit. A fix found on the way goes into its own commit, before the release commit.
- Do not tag a commit whose CI is red, and do not force push `master` or a tag. Never try to delete or move a tag `v*.*`.
