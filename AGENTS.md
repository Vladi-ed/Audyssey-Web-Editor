# Rules

- Typescript should be simple and human-readable. No unit-tests required.
- Don't use python, only Node.js.
- Do not delete existing comments unless explicitly requested.
- Before adding a CSS or JS workaround for a browser/library bug (e.g. Safari regressions), check whether an official fix is already published in the latest compatible version of `@angular/material` / `@angular/*`.

# HTML templates

- Opening tags with more than three attributes must put each attribute on its
  own line, indented four spaces from the tag, and put `>` or `/>` on its own
  line aligned with the tag.
- Count boolean attributes, property bindings, two-way bindings, event handlers,
  and template references as attributes. Preserve their order and values.
- Keep the existing layout for tags with three or fewer attributes.
- Do not apply this rule to `<svg>` tags or elements inside `<svg>`.

# Browser verification

- Check UI changes in the internal browser at `http://localhost:4200` first.
- Use Chrome MCP when the internal browser is unavailable or network request inspection is needed.

# Release notes

For each release:

1. Update `version` in `package.json` (and the lockfile through npm).
2. Add significant user-facing highlights to
   `src/app/whats-new/release-highlights.ts`, newest version first, with an ISO
   date (`YYYY-MM-DD`) matching the version commit. Versions with
   only maintenance changes can be omitted from the highlights.
3. Update `CHANGELOG.md` with detailed changes, using Git commit messages as
   the source. Move any Unreleased entries into the appropriate version section.
4. Run `npm run build`.
   Check automatic opening, dismissal, and reopening through the version button
   at `http://localhost:4200`.

# More info

See [README.md](README.md) for repository instructions.
