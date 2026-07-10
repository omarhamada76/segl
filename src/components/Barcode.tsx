import bwipjs from 'bwip-js'
import { useEffect, useRef } from 'react'
import { DEFAULT_THERMAL_PRESET } from '@/lib/thermalBarcode'

export interface BarcodeProps {
  value: string
  className?: string
  style?: React.CSSProperties
  heightMm?: number
  scale?: number
  includeText?: boolean
}

export default function Barcode({
  value,
  className,
  style,
  heightMm = DEFAULT_THERMAL_PRESET.barcodeHeightMm,
  scale = DEFAULT_THERMAL_PRESET.moduleScale,
  includeText = false,
}: BarcodeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !value) return

    try {
      bwipjs.toCanvas(canvas, {
        bcid: 'code128',
        text: value,
        scale,
        height: heightMm,
        includetext: includeText,
        textxalign: 'center',
        paddingwidth: 12,
        paddingheight: 0,
        backgroundcolor: 'FFFFFF',
        barcolor: '000000',
      })

      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.imageSmoothingEnabled = false
      }
    } catch (err) {
      console.error('Barcode render failed', err)
    }
  }, [value, heightMm, scale, includeText])

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        display: 'block',
        width: `${DEFAULT_THERMAL_PRESET.barcodeWidthMm}mm`,
        height: `${heightMm}mm`,
        imageRendering: 'pixelated',
        objectFit: 'contain',
        maxWidth: 'none',
        ...style,
      }}
      aria-label={`Barcode ${value}`}
    />
  )
}
