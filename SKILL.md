---
name: looker-viz-builder
description: Automate the FULL lifecycle of Looker custom tile visualizations (e.g., Gantt charts, Bubble charts). Handles project initialization (npm boilerplate), visualization generation (4-file pattern), interactive development (localhost manifest), and final production deployment (bundle upload). Use to build from scratch or audit existing viz for compliance.
---

# Looker Viz Builder

This skill manages the complete lifecycle of Looker custom tile visualizations. You MUST follow these phases in exact order.

## Phase 1: Project Initialization
If the user does not already have a Looker visualization repository set up:
1. **Ask for Directory:** Use `ask_user` to ask the user: "Where on your computer should the visualization folder be created? Please provide the full path."
2. **Create Directory:** Create the target directory at the provided path.
3. **Make it "Looker Friendly":** Run the initialization script to scaffold the `package.json`, Webpack, Babel, ESLint configurations, and core Looker utility hooks:
   ```bash
   node looker-viz-builder/scripts/init_project.cjs <target-dir>
   ```
4. **Install Dependencies:** Run `npm install` in the new directory.

## Phase 2: Component Generation
1. **Generate the 4-File Structure:** Scaffold the visualization files and automatically route it in `src/TileExtension.js`:
   ```bash
   node looker-viz-builder/scripts/generate_viz.cjs <VizName> <viz-dir>
   ```
2. **Implement Logic:** Write the D3/React logic in `02_*_chart.js`. Follow the [references/architecture.md](references/architecture.md) and [references/style-guide.md](references/style-guide.md).

## Phase 3: Compilation & Interactive Development (Localhost)
Before the user can see it, you must verify the code and connect it to Looker using localhost.
1. **Compile & Validate:** Run `npm run build` to ensure there are no syntax or compilation errors. You MUST verify that the build is successful before proceeding. If there are errors, fix them and re-run the build.
2. **Detect External APIs:** Scan `02_*_chart.js` for any external URLs (e.g., `fetch('https://...')`, `d3.json('https://...')`).
3. **Start Dev Server:** Run `npm run develop` in the background (`is_background: true`).
4. **Ask for Project:** Use `ask_user` to ask: "Which Looker project should this visualization be registered in for preview?"
5. **Register Localhost Manifest (MCP):** Use Looker MCP tools to add the visualization to `manifest.lkml` pointing to **localhost**. You MUST include any detected external URLs in the `external_api_urls` list:
   ```lookml
   application: {{VIZ_ID}} {
     label: "[GDO] {{VIZ_NAME}}"
     url: "https://localhost:8080/bundle.js"
     mount_points: {
       dashboard_vis: yes
       dashboard_tile: yes
       standalone: yes
     }
     entitlements: {
       local_storage: yes
       use_form_submit: yes
       core_api_methods: ["run_inline_query", "all_color_collections"]
       external_api_urls: ["{{DETECTED_URL_1}}", "{{DETECTED_URL_2}}"] # AUTOMATICALLY HANDLED
     }
   }
   ```
6. **Notification:** Once the manifest is updated and the dev server is running, inform the user that the visualization is ready for preview in Looker.

## Phase 4: Final Deployment (Production Bundle)
Only proceed to this phase when the user explicitly indicates they are finished with the development and ready for production.

1. **Ask for Readiness:** Use `ask_user` to ask: "Are you ready to upload the production bundle to Looker? Please confirm when you want to proceed with the final deployment."
2. **Final Build:** Upon explicit confirmation, run `npm run build` to generate the final `dist/bundle.js`.
3. **Upload Bundle (Script):** Run the upload script — do **not** read the bundle yourself (it may exceed context limits):
   ```bash
   python looker-viz-builder/scripts/upload_bundle.py <PROJECT_ID> bundle_{{VIZ_NAME}}.js <viz-dir>/dist/bundle.js
   ```
   The script automatically authenticates using environment variables or by reading the Looker MCP configuration from `~/.gemini/settings.json`.
4. **Update Manifest to Bundle (MCP):** Change the `manifest.lkml` application block to point to the uploaded file (e.g., `file: "bundle_{{VIZ_NAME}}.js"`) instead of the localhost URL, ensuring all `external_api_urls` are preserved.
5. **Verification:** Confirm to the user that the visualization is now live and powered by the production bundle.

## Standards & Audit
- **Architecture:** Consult [references/architecture.md](references/architecture.md).
- **Style:** Consult [references/style-guide.md](references/style-guide.md).
- **Safety:** Always run the [references/checklist.md](references/checklist.md).
