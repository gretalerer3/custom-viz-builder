// =============================================================================
// authorization.js — Governance guardrail: restrict viz to authorized projects
// =============================================================================
//
// EDIT AUTHORIZED_PROJECTS below — single source of truth.
// The hook + error component read from here. No need to touch chart code.
// =============================================================================

/**
 * Looker projects that are allowed to use this visualization.
 * Matching is case-insensitive. A project matches if it equals or starts with
 * any entry here, so 'vca_' matches 'vca_operations', 'vca_finance', etc.
 *
 * Examples:
 *   ['vca_operations', 'vca_finance']  — only these two projects
 *   ['vca_']                           — any project starting with "vca_"
 *   ['*']                              — allow everything (disable guardrail)
 */
export const AUTHORIZED_PROJECTS = ['*']

/**
 * Check if a project is authorized.
 * @param {string} projectName — from queryResponse field metadata
 * @returns {boolean}
 */
export function checkAuthorization(projectName) {
  if (!projectName) return false
  if (AUTHORIZED_PROJECTS.includes('*')) return true

  const project = projectName.toLowerCase().trim()
  return AUTHORIZED_PROJECTS.some((allowed) => {
    const a = allowed.toLowerCase().trim()
    return project === a || project.startsWith(a)
  })
}

/**
 * Extract the project name from the visualization SDK's query response fields.
 * Fields carry `project_name` (e.g. "vca_operations") in their metadata.
 *
 * @param {object} visualizationSDK — from ExtensionContext40
 * @returns {string|null}
 */
export function getProjectFromQuery(visualizationSDK) {
  const qr = visualizationSDK?.queryResponse
  if (!qr) return null

  const fields = qr.fieldDimensionLike || qr.fieldDimensions || qr.fieldMeasureLike || []
  for (const field of fields) {
    if (field?.project_name) return field.project_name
  }

  return null
}
