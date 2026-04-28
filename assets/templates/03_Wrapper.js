import React, { useEffect, useRef, useState } from 'react'
import { Span } from '@looker/components'
import { createSvg, draw{{VIZ_NAME}}Chart, defaultConfig } from './02_chart'

export const {{VIZ_NAME}}Chart = ({
  data,
  config,
  renderComplete,
  height,
  width,
}) => {
  const ctrRef = useRef(null)
  const [resizeTick, setResizeTick] = useState(0)

  useEffect(() => {
    const el = ctrRef.current
    if (!el) return
    const observer = new ResizeObserver(() => setResizeTick((t) => t + 1))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!ctrRef.current) return
    const el = ctrRef.current
    const svg = createSvg(el)
    const mergedConfig = { ...defaultConfig, ...(config || {}) }
    draw{{VIZ_NAME}}Chart(svg, data, mergedConfig, data?.valueFormat)
    if (renderComplete) renderComplete()
  }, [data, config, renderComplete, resizeTick])

  return (
    <Span
      style={{
        height,
        width,
        display: 'block',
        minHeight: 0,
        flex: 1,
        overflow: 'hidden',
        minWidth: 0,
      }}
      ref={ctrRef}
    />
  )
}
