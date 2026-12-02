# Contributing to the Versatile Thermostat dashboard

Thank you for helping. This page is the short version. The full pages for contributors are in [`docs/`](docs/README.md).

## State of the project

The project is in **sustained development** and its version is `0.x`. The public contracts (the Python API, the SDK, the plugin contract) can still change between minor versions. To keep the project coherent and the changes reviewable, the maintainers can **decline a change** during this phase, even a good one. Typical examples:

- **A new language.** Core plugins provide English, French and German for now. A pull request that adds another language can be declined until the project leaves this phase, because every new page and every change of text would then have to be translated and kept in sync.
- A change that widens the public API or the plugin contract before it is stable.
- A large change that was not discussed first.

Open an issue before you spend time on a change of this kind. A fix, a test or a documentation improvement is always welcome.

## Before you start

- For a bug or a small fix, open a pull request.
- For a new feature or a change of a public behavior (API, plugin contract, procedure, what the dashboard does), open an issue first and describe the need. This repository plans such changes with [OpenSpec](https://openspec.dev): see [Plan a change](#plan-a-change).
- Report a security problem in private, not in a public issue. <!-- TODO: add the contact or enable GitHub private vulnerability reporting. -->

## Set up your environment

The simplest way is the dev container (VS Code "Reopen in Container", or a Codespace). Without it, you need Python 3.14, Node.js 24 or later, git and bash.

```
git clone https://github.com/bontiv/vtherm_dashboard.git && cd vtherm_dashboard
python3.14 -m venv .venv && . .venv/bin/activate
bash .devcontainer/post-create.sh
```

To run Home Assistant with your changes, and to point the dashboard at your own copy of Versatile Thermostat, read [Development environment](docs/contributing/development-environment.md).

## Plan a change

1. Explore the idea and write the proposal with the OpenSpec skills of the repository (`openspec-explore`, `openspec-propose`). The specs are in `openspec/specs/`.
2. Implement the tasks with `openspec-apply-change`.
3. Archive the change with `openspec-archive-change` when the pull request is ready.

A small fix does not need an OpenSpec change.

## Rules of the code

The details are in [Code conventions](docs/contributing/code-conventions.md). The main points:

- **English only** for code, comments, docstrings, commit messages and `docs/`. Texts shown to the user go through the translation catalogs of each plugin (English, French and German for the native plugins).
- **TypeScript, not JavaScript.** `.js`, `.mjs` and `.cjs` files are not versioned, except those listed in `scripts/js-exceptions.json` with a reason. The compiler is strict and an explicit `any` is refused.
- **A component of Home Assistant first** (`ha-selector`, `ha-button`, `ha-alert` and so on) for every control. Use plain HTML only as a documented fallback or exception.
- **Theme variables** for colors, spacing and fonts, never a value in the code.
- **Python** follows Versatile Thermostat: Black with a line length of 180, pylint at 10.00/10, Google-style docstrings, type hints, pytest with `asyncio_mode = auto`.

## Check your work

```
npm run check    # types, lint, no-JS, docs, reference, catalogs, Python
npm test         # frontend tests
pytest           # Python tests
```

The continuous integration runs the same commands, with `hassfest` and the HACS action. See [Continuous integration](docs/contributing/ci.md).

## Document your change

A change of a public behavior updates `docs/` in the same pull request. Every page of `docs/` is listed in [`docs/README.md`](docs/README.md) with its audience. Code examples live in `docs/examples/` and are tested: run `npm run docs:sync` after you change one, and `npm run docs:reference` after you change the SDK. Add a line to `CHANGELOG.md` for a change that users or plugin authors will notice.

## Commits and pull requests

- Write messages in English, in the imperative mood or with a `feat:`, `fix:`, `docs:` or `chore:` prefix. One logical change for each commit.
- Work on a branch and open a pull request against `master`. Fill in the checklist of the [pull request template](.github/pull_request_template.md).
- Keep a pull request focused. Link the issue it closes.
- A push to a branch starts no workflow: the pull request does.

## Releases

Maintainers publish a version by changing the version in every listed file, writing the changelog and pushing a `v<major>.<minor>.<patch>` tag. See [Releasing](docs/contributing/releasing.md).

## License

By contributing, you agree that your contribution is licensed under the [Apache License 2.0](LICENSE).
