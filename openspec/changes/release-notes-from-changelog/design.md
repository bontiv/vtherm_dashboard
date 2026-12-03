## Context

`release.yml` creates the Release with `gh release create --generate-notes`. The `publish` job only downloads the archive, and has no
checkout. `CHANGELOG.md` follows Keep a Changelog: one `## [<version>]` heading per version, with optional text before the first
`###` part.

## Goals / Non-Goals

**Goals:**
- Release text = changelog section of the version, then GitHub's generated notes (contributors).
- A missing or empty section stops the release before anything is built.

**Non-Goals:**
- Changing the format of `CHANGELOG.md`, or writing contributors in it.
- Updating the notes of an existing Release on a re-run (the re-run only replaces the archive).

## Decisions

1. **Both texts in one `gh release create`**: `--notes-file <section>` together with `--generate-notes`. GitHub puts the given text
   first and appends the generated notes. This is simpler than calling the notes API and merging by hand. Alternative rejected: a
   hand-written "Thanks to @a, @b" line, which needs an extra API call and a parser for the answer.
2. **A TypeScript script, `scripts/extract-changelog-notes.ts`**, as the other release scripts. It takes the tag from the
   environment variable `RELEASE_TAG` (never from the command line, like `validate-release-tag.ts`), reuses `parseTag`, and writes the
   section to the file named by `NOTES_FILE`. It exports a pure function `extractSection(changelog, version)` that the test covers.
3. **Heading match**: a line equal to `## [<version>]`, optionally followed by ` - <date>`. The version is compared as an exact string,
   so `0.3.0` never matches `0.3.0-beta1`. The section ends at the next line that starts with `## ` or at the end of the file. A link
   reference block at the end of the file (`[0.3.0]: https://...`) is not part of the section.
4. **Fail early**: the `validate` job runs the script after the tag check, so a missing section stops the run before the CI. The
   `publish` job runs it again on its own checkout to get the file. The two runs read the same commit.
5. **Checkout in `publish`**: `actions/checkout` with `persist-credentials: false`, at the pinned version of the other jobs. The
   job keeps `contents: write` as its only extra permission.
6. **The section of the Release is not wrapped**: no title is added, as the Release has its own title (the tag).

## Risks / Trade-offs

- A pre-release tag also needs a section. The changelog already has one for each beta (`[0.3.0-beta1]`), so this is the existing habit.
- `--notes-file` with `--generate-notes` depends on the behavior of `gh` and of the API. The test checks the flags in the workflow,
  and the first real release is the proof of the final text.
- A re-run does not refresh the notes. Fixing a text after the release is done by editing the Release by hand.
