import React, { useContext, useCallback, useMemo } from 'react'
import { Box, MessageBar, Heading, Text } from '@looker/components'
import { ExtensionContext40 } from '@looker/extension-sdk-react'
import { {{VIZ_NAME}}Chart } from './03_Wrapper'
import { {{VIZ_NAME_LOWER}}DefaultConfig, getDataFromQuery } from './01_config'
import { useTileConfig } from '../../hooks/useTileConfig'
import { useAuthorization } from '../../hooks/useAuthorization'
import { UnauthorizedMessage } from '../UnauthorizedMessage'

export const {{VIZ_NAME}}Viz = ({ config }) => {
  const { visualizationData, visualizationSDK, extensionSDK, coreSDK } =
    useContext(ExtensionContext40)

  const { isAuthorized, projectName } = useAuthorization(visualizationSDK)

  const { paletteColors } = useTileConfig({
    visualizationSDK,
    coreSDK,
    config,
    defaultConfig: {{VIZ_NAME_LOWER}}DefaultConfig,
  })

  const data = useMemo(() => {
    if (visualizationData && visualizationSDK) {
      return getDataFromQuery(visualizationSDK)
    }
    return { categories: [], values: [], valueFormat: null, isPivot: false }
  }, [visualizationData, visualizationSDK])

  const hasChartData =
    (data?.isPivot && data?.pivotColumns?.length && data?.rowDimensionLabels?.length) ||
    (!data?.isPivot && data?.categories?.length)

  const renderComplete = useCallback(() => {
    if (visualizationData) extensionSDK.rendered()
  }, [visualizationData, extensionSDK])

  if (!isAuthorized) return <UnauthorizedMessage projectName={projectName} />

  return (
    <Box height="100%" width="100%" display="flex" flexDirection="column" style={{ overflow: 'hidden' }}>
      {hasChartData ? (
        <{{VIZ_NAME}}Chart
          data={data}
          config={config}
          renderComplete={renderComplete}
          height="100%"
          width="100%"
        />
      ) : (
        <Box p="large" display="flex" flexDirection="column" alignItems="center" justifyContent="center" height="100%" width="100%">
          <MessageBar intent="inform" hasShadow width="100%" maxWidth="500px">
            <Box p="medium">
              <Heading as="h3" size="small" mb="small" fontWeight="bold">Setup Required</Heading>
              <Text as="p" size="small" color="text2" style={{ lineHeight: '1.5' }}>
                To see the visualization, please ensure your query has at least one dimension and one measure.
              </Text>
            </Box>
          </MessageBar>
        </Box>
      )}
    </Box>
  )
}
