import React, { useState, useMemo } from 'react'
import { Copy, Check, RotateCcw } from 'lucide-react'
import {
  calculateArrearDiff,
  calculateMarginMarkup,
  formatINR,
} from '../../utils/calculatorEngine'

const ArrearMarginTab = () => {
  const [subMode, setSubMode] = useState('arrear') // 'arrear' | 'margin'
  const [copiedKey, setCopiedKey] = useState('')

  // Arrear state
  const [oldRate, setOldRate] = useState('')
  const [newRate, setNewRate] = useState('')
  const [cycleDays, setCycleDays] = useState(30)
  const [affectedDays, setAffectedDays] = useState(30)
  const [headcount, setHeadcount] = useState(1)
  const [gstRate, setGstRate] = useState(18)

  // Margin state
  const [costRate, setCostRate] = useState('')
  const [billingRate, setBillingRate] = useState('')

  const arrearResult = useMemo(() => {
    try {
      return calculateArrearDiff({
        oldRate,
        newRate,
        cycleDays,
        affectedDays,
        headcount,
        gstRate,
      })
    } catch (err) {
      console.error('Arrear calculation error:', err)
      return { rateDiffPerMonth: 0, perDayDiff: 0, arrearTaxable: 0, gstAmount: 0, totalArrear: 0 }
    }
  }, [oldRate, newRate, cycleDays, affectedDays, headcount, gstRate])

  const marginResult = useMemo(() => {
    try {
      return calculateMarginMarkup({ cost: costRate, billingRate })
    } catch (err) {
      console.error('Margin calculation error:', err)
      return { profit: 0, marginPercent: 0, markupPercent: 0 }
    }
  }, [costRate, billingRate])

  const handleCopy = async (key, val) => {
    try {
      await navigator.clipboard.writeText(String(val))
      setCopiedKey(key)
      setTimeout(() => setCopiedKey(''), 1400)
    } catch (err) {
      console.error('Copy failed:', err)
    }
  }

  const handleReset = () => {
    if (subMode === 'arrear') {
      setOldRate('')
      setNewRate('')
      setCycleDays(30)
      setAffectedDays(30)
      setHeadcount(1)
      setGstRate(18)
    } else {
      setCostRate('')
      setBillingRate('')
    }
  }

  return (
    <div className="space-y-3">
      {/* Sub-mode switcher */}
      <div className="flex items-center justify-between gap-2">
        <div className="bg-green-50 p-1 rounded-lg flex border border-green-200 flex-1">
          <button
            type="button"
            onClick={() => setSubMode('arrear')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              subMode === 'arrear' ? 'bg-green-600 text-white shadow-sm' : 'text-green-800'
            }`}
          >
            Arrear Rate Diff
          </button>
          <button
            type="button"
            onClick={() => setSubMode('margin')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              subMode === 'margin' ? 'bg-green-600 text-white shadow-sm' : 'text-green-800'
            }`}
          >
            Margin & Markup
          </button>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="text-xs text-green-700 hover:text-green-900 flex items-center gap-1 px-2 py-1"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      {subMode === 'arrear' ? (
        <>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Old Monthly Rate (₹)
              </label>
              <input
                type="number"
                min="0"
                value={oldRate}
                onChange={(e) => setOldRate(e.target.value)}
                placeholder="e.g. 19800"
                className="w-full px-2.5 py-1.5 text-sm text-gray-900 placeholder:text-gray-400 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                New Monthly Rate (₹)
              </label>
              <input
                type="number"
                min="0"
                value={newRate}
                onChange={(e) => setNewRate(e.target.value)}
                placeholder="e.g. 21500"
                className="w-full px-2.5 py-1.5 text-sm text-gray-900 placeholder:text-gray-400 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Cycle Days
              </label>
              <input
                type="number"
                min="1"
                value={cycleDays}
                onChange={(e) => setCycleDays(e.target.value)}
                className="w-full px-2.5 py-1.5 text-sm text-gray-900 placeholder:text-gray-400 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Affected Days
              </label>
              <input
                type="number"
                min="0"
                value={affectedDays}
                onChange={(e) => setAffectedDays(e.target.value)}
                className="w-full px-2.5 py-1.5 text-sm text-gray-900 placeholder:text-gray-400 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Headcount
              </label>
              <input
                type="number"
                min="0"
                value={headcount}
                onChange={(e) => setHeadcount(e.target.value)}
                className="w-full px-2.5 py-1.5 text-sm text-gray-900 placeholder:text-gray-400 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                GST (%)
              </label>
              <input
                type="number"
                min="0"
                value={gstRate}
                onChange={(e) => setGstRate(e.target.value)}
                className="w-full px-2.5 py-1.5 text-sm text-gray-900 placeholder:text-gray-400 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
              />
            </div>
          </div>

          <div className="bg-green-50/60 border border-green-200 rounded-xl p-2.5 space-y-1.5">
            {[
              { key: 'monthDiff', label: 'Monthly Rate Diff', val: arrearResult.rateDiffPerMonth },
              { key: 'dayDiff', label: 'Per Day Diff', val: arrearResult.perDayDiff },
              { key: 'taxable', label: 'Taxable Arrear Amount', val: arrearResult.arrearTaxable },
              { key: 'gst', label: `GST (${gstRate || 0}%)`, val: arrearResult.gstAmount },
            ].map((row) => (
              <div
                key={row.key}
                className="flex items-center justify-between py-1.5 px-2.5 bg-white rounded-lg border border-green-100"
              >
                <span className="text-xs text-gray-600">{row.label}</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-semibold text-gray-900">
                    {formatINR(row.val)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(row.key, row.val)}
                    className="p-1 text-green-700 hover:bg-green-50 rounded"
                  >
                    {copiedKey === row.key ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>
            ))}

            <div className="flex items-center justify-between py-2 px-3 bg-green-600 text-white rounded-lg font-bold">
              <span className="text-xs sm:text-sm">Total Arrear (Incl. GST)</span>
              <div className="flex items-center gap-1.5">
                <span className="text-sm sm:text-base">{formatINR(arrearResult.totalArrear)}</span>
                <button
                  type="button"
                  onClick={() => handleCopy('totalArrear', arrearResult.totalArrear)}
                  className="p-1 hover:bg-green-700 rounded"
                >
                  {copiedKey === 'totalArrear' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Cost / Payroll Expense (₹)
              </label>
              <input
                type="number"
                min="0"
                value={costRate}
                onChange={(e) => setCostRate(e.target.value)}
                placeholder="e.g. 18000"
                className="w-full px-2.5 py-2 text-sm text-gray-900 placeholder:text-gray-400 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Client Billing Rate (₹)
              </label>
              <input
                type="number"
                min="0"
                value={billingRate}
                onChange={(e) => setBillingRate(e.target.value)}
                placeholder="e.g. 22000"
                className="w-full px-2.5 py-2 text-sm text-gray-900 placeholder:text-gray-400 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
              />
            </div>
          </div>

          <div className="bg-green-50/60 border border-green-200 rounded-xl p-2.5 space-y-1.5">
            <div className="flex items-center justify-between py-2 px-3 bg-green-600 text-white rounded-lg font-bold">
              <span className="text-xs sm:text-sm">Gross Profit</span>
              <div className="flex items-center gap-1.5">
                <span className="text-sm sm:text-base">{formatINR(marginResult.profit)}</span>
                <button
                  type="button"
                  onClick={() => handleCopy('profit', marginResult.profit)}
                  className="p-1 hover:bg-green-700 rounded"
                >
                  {copiedKey === 'profit' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between py-1.5 px-2.5 bg-white rounded-lg border border-green-100">
              <span className="text-xs text-gray-600">Profit Margin % (on Billing)</span>
              <span className="text-sm font-bold text-green-700">{marginResult.marginPercent}%</span>
            </div>

            <div className="flex items-center justify-between py-1.5 px-2.5 bg-white rounded-lg border border-green-100">
              <span className="text-xs text-gray-600">Markup % (on Cost)</span>
              <span className="text-sm font-bold text-green-700">{marginResult.markupPercent}%</span>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default ArrearMarginTab
