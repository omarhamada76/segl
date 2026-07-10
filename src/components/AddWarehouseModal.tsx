import { useState } from 'react'

interface Props {
  open: boolean
  onClose: () => void
  onSubmit: (data: { name_ar: string; name_en?: string }) => Promise<void>
}

export default function AddWarehouseModal({ open, onClose, onSubmit }: Props) {
  const [nameAr, setNameAr] = useState('')
  const [nameEn, setNameEn] = useState('')
  const [loading, setLoading] = useState(false)

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[200] bg-black/50 flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-900 shadow-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-5">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">إضافة مخزن جديد</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            أضف مخزنًا جديدًا لتوزيع وإدارة المخزون.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">اسم المخزن بالعربي *</label>
            <input
              value={nameAr}
              onChange={(e) => setNameAr(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
              placeholder="مثال: شبرا"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">الاسم بالإنجليزية</label>
            <input
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
              placeholder="Example: Shubra"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600"
          >
            إلغاء
          </button>

          <button
            type="button"
            disabled={loading || !nameAr.trim()}
            onClick={async () => {
              try {
                setLoading(true)
                await onSubmit({
                  name_ar: nameAr.trim(),
                  name_en: nameEn.trim() || undefined,
                })
                setNameAr('')
                setNameEn('')
                onClose()
              } finally {
                setLoading(false)
              }
            }}
            className="px-4 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-50"
          >
            {loading ? 'جارٍ الحفظ...' : 'حفظ المخزن'}
          </button>
        </div>
      </div>
    </div>
  )
}
