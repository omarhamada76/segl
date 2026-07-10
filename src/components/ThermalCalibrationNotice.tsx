import { DEFAULT_THERMAL_PRESET } from '@/lib/thermalBarcode'

export default function ThermalCalibrationNotice() {
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100">
      <div className="font-semibold mb-2">إعدادات الباركود الحرارية الاحترافية</div>
      <ul className="space-y-1 leading-6">
        <li>• نوع الباركود: CODE128</li>
        <li>• عرض آمن للفجوات الحرارية لمنع فشل المسح</li>
        <li>• عرض ثابت بدون ضغط أو تصغير تلقائي</li>
        <li>• طابعة مستهدفة: {DEFAULT_THERMAL_PRESET.name}</li>
        <li>• دقة الطباعة: {DEFAULT_THERMAL_PRESET.dpi} DPI</li>
      </ul>
    </div>
  )
}
