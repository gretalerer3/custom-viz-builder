// Hook: check if the current query's project is authorized.
// Returns { isAuthorized, projectName } — use in any tile's 04_*Viz.js.
//
// Usage:
//   const { isAuthorized, projectName } = useAuthorization(visualizationSDK)
//   if (!isAuthorized) return <UnauthorizedMessage projectName={projectName} />

import { useMemo } from 'react'
import { getProjectFromQuery, checkAuthorization } from '../utils/authorization'

export function useAuthorization(visualizationSDK) {
  const qr = visualizationSDK?.queryResponse
  const fields = qr?.fieldDimensionLike || qr?.fieldDimensions || qr?.fieldMeasureLike || []
  const depKey = fields[0]?.project_name ?? null

  return useMemo(() => {
    const projectName = getProjectFromQuery(visualizationSDK)
    const isAuthorized = projectName === null || checkAuthorization(projectName)
    return { isAuthorized, projectName }
  }, [depKey, visualizationSDK])
}
