# Looker Viz Builder Skill

This skill manages the complete lifecycle of Looker custom tile visualizations, from project initialization to production deployment.

## Installation & Setup

### Option 1: Link (Recommended for Development)
Linking is generally better than installing if you plan to update the skill or keep it in sync with a local repository.
\`\`\`bash
gemini skills link .
\`\`\`

**Why Link?**
- **Live Updates:** Any changes you make to the skill (e.g., updating \`SKILL.md\` or the scripts) are immediately picked up by Gemini CLI. You don't need to re-install every time.
- **Git Integration:** It allows you to stay in your development workflow while the CLI uses the "live" version of your files.
- **No Redundancy:** Avoids creating a duplicate copy of the files in your \`~/.gemini/skills\` folder.

### Option 2: Install
If you just want to use the skill as-is without worrying about the source folder.
\`\`\`bash
gemini skills install .
\`\`\`

## Features
- **Phase 1:** Project Initialization (Webpack, Babel, React, Looker SDK).
- **Phase 2:** Component Generation (4-file pattern).
- **Phase 3:** Interactive Development (Localhost manifest registration).
- **Phase 4:** Production Deployment (Bundle upload & Manifest update).
