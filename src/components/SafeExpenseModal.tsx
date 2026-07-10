import { useState } from 'react'
import Modal from './Modal'

interface SafeExpenseModalProps {
  open: boolean
  onClose: () => void
  onSubmit: (data: { amount: number; notes?: string }) => Promise<void>
}

export default function SafeExpenseModal({ open, onClose, onSubmit }: SafeExpenseModalProps) {
  const [amount, setAmount] = useState(0)
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (amount <= 0) {
      setError('المبلغ يجب أن يكون أكبر من صفر')
      return
    }
    if (!notes.trim()) {
      setError('يرجى كتابة بيان/ملاحظات المصروف لتوضيح البند')
      return
    }
    setLoading(true)
    try {
      await onSubmit({ amount, notes: notes.trim() })
      setAmount(0)
      setNotes('')
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل الحفظ')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="تسجيل مصروفات تشغيلية">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-2 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">
            {error}
          </div>
        )}
        <div>
          <label className="block text-sm font-medium mb-1">المبلغ (ج.م) *</label>
          <input
            type="number"
            min={0.01}
            step={0.01}
            value={amount || ''}
            onChange={(e) => setAmount(Number(e.target.value) || 0)}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900"
            placeholder="0.00"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">بيان البند / ملاحظات *</label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900"
            placeholder="مثال: إيجار المحل، فاتورة كهرباء، مرتبات موظفين..."
            required
          />
        </div>
        <div className="flex gap-2 pt-2">
          <button type="button" onClick={onClose} className="flex-1 py-2 rounded-lg border border-gray-300 dark:border-gray-600 font-medium">
            إلغاء
          </button>
          <button type="submit" disabled={loading} className="flex-1 py-2 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700 disabled:opacity-50">
            {loading ? 'جاري الحفظ...' : 'تسجيل سحب'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
