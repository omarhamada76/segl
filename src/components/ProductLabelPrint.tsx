import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Barcode from '@/components/Barcode'
import ThermalCalibrationNotice from '@/components/ThermalCalibrationNotice'
import type { Product, ProductBatch, BagInstance } from '@/types/api'
import { getBatchBarcodeValue, getBagBarcodeValue, isExpiryWithinDays } from '@/lib/scanCodes'

export { parseScannedBarcode, getBatchBarcodeValue, getBagBarcodeValue } from '@/lib/scanCodes'

const PRINT_STYLE_ID = 'label-print-area-styles'
const LABEL_SETTINGS_VERSION = '4'

const LABEL_WIDTH_MM = 50
const LABEL_HEIGHT_MM = 25

// ⚠️ PRINTER HARDWARE OFFSET:
// Since your printer physically prints to the right edge, adjust this value to perfectly center it.
// - Negative values (-5, -7, -11) move the barcode to the LEFT.
// - Positive values move it to the RIGHT.

/** Returns MM-YYYY from an ISO date string without timezone shifting. */
function formatExpiryMonthYear(raw: string | null | undefined): string | null {
  if (raw == null || String(raw).trim() === '') return null
  const cal = String(raw).trim().match(/^(\d{4})-(\d{2})-\d{2}/)
  if (cal) return `${cal[2]}-${cal[1]}`
  const d = new Date(String(raw).trim())
  if (Number.isNaN(d.getTime())) return null
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0')
  const yyyy = d.getUTCFullYear()
  return `${mm}-${yyyy}`
}

function effectiveExpiry(
  batch: ProductBatch | null | undefined,
  bag: BagInstance | null | undefined,
  product: Product
): string | null {
  if (batch?.expiry_date) return batch.expiry_date
  if (bag?.expiry_date) return bag.expiry_date
  if (product.expiry_date) return product.expiry_date
  return null
}

function LabelStickerBody({
  barcodeValue,
  expiryShort,
  warnExpiry,
  shortCode,
  fontSize,
}: {
  barcodeValue: string
  expiryShort: string | null
  warnExpiry: boolean
  shortCode: string | null
  fontSize: number
}) {
  return (
    <div
      dir="ltr"
      style={{
        width: '100%',
        height: '25mm',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'safe center',
        alignItems: 'center',
        textAlign: 'center',
        boxSizing: 'border-box',
        gap: '0',
        overflow: 'hidden',
        paddingLeft: '0',
        paddingRight: '0',
      }}
    >
      <div style={{ 
        position: 'relative', 
        display: 'flex',
        justifyContent: 'safe center',
        width: '100%',
        lineHeight: 0,
      }}>
        <Barcode
          value={barcodeValue}
          heightMm={16}
          scale={3}
          includeText={false}
        />
      </div>

      <div
        style={{
          marginTop: '0',
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'safe center',
          alignItems: 'center',
          gap: '2mm',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          lineHeight: 1,
          color: '#000000',
          fontSize: `${fontSize}pt`,
          fontWeight: 800,
          letterSpacing: '0.5px',
          width: '100%',
          maxWidth: '100%',
          boxSizing: 'border-box',
          padding: '0 1mm',
          overflow: 'visible',
        }}
      >
        <div style={{ whiteSpace: 'nowrap' }}>
          {shortCode}
        </div>
        {expiryShort && (
          <div style={{ color: warnExpiry ? '#b91c1c' : 'inherit', whiteSpace: 'nowrap' }}>
            {expiryShort}
          </div>
        )}
      </div>
    </div>
  )
}

interface ProductLabelPrintProps {
  product: Product
  batch?: ProductBatch | null
  bag?: BagInstance | null
  labelCount?: number
}

export default function ProductLabelPrint({
  product,
  batch,
  bag,
  labelCount = 1,
}: ProductLabelPrintProps) {
  if (!batch && !bag) return null

  const count = Math.max(1, Math.min(labelCount, 200))
  const barcodeValue = bag ? getBagBarcodeValue(bag.id) : getBatchBarcodeValue(batch!.id)
  const expiryIso = effectiveExpiry(batch, bag, product)
  const warnExpiry = isExpiryWithinDays(expiryIso, 90)
  const expiryShort = formatExpiryMonthYear(expiryIso)

  let shortCode: string | null = null
  if (bag) {
    shortCode = String(bag.id).padStart(4, '0')
  } else if (batch) {
    shortCode = String(batch.id).padStart(4, '0')
  }

  const pages = Array.from({ length: count }, (_, i) => [i])

  const [fontSize, setFontSize] = useState<number>(12)
  const [showTips, setShowTips] = useState<boolean>(false)

  // Inject print CSS once
  useEffect(() => {
    if (document.getElementById(PRINT_STYLE_ID)) return
    const style = document.createElement('style')
    style.id = PRINT_STYLE_ID
    style.textContent = `
@media print {
  body > #root { display: none !important; }
  body, html { 
    margin: 0 !important; 
    padding: 0 !important; 
    background: white !important; 
    width: ${LABEL_WIDTH_MM}mm !important;
    height: ${LABEL_HEIGHT_MM}mm !important;
  }

  @page {
    size: ${LABEL_WIDTH_MM}mm ${LABEL_HEIGHT_MM}mm;
    margin: 0mm;
  }

  #label-print-root,
  #label-print-root * { visibility: visible !important; }

  #label-print-root {
    position: absolute !important;
    left: 0 !important;
    top: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
  }

  .label-print-page {
    width: ${LABEL_WIDTH_MM}mm !important;
    height: ${LABEL_HEIGHT_MM}mm !important;
    display: flex !important;
    flex-direction: column !important;
    justify-content: flex-start !important;
    align-items: center !important;
    padding: 0 !important;
    box-sizing: border-box !important;
    page-break-after: always !important;
    break-after: page !important;
    margin: 0 !important;
    direction: ltr !important;
  }

  .label-print-page:last-child {
    page-break-after: avoid !important;
    break-after: avoid !important;
  }
}
`
    document.head.appendChild(style)
  }, [])

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">

      <div className="print:hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-gray-100 dark:border-gray-700 pb-4">
        <div>
          <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1">
            طباعة باركود حراري احترافي
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="shrink-0 w-full md:w-auto px-5 py-2.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold shadow-sm transition"
        >
          طباعة الملصق
        </button>
      </div>

      {/* settings panel */}
      <div className="print:hidden mt-4 p-4 border border-gray-100 dark:border-gray-700/50 rounded-xl bg-gray-50 dark:bg-gray-900/30 flex flex-col gap-4" dir="rtl">
        <div className="text-sm text-gray-700 dark:text-gray-300 leading-7">
          تم ضبط الباركود وفق معايير الطباعة الحرارية الاحترافية: CODE128 ثابت، مسافات آمنة، عرض ثابت، ومنع الضغط التلقائي الذي يسبب فشل المسح.
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold text-gray-600 dark:text-gray-400">
            حجم النص أسفل الباركود: <span className="text-primary-600 dark:text-primary-400 font-bold">{fontSize}pt</span>
          </label>

          <input
            type="range"
            min="9"
            max="18"
            step="1"
            value={fontSize}
            onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
            className="w-full cursor-pointer"
          />
        </div>
      </div>

<ThermalCalibrationNotice />

      <div className="print:hidden mt-6 flex flex-col items-center gap-4 mx-auto" dir="rtl">
        <div className="flex flex-row flex-wrap items-end justify-center gap-4 mx-auto max-w-full" dir="ltr">
          {pages.slice(0, 3).map((page, i) => (
            <div
              key={i}
              className="rounded-lg border border-dashed border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900/40 flex flex-col justify-start items-center overflow-visible shadow-sm"
              style={{ width: `${LABEL_WIDTH_MM}mm`, height: `${LABEL_HEIGHT_MM}mm`, boxSizing: 'border-box' }}
            >
              <div className="w-full border-b border-dashed border-gray-200 dark:border-gray-700">
                <LabelStickerBody
                  barcodeValue={barcodeValue}
                  expiryShort={expiryShort}
                  warnExpiry={warnExpiry}
                  shortCode={shortCode}
                  
                  
                  
                  fontSize={fontSize}
                  
                />
              </div>
              <div className="w-full">
                
              </div>
            </div>
          ))}
        </div>
      </div>

      {typeof document !== 'undefined' && createPortal(
        <div id="label-print-root" className="hidden print:block" aria-hidden dir="ltr">
          {pages.map((page, i) => (
            <div
              key={i}
              className="label-print-page"
              style={{ fontFamily: '"IBM Plex Sans Arabic", "Segoe UI", Tahoma, sans-serif' }}
            >
              <LabelStickerBody
                barcodeValue={barcodeValue}
                expiryShort={expiryShort}
                warnExpiry={warnExpiry}
                shortCode={shortCode}
                
                
                
                fontSize={fontSize}
                
              />
              
            </div>
          ))}
        </div>,
        document.body
      )}

    </div>
  )
}
