import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { extractSection } from "./extract-changelog-notes.ts";

const CHANGELOG = `# Changelog

## [Unreleased]
### Added
- Next thing.

## [0.3.0] - 2026-12-03
Intro of the version.
### Fixed
- A fix.

## [0.3.0-beta1]
### Added
- Beta thing.

## [0.2.0]
### Added
- Old thing.

[0.3.0]: https://example.com/0.3.0
[0.2.0]: https://example.com/0.2.0
`;

describe("the section of a version in the changelog", () => {
  it("keeps the text before the first part and the parts, without the title", () => {
    expect(extractSection(CHANGELOG, "0.3.0")).toBe("Intro of the version.\n### Fixed\n- A fix.");
  });

  it("does not take the section of a pre-release for the stable version", () => {
    expect(extractSection(CHANGELOG, "0.3.0")).not.toContain("Beta thing");
    expect(extractSection(CHANGELOG, "0.3.0-beta1")).toBe("### Added\n- Beta thing.");
  });

  it("stops at the links of reference at the end of the file", () => {
    expect(extractSection(CHANGELOG, "0.2.0")).toBe("### Added\n- Old thing.");
  });

  it("takes the last section of a file without links", () => {
    expect(extractSection("## [1.0.0]\n- Only.\n", "1.0.0")).toBe("- Only.");
  });

  it("accepts the line ends of Windows", () => {
    expect(extractSection("## [1.0.0]\r\n- Only.\r\n", "1.0.0")).toBe("- Only.");
  });

  it("refuses a missing section and names the version", () => {
    expect(() => extractSection(CHANGELOG, "0.4.0")).toThrow(/no section "## \[0\.4\.0\]"/);
  });

  it("refuses an empty section", () => {
    expect(() => extractSection("## [1.0.0]\n\n\n## [0.9.0]\n- Old.\n", "1.0.0")).toThrow(/is empty/);
  });

  it("finds a section for the version that the repository has now", () => {
    const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as { version: string };
    const real = readFileSync(new URL("../CHANGELOG.md", import.meta.url), "utf8");
    expect(extractSection(real, version).length).toBeGreaterThan(0);
  });
});
