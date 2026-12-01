import React, { useState, useMemo } from 'react'
import { Copy, Check, RotateCcw } from 'lucide-react'
import { calculateGstTds, formatINR } from '../../utils/calculatorEngine'

const GST_RATES = [0, 5, 12, 18, 28]

const GstTdsCalculatorTab = () => {
  const [amount, setAmount] = useState('')
  const [gstRate, setGstRate] = useState(18)
  const [mode, setMode] = useState('forward') // 'forward' | 'reverse'
  const [supplyType, setSupplyType] = useState('intra') // 'intra' | 'inter'
  const [tdsEnabled, setTdsEnabled] = useState(false)
  const [tdsRate, setTdsRate] = useState(2)
  const [copiedKey, setCopiedKey] = useState('')

  const result = useMemo(() => {
    try {
      return calculateGstTds({
        amount,
        gstRate,
        mode,
        supplyType,
        tdsEnabled,
        tdsRate,
      })
    } catch (err) {
      console.error('GST/TDS calculation error:', err)
      return {
        baseAmount: 0,
        cgst: 0,
        sgst: 0,
        igst: 0,
        totalGst: 0,
        grossTotal: 0,
        tdsAmount: 0,
        netPayable: 0,
      }
    }
  }, [amount, gstRate, mode, supplyType, tdsEnabled, tdsRate])

  const handleCopy = async (key, value) => {
    try {
      await navigator.clipboard.writeText(String(value))
      setCopiedKey(key)
      setTimeout(() => setCopiedKey(''), 1400)
    } catch (err) {
      console.error('Copy failed:', err)
    }
  }

  const handleReset = () => {
    setAmount('')
    setGstRate(18)
    setMode('forward')
    setSupplyType('intra')
    setTdsEnabled(false)
    setTdsRate(2)
  }

  const ResultRow = ({ label, value, rowKey, highlight = false }) => (
    <div
      className={`flex items-center justify-between py-1.5 px-2.5 rounded-lg ${
        highlight ? 'bg-green-600 text-white font-bold' : 'bg-white border border-green-100'
      }`}
    >
      <span className={`text-xs ${highlight ? 'text-green-50' : 'text-gray-600'}`}>{label}</span>
      <div className="flex items-center gap-1.5">
        <span className={`text-sm font-semibold ${highlight ? 'text-white' : 'text-gray-900'}`}>
          {formatINR(value)}
        </span>
        <button
          type="button"
          onClick={() => handleCopy(rowKey, value)}
          className={`p-1 rounded transition-colors ${
            highlight ? 'hover:bg-green-700 text-white' : 'hover:bg-green-50 text-green-700'
          }`}
          title="Copy amount"
        >
          {copiedKey === rowKey ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  )

  return (
    <div className="space-y-3">
      {/* Mode & Supply Type */}
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-green-50 p-1 rounded-lg flex border border-green-200">
          <button
            type="button"
            onClick={() => setMode('forward')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              mode === 'forward' ? 'bg-green-600 text-white shadow-sm' : 'text-green-800'
            }`}
          >
            + Add GST
          </button>
          <button
            type="button"
            onClick={() => setMode('reverse')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              mode === 'reverse' ? 'bg-green-600 text-white shadow-sm' : 'text-green-800'
            }`}
          >
            Reverse GST
          </button>
        </div>

        <div className="bg-green-50 p-1 rounded-lg flex border border-green-200">
          <button
            type="button"
            onClick={() => setSupplyType('intra')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              supplyType === 'intra' ? 'bg-green-600 text-white shadow-sm' : 'text-green-800'
            }`}
          >
            CGST+SGST
          </button>
          <button
            type="button"
            onClick={() => setSupplyType('inter')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              supplyType === 'inter' ? 'bg-green-600 text-white shadow-sm' : 'text-green-800'
            }`}
          >
            IGST
          </button>
        </div>
      </div>

      {/* Amount Input */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs font-semibold text-gray-700">
            {mode === 'forward' ? 'Taxable / Base Amount (₹)' : 'Total Inclusive Amount (₹)'}
          </label>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs text-green-700 hover:text-green-900 flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        </div>
        <input
          type="number"
          min="0"
          step="any"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Enter amount (e.g. 100000)"
          className="w-full px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
        />
      </div>

      {/* GST Rate Selector */}
      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1">GST Rate (%)</label>
        <div className="grid grid-cols-5 gap-1.5">
          {GST_RATES.map((rate) => (
            <button
              key={rate}
              type="button"
              onClick={() => setGstRate(rate)}
              className={`py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                Number(gstRate) === rate
                  ? 'bg-green-600 text-white border-green-600'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-green-50'
              }`}
            >
              {rate}%
            </button>
          ))}
        </div>
      </div>

      {/* Optional TDS */}
      <div className="bg-green-50/70 border border-green-200 rounded-lg p-2.5 space-y-2">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-xs font-semibold text-green-900 cursor-pointer">
            <input
              type="checkbox"
              checked={tdsEnabled}
              onChange={(e) => setTdsEnabled(e.target.checked)}
              className="accent-green-600 w-4 h-4 rounded"
            />
            Apply TDS Deduction (on Taxable Value)
          </label>
          {tdsEnabled && (
            <div className="flex items-center gap-1">
              {[1, 2, 10].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setTdsRate(r)}
                  className={`px-2 py-0.5 text-[11px] font-semibold rounded ${
                    Number(tdsRate) === r
                      ? 'bg-green-600 text-white'
                      : 'bg-white text-green-800 border border-green-300'
                  }`}
                >
                  {r}%
                </button>
              ))}
            </div>
          )}
        </div>
        {tdsEnabled && (
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-gray-600">Custom TDS %:</span>
            <input
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={tdsRate}
              onChange={(e) => setTdsRate(e.target.value)}
              className="w-20 px-2 py-1 text-xs text-gray-900 placeholder:text-gray-400 border border-green-300 rounded bg-white focus:outline-none focus:ring-1 focus:ring-green-500"
            />
            <span className="text-[11px] text-gray-500">(194C: 1%/2%, 194J: 10%)</span>
          </div>
        )}
      </div>

      {/* Breakdown Results */}
      <div className="bg-green-50/50 border border-green-200 rounded-xl p-2.5 space-y-1.5">
        <ResultRow label="Base Taxable Amount" value={result.baseAmount} rowKey="base" />
        {supplyType === 'intra' ? (
          <>
            <ResultRow label={`CGST (${Number(gstRate) / 2}%)`} value={result.cgst} rowKey="cgst" />
            <ResultRow label={`SGST (${Number(gstRate) / 2}%)`} value={result.sgst} rowKey="sgst" />
          </>
        ) : (
          <ResultRow label={`IGST (${gstRate}%)`} value={result.igst} rowKey="igst" />
        )}
        <ResultRow label="Total GST" value={result.totalGst} rowKey="totalGst" />
        <ResultRow
          label="Gross Invoice Total"
          value={result.grossTotal}
          rowKey="gross"
          highlight={!tdsEnabled}
        />
        {tdsEnabled && (
          <>
            <ResultRow label={`TDS Deducted (${tdsRate}%)`} value={result.tdsAmount} rowKey="tds" />
            <ResultRow
              label="Net Payable / Receivable"
              value={result.netPayable}
              rowKey="net"
              highlight
            />
          </>
        )}
      </div>
    </div>
  )
}

export default GstTdsCalculatorTab
