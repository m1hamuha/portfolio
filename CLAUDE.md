# Working on this portfolio

Static site served from GitHub Pages (each folder is a page or a built demo). The goal of the
site is to bring paid client work, so every design change should make an offer clearer or more
trustworthy, not only prettier. The main page is `v-fast/`.

## Design skills in `.claude/skills/`

- `design-taste-frontend` (Taste Skill): rules for a site that does not look templated. Only its
  written rules are installed; its scripts and Stop hook are not (see the note at the top of its
  SKILL.md).
- Emil Kowalski's skills: `emil-design-eng` (polish and interaction details), `animate`,
  `choreograph`, `review-animations`, `improve-animations`, `find-animation-opportunities`,
  `remove-animations`, `animation-performance`, `fix-layout-shift`, `break-ui`, `mobile-native`,
  `apple-design`, `gestures`, `prototype`, `learn-taste`, `pick-ui-library`,
  `animation-vocabulary`, `ask-emil`.
- `playwright-cli`: drive a real browser from the shell.

Where they disagree, this repo's existing styles and the owner's requests win. Never replace the
owner's real contact details with placeholders.

## Check every visual change in a real browser

Run `npm install` once (installs `@playwright/cli` locally), then serve the site and look at it:

```bash
npm run serve                      # http://localhost:4173 (file:// URLs are blocked by playwright-cli)
npx playwright-cli open http://localhost:4173/v-fast/
npx playwright-cli resize 1440 900 && npx playwright-cli screenshot --filename=shots/1440.png
npx playwright-cli resize 390 844  && npx playwright-cli screenshot --filename=shots/390.png
npx playwright-cli console error   # must be empty
npx playwright-cli close
```

Look at the screenshots yourself before calling a change done: check 1440, 1024, 768 and 390
widths for overflow, overlapping text, cut-off buttons and layout shift. Keep `shots/` and
`.playwright-cli/` out of commits.

Tests: `npm test`.
