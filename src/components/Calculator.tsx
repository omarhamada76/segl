import React, { useState, useEffect, useRef } from 'react'
import { X } from 'lucide-react'

function evaluateSimpleEquation(eq: string): number {
  const tokens = eq.trim().split(/\s+/)
  if (tokens.length === 0 || tokens[0] === '') return 0
  
  const values: number[] = []
  const ops: string[] = []
  
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]
    if (['+', '-', '*', '/'].includes(t)) {
      ops.push(t)
    } else {
      let val = t
      let isPercent = false
      if (val.endsWith('%')) {
        val = val.slice(0, -1)
        isPercent = true
      }
      let num = Number(val)
      if (isNaN(num)) num = 0
      if (isPercent) {
        const previousOp = ops[ops.length - 1]
        const previousValue = values[values.length - 1] ?? 0

        if (previousOp === '+' || previousOp === '-') {
          num = previousValue * (num / 100)
        } else {
          num = num / 100
        }
      }

      values.push(num)
    }
  }
  
  let valIdx = 0
  const values2: number[] = []
  const ops2: string[] = []
  
  if (values.length > 0) {
    values2.push(values[0])
    valIdx = 1
  }
  
  for (let i = 0; i < ops.length; i++) {
    const op = ops[i]
    const nextVal = values[valIdx++] ?? 0
    if (op === '*' || op === '/') {
      const prevVal = values2.pop() ?? 0
      if (op === '*') {
        values2.push(prevVal * nextVal)
      } else {
        values2.push(nextVal !== 0 ? prevVal / nextVal : 0)
      }
    } else {
      ops2.push(op)
      values2.push(nextVal)
    }
  }
  
  let res = values2[0] ?? 0
  for (let i = 0; i < ops2.length; i++) {
    const op = ops2[i]
    const nextVal = values2[i + 1] ?? 0
    if (op === '+') {
      res += nextVal
    } else if (op === '-') {
      res -= nextVal
    }
  }
  
  return res
}

interface CalculatorProps {
  onClose: () => void
}

export default function Calculator({ onClose }: CalculatorProps) {
  const [display, setDisplay] = useState('0')
  const [equation, setEquation] = useState('')
  const [isFinished, setIsFinished] = useState(false)
  const [position, setPosition] = useState({ x: 24, y: window.innerHeight - 520 })
  const [dragging, setDragging] = useState(false)
  const calcRef = useRef<HTMLDivElement>(null)
  const dragOffset = useRef({ x: 0, y: 0 })

  const getCurrentToken = (value: string) => {
    const parts = value.trim().split(/\s+/)
    return parts[parts.length - 1] ?? ''
  }

  const handleInput = (val: string) => {
    if (isFinished) {
      if (['+', '-', '*', '/'].includes(val)) {
        setEquation(display + ' ' + val + ' ')
        setIsFinished(false)
        return
      } else {
        setDisplay(val)
        setEquation(val)
        setIsFinished(false)
        return
      }
    }

    const currentToken = getCurrentToken(equation)

    if (val === '.' && currentToken.includes('.')) {
      return
    }

    const hasOperatorContext = ['+', '-', '*', '/'].includes(currentToken)

    if (display === '0' && !['+', '-', '*', '/', '.', '%'].includes(val)) {
      setDisplay(val)

      if (!equation || hasOperatorContext) {
        setEquation((prev) => (hasOperatorContext ? prev + val : val))
      } else {
        setEquation(val)
      }
    } else if (display === '0' && val === '.') {
      setDisplay('0.')
      setEquation((prev) => (prev ? prev + '0.' : '0.'))
    } else {
      const nextDisplay = ['+', '-', '*', '/'].includes(currentToken)
        ? val
        : display + val

      setDisplay(nextDisplay)
      setEquation((prev) => prev + val)
    }
  }

  const handleClear = () => {
    setDisplay('0')
    setEquation('')
    setIsFinished(false)
  }

  const handleOperator = (op: string) => {
    if (!equation.trim() && op !== '-') {
      return
    }

    if (isFinished) {
      setEquation(display + ' ' + op + ' ')
      setIsFinished(false)
      setDisplay('0')
      return
    }
    // Prevent double operators
    const trimmed = equation.trim()

    if (!trimmed && op === '-') {
      setDisplay('-')
      setEquation('-')
      return
    }

    if (['+', '-', '*', '/'].includes(trimmed.slice(-1))) {
      setEquation(trimmed.slice(0, -1) + ' ' + op + ' ')
    } else {
      setEquation((prev) => prev + ' ' + op + ' ')
      setDisplay('0')
    }
  }

  const handleEqual = () => {
    try {
      if (!equation.trim()) return

      const result = evaluateSimpleEquation(equation)
      const rounded = Math.round(result * 10000) / 10000
      setDisplay(String(rounded))
      setEquation(String(rounded))
      setIsFinished(true)
    } catch {
      setDisplay('Error')
      setEquation('')
      setIsFinished(true)
    }
  }

  const handlePercentage = () => {
    if (isFinished) return

    const currentToken = getCurrentToken(equation)

    if (!currentToken || currentToken.endsWith('%')) {
      return
    }

    setDisplay((prev) => prev + '%')
    setEquation((prev) => prev + '%')
  }

  // Quick business operations
  const addTax = (percent: number) => {
    try {
      const base = evaluateSimpleEquation(equation)
      const res = base * (1 + percent / 100)
      const rounded = Math.round(res * 100) / 100
      setDisplay(String(rounded))
      setEquation(String(rounded))
      setIsFinished(true)
    } catch {
      setDisplay('Error')
    }
  }

  const applyDiscount = (percent: number) => {
    try {
      const base = evaluateSimpleEquation(equation)
      const res = base * (1 - percent / 100)
      const rounded = Math.round(res * 100) / 100
      setDisplay(String(rounded))
      setEquation(String(rounded))
      setIsFinished(true)
    } catch {
      setDisplay('Error')
    }
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handleInput(e.key)
      } else if (e.key === '.') {
        handleInput('.')
      } else if (['+', '-', '*', '/'].includes(e.key)) {
        handleOperator(e.key)
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault()
        handleEqual()
      } else if (e.key === 'Backspace') {
        setEquation((prev) => {
          const nextEquation = prev.slice(0, -1)
          const currentToken = getCurrentToken(nextEquation)

          setDisplay(currentToken || '0')

          if (!nextEquation.trim()) {
            setIsFinished(false)
          }

          return nextEquation
        })
      } else if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [equation, display, isFinished])

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!dragging || !calcRef.current) return

      const width = calcRef.current.offsetWidth
      const height = calcRef.current.offsetHeight

      const nextX = Math.min(
        Math.max(0, e.clientX - dragOffset.current.x),
        window.innerWidth - width,
      )

      const nextY = Math.min(
        Math.max(0, e.clientY - dragOffset.current.y),
        window.innerHeight - height,
      )

      setPosition({ x: nextX, y: nextY })
    }

    const handlePointerUp = () => {
      setDragging(false)
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
    }
  }, [dragging])

  const startDragging = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!calcRef.current) return

    const rect = calcRef.current.getBoundingClientRect()

    dragOffset.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    }

    setDragging(true)
  }

  return (
    <div
      ref={calcRef}
      style={{ left: position.x, top: position.y }}
      className="fixed w-80 glass-modal rounded-3xl shadow-2xl border border-white/20 dark:border-gray-700/40 p-4 z-50 text-gray-800 dark:text-gray-100 animate-slide-up animate-fade-in select-none"
      dir="rtl"
    >
      <div
        className="flex justify-between items-center mb-3 cursor-move"
        onPointerDown={startDragging}
      >
        <span className="text-xs font-bold tracking-wide text-gray-500 dark:text-gray-400">الآلة الحاسبة السريعة</span>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="bg-gray-50 dark:bg-black/20 rounded-2xl p-3 mb-3 text-left font-mono">
        <div className="text-[10px] text-gray-400 dark:text-gray-500 truncate min-h-[15px]" dir="ltr">
          {equation || ' '}
        </div>
        <div className="text-2xl font-bold truncate text-gray-800 dark:text-white" dir="ltr">
          {display}
        </div>
      </div>

      {/* Quick Business Buttons */}
      <div className="grid grid-cols-4 gap-1.5 mb-2.5">
        <button
          type="button"
          onClick={() => addTax(14)}
          className="py-1 px-2 text-[10px] font-bold rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 hover:scale-95 transition-transform"
        >
          +14% ضريبة
        </button>
        <button
          type="button"
          onClick={() => applyDiscount(10)}
          className="py-1 px-2 text-[10px] font-bold rounded-lg bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 hover:scale-95 transition-transform"
        >
          -10% خصم
        </button>
        <button
          type="button"
          onClick={() => applyDiscount(5)}
          className="py-1 px-2 text-[10px] font-bold rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 hover:scale-95 transition-transform"
        >
          -5% خصم
        </button>
        <button
          type="button"
          onClick={handleClear}
          className="py-1 px-2 text-[10px] font-bold rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:scale-95 transition-transform"
        >
          مسح (C)
        </button>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-4 gap-2 font-semibold">
        {[
          { label: '7', value: '7' },
          { label: '8', value: '8' },
          { label: '9', value: '9' },
          { label: '÷', value: '/', isOperator: true },

          { label: '4', value: '4' },
          { label: '5', value: '5' },
          { label: '6', value: '6' },
          { label: '×', value: '*', isOperator: true },

          { label: '1', value: '1' },
          { label: '2', value: '2' },
          { label: '3', value: '3' },
          { label: '-', value: '-', isOperator: true },

          { label: '0', value: '0' },
          { label: '.', value: '.' },
          { label: '%', value: '%', action: handlePercentage },
          { label: '+', value: '+', isOperator: true },
        ].map((btn) => (
          <button
            key={btn.label}
            type="button"
            onClick={() => {
              if (btn.action) btn.action()
              else if (btn.isOperator) handleOperator(btn.value)
              else handleInput(btn.value)
            }}
            className={`py-2 rounded-xl text-sm transition-all active:scale-95 ${
              btn.isOperator
                ? 'bg-blue-500 text-white hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700'
                : 'bg-gray-100/50 hover:bg-gray-100 dark:bg-gray-800/40 dark:hover:bg-gray-800 text-gray-800 dark:text-gray-200'
            }`}
          >
            {btn.label}
          </button>
        ))}

        <button
          type="button"
          onClick={handleEqual}
          className="col-span-4 py-2.5 rounded-xl bg-gradient-to-r from-primary-500 to-blue-600 hover:from-primary-600 hover:to-blue-700 text-white text-sm font-bold shadow-md active:scale-98 transition-all"
        >
          =
        </button>
      </div>
    </div>
  )
}
