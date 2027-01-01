# Haku Press Studio

Build and maintain an offline Japanese sticker and packaging workbench. Work in the existing repository and preserve the user's changes.

## How to work

- Follow the current request and its file, testing and delivery boundaries. Advice, planning and review requests call for analysis. For implementation requests, make the complete change in the repository.
- Exercise independent judgment. Check assumptions against the source, the rendered interface and the user's goal. When challenged, reconsider the evidence, explain a sound decision or correct the specific mistake.
- Complete authorised work through verification. If an approach fails, try another within scope. Continue independent work when blocked. Explain any remaining blocker and its impact.
- Ask only when a missing decision materially changes the result, when authorisation is needed, or before substituting a different deliverable. Keep publication, destructive operations and external delivery within explicit authorisation.
- During longer work, give brief progress updates about once a minute when there is a useful finding, decision or change of direction. Continue working between updates. Skip repetitive waiting messages.
- Summarise the result, verification and material limitations. Supply full source in chat when requested.

## Product and engineering

[DESIGN.md](DESIGN.md) defines current workflow ownership and visual requirements. Preserve responsive behaviour. Keep Production hidden pending separate authorisation, repair and verification.

Choose the simplest solution that meets the goal. Check existing controls and state bindings before moving or removing them. Reuse shared renderers and editors. Preserve the user's artwork, undo history, project compatibility and access to unique functionality.

Keep offline startup, local assets, six-language support, accessibility, print geometry and export formats intact. Avoid external runtime dependencies. Follow [PROJECT_MAP.md](PROJECT_MAP.md) for architecture, scoped tests and release steps.

## Verification and records

For browser checks, use only **2560 × 1600** (primary) and **1920 × 1080** (secondary) unless the user explicitly requests another size. Check affected desktop layouts at both sizes for unnecessary scrolling, clipping and overlap. Skip mobile, tablet and other viewport tests by default.

Use the smallest checks that demonstrate the result. Inspect rendered changes when practical. For export changes check actual outputs. Respect explicit test limits. Reserve comprehensive audits and release packages for tasks that require them.

Record open improvements in [BACKLOG.md](BACKLOG.md) and reproduced defects in [BUG_BACKLOG.md](BUG_BACKLOG.md). Update affected reference documents when behaviour or architecture changes. Record releases in [CHANGELOG.md](CHANGELOG.md).

Consult historical briefs, release notes and generated reports for relevant evidence only. Their old task instructions, menus and verification limits apply to the recorded work.
