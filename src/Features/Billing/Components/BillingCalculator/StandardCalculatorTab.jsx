import React, { useState, useEffect, useCallback, useRef } from 'react'
import { Copy, Check, Delete, History, Trash2, Loader2 } from 'lucide-react'
import {
  evaluateExpression,
  formatINR,
  numberToINRWords,
  getCalculatorHistory,
  saveCalculatorHistoryItem,
  clearCalculatorHistory,
} from '../../utils/calculatorEngine'

const StandardCalculatorTab = ({ isActive }) => {
  const [expression, setExpression] = useState('')
  const [displayValue, setDisplayValue] = useState('0')
  const [lastResult, setLastResult] = useState(null)
  const [justEvaluated, setJustEvaluated] = useState(false)
  const [error, setError] = useState('')
  const [memory, setMemory] = useState(0)
  const [copied, setCopied] = useState(false)
  const [showWords, setShowWords] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [history, setHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)

  const containerRef = useRef(null)

  useEffect(() => {
    try {
      setHistoryLoading(true)
      const saved = getCalculatorHistory()
      setHistory(saved)
    } catch (err) {
      console.error('Error loading history:', err)
    } finally {
      setHistoryLoading(false)
    }
  }, [])

  const isOperator = (ch) => ['+', '-', '*', '/', '%'].includes(ch)

  const handleClearAll = useCallback(() => {
    try {
      setExpression('')
      setDisplayValue('0')
      setLastResult(null)
      setJustEvaluated(false)
      setError('')
    } catch (err) {
      console.error('Error clearing calculator:', err)
    }
  }, [])

  const handleBackspace = useCallback(() => {
    try {
      setError('')
      if (justEvaluated) {
        setExpression('')
        setDisplayValue('0')
        setJustEvaluated(false)
        return
      }
      setExpression((prev) => {
        const next = prev.slice(0, -1)
        if (!next) {
          setDisplayValue('0')
          return ''
        }
        const evalRes = evaluateExpression(next)
        if (evalRes.success) {
          setDisplayValue(String(evalRes.value))
        }
        return next
      })
    } catch (err) {
      console.error('Error on backspace:', err)
    }
  }, [justEvaluated])

  const appendInput = useCallback(
    (char) => {
      try {
        setError('')

        if (isOperator(char)) {
          setExpression((prev) => {
            const base = justEvaluated && lastResult !== null ? String(lastResult) : prev || '0'
            setJustEvaluated(false)
            const trimmed = base.trim()
            const lastChar = trimmed.slice(-1)
            if (isOperator(lastChar)) {
              return trimmed.slice(0, -1) + char
            }
            return trimmed + char
          })
          return
        }

        if (char === '.') {
          setExpression((prev) => {
            const base = justEvaluated ? '' : prev
            setJustEvaluated(false)
            // Prevent multiple dots in current number segment
            const parts = base.split(/[+\-*/%()]/)
            const currentSegment = parts[parts.length - 1] || ''
            if (currentSegment.includes('.')) return base
            const next = base === '' || isOperator(base.slice(-1)) ? `${base}0.` : `${base}.`
            setDisplayValue(next)
            return next
          })
          return
        }

        // Digits or parentheses
        setExpression((prev) => {
          const base = justEvaluated ? '' : prev
          setJustEvaluated(false)
          const next = base === '0' && char !== '(' && char !== ')' ? char : `${base}${char}`
          const evalRes = evaluateExpression(next)
          if (evalRes.success) {
            setDisplayValue(String(evalRes.value))
          } else {
            setDisplayValue(next)
          }
          return next
        })
      } catch (err) {
        console.error('Error appending input:', err)
        setError('Invalid input')
      }
    },
    [justEvaluated, lastResult]
  )

  const handleToggleSign = useCallback(() => {
    try {
      setError('')
      const current = Number(displayValue)
      if (!Number.isFinite(current) || current === 0) return
      const negated = String(-current)
      setExpression(negated)
      setDisplayValue(negated)
      setLastResult(-current)
    } catch (err) {
      console.error('Error toggling sign:', err)
    }
  }, [displayValue])

  const handleEvaluate = useCallback(() => {
    try {
      setError('')
      const targetExpr = expression || displayValue
      if (!targetExpr) return

      const res = evaluateExpression(targetExpr)
      if (!res.success) {
        setError(res.error || 'Invalid expression')
        return
      }

      setDisplayValue(String(res.value))
      setLastResult(res.value)
      setJustEvaluated(true)

      if (expression && /[+\-*/%()]/.test(expression)) {
        const updatedHistory = saveCalculatorHistoryItem({
          expression: expression.replace(/\*/g, '×').replace(/\//g, '÷'),
          result: res.value,
        })
        setHistory(updatedHistory)
      }
    } catch (err) {
      console.error('Error evaluating expression:', err)
      setError('Calculation failed')
    }
  }, [expression, displayValue])

  const handleMemory = (action) => {
    try {
      const currentVal = Number(displayValue) || 0
      if (action === 'MC') setMemory(0)
      if (action === 'MR') {
        const memStr = String(memory)
        setExpression((prev) => (justEvaluated || !prev ? memStr : `${prev}${memStr}`))
        setDisplayValue(memStr)
        setJustEvaluated(false)
      }
      if (action === 'M+') setMemory((m) => m + currentVal)
      if (action === 'M-') setMemory((m) => m - currentVal)
    } catch (err) {
      console.error('Memory error:', err)
    }
  }

  const handleCopy = async () => {
    try {
      const cleanVal = String(Number(displayValue) || 0)
      await navigator.clipboard.writeText(cleanVal)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch (err) {
      console.error('Copy failed:', err)
      setError('Could not copy to clipboard')
    }
  }

  const handleClearHistory = () => {
    try {
      setHistoryLoading(true)
      const cleared = clearCalculatorHistory()
      setHistory(cleared)
    } catch (err) {
      console.error('Failed to clear history:', err)
    } finally {
      setHistoryLoading(false)
    }
  }

  // Full Keyboard Support (0-9, +, -, *, /, %, ., (, ), Enter/=, Backspace, Delete/c)
  useEffect(() => {
    if (!isActive) return

    const onKeyDown = (e) => {
      try {
        // Do not hijack typing if user is focused on an input/textarea/select outside calculator
        const tag = document.activeElement?.tagName?.toLowerCase()
        const insideCalc = containerRef.current?.contains(document.activeElement)
        if ((tag === 'input' || tag === 'textarea' || tag === 'select') && !insideCalc) {
          return
        }

        const key = e.key
        if (/^[0-9]$/.test(key)) {
          e.preventDefault()
          appendInput(key)
        } else if (['+', '-', '*', '/', '%', '.', '(', ')'].includes(key)) {
          e.preventDefault()
          appendInput(key)
        } else if (key === 'Enter' || key === '=') {
          e.preventDefault()
          handleEvaluate()
        } else if (key === 'Backspace') {
          e.preventDefault()
          handleBackspace()
        } else if (key === 'Delete' || key.toLowerCase() === 'c') {
          e.preventDefault()
          handleClearAll()
        }
      } catch (err) {
        console.error('Keyboard handler error:', err)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isActive, appendInput, handleEvaluate, handleBackspace, handleClearAll])

  const numericDisplay = Number(displayValue)
  const formattedINR = Number.isFinite(numericDisplay) ? formatINR(numericDisplay) : displayValue

  const keypadRows = [
    [
      { label: 'AC', type: 'danger', onClick: handleClearAll },
      { label: '( )', type: 'func', onClick: () => appendInput(expression.includes('(') && !expression.includes(')') ? ')' : '(') },
      { label: '%', type: 'func', onClick: () => appendInput('%') },
      { label: '÷', type: 'op', onClick: () => appendInput('/') },
    ],
    [
      { label: '7', type: 'num', onClick: () => appendInput('7') },
      { label: '8', type: 'num', onClick: () => appendInput('8') },
      { label: '9', type: 'num', onClick: () => appendInput('9') },
      { label: '×', type: 'op', onClick: () => appendInput('*') },
    ],
    [
      { label: '4', type: 'num', onClick: () => appendInput('4') },
      { label: '5', type: 'num', onClick: () => appendInput('5') },
      { label: '6', type: 'num', onClick: () => appendInput('6') },
      { label: '−', type: 'op', onClick: () => appendInput('-') },
    ],
    [
      { label: '1', type: 'num', onClick: () => appendInput('1') },
      { label: '2', type: 'num', onClick: () => appendInput('2') },
      { label: '3', type: 'num', onClick: () => appendInput('3') },
      { label: '+', type: 'op', onClick: () => appendInput('+') },
    ],
    [
      { label: '+/-', type: 'num', onClick: handleToggleSign },
      { label: '0', type: 'num', onClick: () => appendInput('0') },
      { label: '.', type: 'num', onClick: () => appendInput('.') },
      { label: '=', type: 'equal', onClick: handleEvaluate },
    ],
  ]

  const getBtnClass = (type) => {
    switch (type) {
      case 'equal':
        return 'bg-green-600 hover:bg-green-700 active:bg-green-800 text-white font-bold shadow-sm'
      case 'op':
        return 'bg-green-100 hover:bg-green-200 active:bg-green-300 text-green-800 font-bold'
      case 'func':
        return 'bg-emerald-50 hover:bg-emerald-100 active:bg-emerald-200 text-green-700 font-semibold'
      case 'danger':
        return 'bg-red-50 hover:bg-red-100 active:bg-red-200 text-red-600 font-semibold'
      default:
        return 'bg-white hover:bg-green-50 active:bg-green-100 text-gray-800 font-semibold border border-gray-200'
    }
  }

  return (
    <div ref={containerRef} tabIndex={-1} className="outline-none space-y-3">
      {/* Display Screen */}
      <div className="bg-gradient-to-br from-green-50 to-white border border-green-200 rounded-xl p-3.5 shadow-inner">
        <div className="flex items-center justify-between text-xs text-gray-500 mb-1 min-h-[18px]">
          <span className="truncate font-mono">
            {expression ? expression.replace(/\*/g, '×').replace(/\//g, '÷') : 'Ready (Keyboard enabled)'}
          </span>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {memory !== 0 && (
              <span className="px-1.5 py-0.5 bg-green-100 text-green-700 rounded text-[10px] font-semibold">
                M: {formatINR(memory, false)}
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowHistory((v) => !v)}
              className={`p-1 rounded hover:bg-green-100 transition-colors ${
                showHistory ? 'text-green-700 bg-green-100' : 'text-gray-500'
              }`}
              title="Calculation History"
              aria-label="Toggle calculation history"
            >
              <History className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex items-end justify-between gap-2">
          <button
            type="button"
            onClick={handleBackspace}
            className="p-1.5 text-gray-400 hover:text-green-700 hover:bg-green-100 rounded-lg transition-colors"
            title="Backspace"
            aria-label="Backspace"
          >
            <Delete className="w-4 h-4" />
          </button>

          <div className="text-right flex-1 min-w-0">
            <div className="text-2xl sm:text-3xl font-bold text-gray-900 truncate font-mono">
              {displayValue}
            </div>
            <div className="text-xs font-medium text-green-700 truncate mt-0.5">
              {formattedINR}
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="p-1.5 text-green-700 hover:bg-green-100 rounded-lg transition-colors flex-shrink-0"
            title="Copy numeric value"
            aria-label="Copy result"
          >
            {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>

        {error && (
          <div className="mt-1.5 text-xs text-red-600 font-medium bg-red-50 px-2 py-1 rounded">
            {error}
          </div>
        )}

        {/* Amount in Words toggle */}
        <div className="mt-2 pt-1.5 border-t border-green-100 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowWords((w) => !w)}
            className="text-[11px] font-medium text-green-700 hover:text-green-900 underline"
          >
            {showWords ? 'Hide Amount in Words' : 'Show Amount in Words'}
          </button>
          {copied && <span className="text-[11px] text-green-600 font-medium">Copied!</span>}
        </div>
        {showWords && (
          <p className="mt-1 text-[11px] text-gray-600 leading-snug bg-white p-1.5 rounded border border-green-100">
            {numberToINRWords(numericDisplay)}
          </p>
        )}
      </div>

      {/* History Drawer */}
      {showHistory && (
        <div className="bg-white border border-green-200 rounded-xl p-2.5 max-h-40 overflow-y-auto shadow-sm">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-green-800">Recent Calculations</span>
            {history.length > 0 && (
              <button
                type="button"
                onClick={handleClearHistory}
                className="text-[11px] text-red-600 hover:text-red-700 flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" /> Clear
              </button>
            )}
          </div>
          {historyLoading ? (
            <div className="flex items-center justify-center py-3 text-green-600">
              <Loader2 className="w-4 h-4 animate-spin" />
            </div>
          ) : history.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-2">No history yet</p>
          ) : (
            <ul className="space-y-1">
              {history.map((item) => (
                <li
                  key={item.id}
                  onClick={() => {
                    setExpression(String(item.result))
                    setDisplayValue(String(item.result))
                    setJustEvaluated(false)
                    setShowHistory(false)
                  }}
                  className="flex items-center justify-between text-xs p-1.5 rounded hover:bg-green-50 cursor-pointer transition-colors"
                >
                  <span className="text-gray-500 truncate mr-2 font-mono">{item.expression}</span>
                  <span className="font-semibold text-green-700 flex-shrink-0">
                    = {formatINR(item.result)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Memory Row */}
      <div className="grid grid-cols-4 gap-1.5">
        {['MC', 'MR', 'M+', 'M-'].map((mBtn) => (
          <button
            key={mBtn}
            type="button"
            onClick={() => handleMemory(mBtn)}
            className="py-1.5 text-xs font-semibold text-green-800 bg-green-50 hover:bg-green-100 rounded-lg border border-green-200 transition-colors"
          >
            {mBtn}
          </button>
        ))}
      </div>

      {/* Keypad */}
      <div className="grid grid-cols-4 gap-2">
        {keypadRows.flat().map((btn) => (
          <button
            key={btn.label}
            type="button"
            onClick={btn.onClick}
            className={`min-h-[44px] sm:min-h-[46px] rounded-xl text-base sm:text-lg transition-all select-none ${getBtnClass(
              btn.type
            )}`}
          >
            {btn.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default StandardCalculatorTab
