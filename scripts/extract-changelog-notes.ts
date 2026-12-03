/**
 * Extract the section of a version from `CHANGELOG.md`, to be the start of the text of its GitHub Release.
 *
 * GitHub appends its own generated notes (the merged pull requests, their authors and the new contributors) after this text. The tag
 * comes from the environment variable `RELEASE_TAG`, never from the command line, so that it is not interpolated in a shell. The section
 * is written in the file named by `NOTES_FILE` when this variable is set. The script fails when the section is missing or empty, so
 * that a release without a changelog is refused before anything is built.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { parseTag } from "./validate-release-tag.ts";

/** A title of version: `## [0.3.0]`, optionally followed by a date such as ` - 2026-12-03`. */
const VERSION_TITLE = /^## \[([^\]]+)\](?:\s+-\s+\S.*)?\s*$/;

/**
 * Take the section of a version in a changelog.
 *
 * The section goes from the line after its title to the line before the next title of version, or to the end of the file. The links
 * of reference at the end of the file (`[0.3.0]: https://...`) are not part of it. The version is compared as a whole, so `0.3.0` never
 * matches `0.3.0-beta1`.
 *
 * @param changelog - The content of `CHANGELOG.md`.
 * @param version - The version, without the prefix `v`.
 * @returns The section, without its title and without the empty lines around it.
 * @throws Error - The section does not exist, or it is empty.
 */
export function extractSection(changelog: string, version: string): string {
  const lines = changelog.split(/\r?\n/);
  const start = lines.findIndex((line) => VERSION_TITLE.exec(line)?.[1] === version);
  if (start === -1) {
    throw new Error(`CHANGELOG.md has no section "## [${version}]". Write the section of the version before the release.`);
  }
  let end = lines.length;
  for (let index = start + 1; index < lines.length; index += 1) {
    if (VERSION_TITLE.test(lines[index] ?? "") || /^\[[^\]]+\]:\s/.test(lines[index] ?? "")) {
      end = index;
      break;
    }
  }
  const section = lines.slice(start + 1, end).join("\n").trim();
  if (section === "") {
    throw new Error(`The section "## [${version}]" of CHANGELOG.md is empty. Write what changed in this version.`);
  }
  return section;
}

function main(): number {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const path = `${root}CHANGELOG.md`;
  try {
    const { version } = parseTag(process.env["RELEASE_TAG"] ?? "");
    if (!existsSync(path)) {
      throw new Error("CHANGELOG.md does not exist.");
    }
    const section = extractSection(readFileSync(path, "utf8"), version);
    const notesFile = process.env["NOTES_FILE"];
    if (notesFile !== undefined && notesFile !== "") {
      writeFileSync(notesFile, `${section}\n`);
    }
    console.log(`The changelog has a section for ${version} (${section.split("\n").length} lines).`);
    return 0;
  } catch (error) {
    console.error((error as Error).message);
    return 1;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(main());
}
