# Looker Viz Builder Skill

The **Looker Viz Builder** is a specialized expert skill for Gemini CLI designed to automate the entire lifecycle of creating, testing, and deploying custom visualizations for Looker.

It handles everything from scaffolding the initial React/D3 project to registering the visualization in Looker and uploading production-ready bundles.

## What this skill does

- **Phase 1: Project Initialization:** Automatically scaffolds a "Looker-friendly" repository with pre-configured Webpack, Babel, ESLint, and core Looker utility hooks (React/TypeScript).
- **Phase 2: Component Generation:** Uses a proven 4-file architectural pattern (Config, Chart, Wrapper, Viz) to ensure clean code and seamless integration with Looker's Extension SDK.
- **Phase 3: Interactive Development:** 
  - Starts a local development server.
  - Automatically updates your Looker \`manifest.lkml\` to point to localhost.
  - Allows you to see code changes in real-time within the Looker UI.
- **Phase 4: Production Deployment:**
  - Builds optimized production bundles.
  - Automatically uploads the bundle to your Looker project.
  - Reverts the \`manifest.lkml\` to point to the production file.

---

## How to set this up (Step-by-Step)

To use this skill in your Gemini CLI session, follow these steps:

### 1. Clone this repository
First, clone this repository to a location of your choice on your computer.
\`\`\`bash
git clone https://github.com/gretalerer3/custom-viz-builder.git
cd custom-viz-builder
\`\`\`

### 2. Link the skill to Gemini CLI
Instead of installing a static copy, **linking** is the preferred method. This ensures that any improvements or updates to the skill are instantly available in your CLI without needing to re-install.

Run the following command from inside the repository folder:
\`\`\`bash
gemini skills link .
\`\`\`

### 3. Verify the installation
Start a Gemini CLI session and check if the skill is active:
\`\`\`bash
/skills list
\`\`\`
You should see \`looker-viz-builder\` in the list of available skills.

### 4. Use the skill
Once linked, you can simply ask Gemini:
> "I want to create a new custom visualization. Can you help me set up a project?"

Gemini will then activate the skill and guide you through the automated workflow.
