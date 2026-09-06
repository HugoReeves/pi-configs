# Optional subagent behavior patch

`pi-subagents-prompt-templates.patch` preserves one local change from the inspected setup:
child resource loaders discover prompt templates instead of disabling them.

Base: `@tintinweb/pi-subagents@0.19.0`, upstream commit `4f572eaa04c09d3dbc16e4a5f13a16b295e84e14`.
The patch applies to `src/agent-runner.ts`. It does not patch Pi itself.
Upstream source excerpts retain the notice in `LICENSE.pi-subagents`.

The default recommendation remains the pinned upstream package.
The parent can use `/dev-manager` without this patch. The patch matters when passing prompt-template commands to child sessions.
Do not claim an unmodified upstream installation exactly reproduces that child behavior.

If the reader wants this behavior, have their agent inspect the patch and prepare a separately maintained local extension checkout.
Do not edit a package-manager-owned installation silently; future updates can replace those edits.
Load either the local patched checkout or the upstream package, never both.
Enabling child prompt templates also exposes those children to the reader's template resources. Review that scope first.

`git apply --check` passed against the npm 0.19.0 source during preparation.
Child-session prompt execution has not been tested with a model.
