# pi-configs

A collection of Pi configs, prompts, skills, and plugin references. Take the parts you like.

## Use it with your agent

Give your agent this repository and ask:

> Read this README and inspect the examples. Help me choose useful parts for my Pi setup.
> Check what I already have, explain the changes, then help me copy the selected files and install the plugins I approve.
> Preserve my existing configuration and license notices. Do not read credentials or session history.

There is no installer. Do not `pi install` this whole repository.
Your agent should adapt selected examples and use pinned upstream plugins where possible.
Nix and Home Manager are not required; the optional repo-init skill is deliberately Nix-first.

## What's included

| Directory | Contents |
| --- | --- |
| [Agents](examples/agents/) | Explore, general-purpose, critic, workhorse, and optional visual-expert. |
| [Prompts](examples/prompts/) | dev-manager, sparring-partner, and steel-and-stress. |
| [Core skills](examples/skills/core/) | grilling, grill-me, the three PRD skills, show-me, skill-author, and a background-tool guide. |
| [Optional skills](examples/skills/optional/) | Exa search, worktrunks, repo-init, directory-discovery, and agent-vault. |
| [Platform skills](examples/skills/platform/) | Omarchy and Linux crash diagnosis, with their supporting guides. |
| [Themes](examples/themes/) | Four Catppuccin variants. |
| [Configuration examples](examples/config/) | Global instructions, portable settings, and optional model/title preferences. |

These directories are references, not a drop-in Pi profile. Nothing under `examples/` loads automatically.
After approval, copy individual agent/prompt files and **complete selected skill directories** into the reader's chosen Pi locations.
Merge global instructions and settings instead of replacing existing files. Keep the applicable license notices with all copied material.

Agent definitions inherit the parent model. The optional model mapping is reference data, not Pi configuration.
`dev-manager` requires the subagent and workflow tools. Explore's read-only instructions are not a sandbox.
Directory/vault skills need reader-selected locations; desktop skills apply only to compatible systems.

## Plugins

| Plugin | Reference to use |
| --- | --- |
| [Subagents](https://github.com/tintinweb/pi-subagents/tree/4f572eaa04c09d3dbc16e4a5f13a16b295e84e14) | `npm:@tintinweb/pi-subagents@0.19.0` — agents, workflows, and agent management. |
| [Ask-user](https://github.com/edlsh/pi-ask-user) | `npm:pi-ask-user@0.15.0` — structured questions. |
| [Exa search](examples/extensions/exa-search/README.md) | Optional custom source; requires a privately supplied `EXA_API_KEY`. |
| [Automatic titles](https://github.com/edxeth/pi-auto-session-titles/tree/0f523a985eb2602c0b5308b5508a636dfcace177) | Optional: `git:github.com/edxeth/pi-auto-session-titles@0f523a985eb2602c0b5308b5508a636dfcace177`. |

For an approved plugin, your agent can use Pi's normal package command, such as `pi install npm:pi-ask-user@0.15.0`.
Choose installation scope explicitly and avoid loading the same plugin twice.
Subagents and title generation can incur model costs. Exa sends queries externally; titles can send conversation and thinking text.
Discuss those choices before enabling them. Ask before paid tests or uploading diagnostics.

**Background terminals is blocked on licensing.** The [referenced upstream revision](https://github.com/davis7dotsh/my-pi-setup/tree/73bf4d826f39b5cab6b7865e706ba4a2669629ca) has no published license.
Its code and original skill are not bundled. The included skill only describes the observed API; obtain permission or choose a licensed implementation.

The [optional subagent patch](patches/README.md) preserves child prompt-template discovery from the original setup.
It is not needed for the parent `/dev-manager` prompt. Without the original disable override, upstream may still expose its built-in Plan role.

## Checks

Reference baseline: **stock Pi 0.84.4**. Loading checks passed for five agents, 15 skills, three prompts, four themes, and the listed plugins.
An external background-source copy also passed command completion and cancellation checks with a mocked message sink.
These are not full interactive or model-driven tests. No paid API requests were made.

```bash
python3 -m unittest discover -s scripts -p 'test_*.py'
python3 scripts/check-public.py
python3 scripts/check-reference.py
```

Privacy checks are limited: review content, license coverage, and historical files before publishing. Normal Git authorship is retained.

<details>
<summary>Repeat stock Pi checks in a temporary environment</summary>

The original Linux test used Node 25.1.0, with an engine warning for `ini@7.0.0`.
Use a supported Node version: `^22.22.2 || ^24.15.0 || >=26.0.0`.
After approving dependency downloads, run from this repository:

```bash
deps=$(mktemp -d)
mkdir "$deps/home"
cp tests/stock/package.json tests/stock/package-lock.json "$deps/"
env -i PATH="$PATH" HOME="$deps/home" npm ci \
  --prefix "$deps" --cache "$deps/cache" --ignore-scripts --no-audit --no-fund
env -i PATH="$PATH" PI_REFERENCE_DEPS="$deps" node scripts/check-stock.mjs
```

The script creates its own temporary profile, blocks network requests, and removes its runtime scratch directory.
The dependency directory remains for inspection. The fixture is for tests, not user installation.
Optional external source entry points can be supplied with `PI_REFERENCE_BACKGROUND` and `PI_REFERENCE_TITLES`.
Model execution, live search/title requests, full session integration, and other operating systems remain untested.

</details>

## License and sources

Original work: [MIT](LICENSE). Preserve adjacent third-party notices; use the root license for original material without its own notice.
When copying a theme or Exa's `index.ts`, retain its adjacent `LICENSE` too. Do not overwrite the reader's existing license.

- **Show-me:** adapted from [HumanLayer](https://github.com/humanlayer/skills/blob/3c2629142c5d437428269b1b722b08c0b87f574d/plugins/show-me/skills/show-me/SKILL.md), MIT; this version keeps chat diagrams only.
- **Grilling:** attributed conservatively to [Matt Pocock's grill-me](https://github.com/mattpocock/skills/blob/a6bdfd9fed6c17d21b306aeb7ff6a0de8b72ef3c/grill-me/SKILL.md), MIT, based on a strong wording match.
- **Theme palettes:** [Catppuccin](https://github.com/catppuccin/palette/blob/07d02aa110ef9eb7e7427afca5c73ba9cf7f8ebd/palette.json), MIT. Attribution covers the palette, not the complete Pi theme mappings.
- **Platform skills:** [Omarchy](https://github.com/omacom/omarchy/tree/a8f7881510840ec6527f99d557ddf0b8ed67e1de/default/agents/skills), MIT. Added platform/disclosure warnings; the copied crash skill lacks this comparison revision's later notification-muting section.
- **Subagent patch:** tintinweb, MIT; its notice is included alongside the patch.

These revisions identify checked source material, not necessarily the original import commits. Historical authorship of every local addition is not independently established.
Upstream subagents and ask-user include MIT licenses. The linked title package declares MIT but lacks a dedicated license file at its pin.
The root license does not grant rights to unlicensed linked software. Correct newly identified attribution before redistribution.
