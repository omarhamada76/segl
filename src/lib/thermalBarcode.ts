export interface ThermalPrinterPreset {
  id: string
  name: string
  dpi: number
  barcodeWidthMm: number
  barcodeHeightMm: number
  moduleScale: number
  quietZoneMm: number
  labelWidthMm: number
  labelHeightMm: number
}

export const THERMAL_PRINTER_PRESETS: ThermalPrinterPreset[] = [
  {
    id: 'generic-203',
    name: 'Generic 203 DPI',
    dpi: 203,
    barcodeWidthMm: 38,
    barcodeHeightMm: 16,
    moduleScale: 3,
    quietZoneMm: 5,
    labelWidthMm: 50,
    labelHeightMm: 25,
  },
  {
    id: 'xprinter-xp-365b',
    name: 'XPrinter XP-365B',
    dpi: 203,
    barcodeWidthMm: 40,
    barcodeHeightMm: 17,
    moduleScale: 3,
    quietZoneMm: 6,
    labelWidthMm: 50,
    labelHeightMm: 25,
  },
  {
    id: 'zebra-300',
    name: 'Zebra 300 DPI',
    dpi: 300,
    barcodeWidthMm: 38,
    barcodeHeightMm: 16,
    moduleScale: 4,
    quietZoneMm: 6,
    labelWidthMm: 50,
    labelHeightMm: 25,
  },
]

export const DEFAULT_THERMAL_PRESET = THERMAL_PRINTER_PRESETS[0]
