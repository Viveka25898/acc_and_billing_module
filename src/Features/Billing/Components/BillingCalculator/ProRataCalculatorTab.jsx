import React, { useState, useMemo } from 'react'
import { Copy, Check, RotateCcw } from 'lucide-react'
import { calculateProRata, formatINR } from '../../utils/calculatorEngine'

const ProRataCalculatorTab = () => {
  const [rateType, setRateType] = useState('monthly')
  const [rate, setRate] = useState('')
  const [cycleDays, setCycleDays] = useState(30)
  const [presentDays, setPresentDays] = useState(30)
  const [headcount, setHeadcount] = useState(1)
  const [overtimeHours, setOvertimeHours] = useState(0)
  const [overtimeHourlyRate, setOvertimeHourlyRate] = useState(0)
  const [managementFeePercent, setManagementFeePercent] = useState(0)
  const [gstRate, setGstRate] = useState(18)
  const [copiedKey, setCopiedKey] = useState('')

  const result = useMemo(() => {
    try {
      return calculateProRata({
        rateType,
        rate,
        cycleDays,
        presentDays,
        headcount,
        overtimeHours,
        overtimeHourlyRate,
        managementFeePercent,
        gstRate,
      })
    } catch (err) {
      console.error('Pro-rata calculation error:', err)
      return {
        perDayRate: 0,
        baseManpowerAmount: 0,
        overtimeAmount: 0,
        subtotal: 0,
        managementFee: 0,
        taxableTotal: 0,
        gstAmount: 0,
        grandTotal: 0,
      }
    }
  }, [
    rateType,
    rate,
    cycleDays,
    presentDays,
    headcount,
    overtimeHours,
    overtimeHourlyRate,
    managementFeePercent,
    gstRate,
  ])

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
    setRateType('monthly')
    setRate('')
    setCycleDays(30)
    setPresentDays(30)
    setHeadcount(1)
    setOvertimeHours(0)
    setOvertimeHourlyRate(0)
    setManagementFeePercent(0)
    setGstRate(18)
  }

  return (
    <div className="space-y-3">
      {/* Rate Type & Cycle Presets */}
      <div className="flex items-center justify-between gap-2">
        <div className="bg-green-50 p-1 rounded-lg flex border border-green-200 flex-1">
          <button
            type="button"
            onClick={() => setRateType('monthly')}
            className={`flex-1 py-1 text-xs font-semibold rounded-md transition-colors ${
              rateType === 'monthly' ? 'bg-green-600 text-white shadow-sm' : 'text-green-800'
            }`}
          >
            Monthly Rate
          </button>
          <button
            type="button"
            onClick={() => setRateType('daily')}
            className={`flex-1 py-1 text-xs font-semibold rounded-md transition-colors ${
              rateType === 'daily' ? 'bg-green-600 text-white shadow-sm' : 'text-green-800'
            }`}
          >
            Daily Rate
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

      {/* Inputs Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block text-[11px] font-semibold text-gray-700 mb-1">
            {rateType === 'monthly' ? 'Monthly Rate (₹)' : 'Daily Rate (₹)'}
          </label>
          <input
            type="number"
            min="0"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            placeholder="e.g. 21355"
            className="w-full px-2.5 py-1.5 text-sm text-gray-900 placeholder:text-gray-400 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-gray-700 mb-1">Headcount</label>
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
            Cycle Days
          </label>
          <div className="flex gap-1">
            <input
              type="number"
              min="1"
              value={cycleDays}
              onChange={(e) => setCycleDays(e.target.value)}
              disabled={rateType === 'daily'}
              className="w-full px-2.5 py-1.5 text-sm text-gray-900 placeholder:text-gray-400 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white disabled:bg-gray-100"
            />
            {rateType === 'monthly' && (
              <div className="flex gap-0.5">
                {[26, 30, 31].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setCycleDays(d)}
                    className={`px-1.5 text-[10px] font-semibold rounded border ${
                      Number(cycleDays) === d
                        ? 'bg-green-600 text-white border-green-600'
                        : 'bg-white text-gray-600 border-gray-200 hover:bg-green-50'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-gray-700 mb-1">
            Present / Billed Days
          </label>
          <input
            type="number"
            min="0"
            step="0.5"
            value={presentDays}
            onChange={(e) => setPresentDays(e.target.value)}
            className="w-full px-2.5 py-1.5 text-sm text-gray-900 placeholder:text-gray-400 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-gray-700 mb-1">OT Hours</label>
          <input
            type="number"
            min="0"
            step="0.5"
            value={overtimeHours}
            onChange={(e) => setOvertimeHours(e.target.value)}
            className="w-full px-2.5 py-1.5 text-sm text-gray-900 placeholder:text-gray-400 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-gray-700 mb-1">
            OT Rate / Hr (₹)
          </label>
          <input
            type="number"
            min="0"
            value={overtimeHourlyRate}
            onChange={(e) => setOvertimeHourlyRate(e.target.value)}
            className="w-full px-2.5 py-1.5 text-sm text-gray-900 placeholder:text-gray-400 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-gray-700 mb-1">
            Mgmt / Service Fee (%)
          </label>
          <input
            type="number"
            min="0"
            step="0.5"
            value={managementFeePercent}
            onChange={(e) => setManagementFeePercent(e.target.value)}
            className="w-full px-2.5 py-1.5 text-sm text-gray-900 placeholder:text-gray-400 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-gray-700 mb-1">GST (%)</label>
          <input
            type="number"
            min="0"
            value={gstRate}
            onChange={(e) => setGstRate(e.target.value)}
            className="w-full px-2.5 py-1.5 text-sm text-gray-900 placeholder:text-gray-400 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
          />
        </div>
      </div>

      {/* Results */}
      <div className="bg-green-50/60 border border-green-200 rounded-xl p-2.5 space-y-1.5">
        {[
          { key: 'perDay', label: 'Per Day Rate', val: result.perDayRate },
          { key: 'base', label: 'Manpower Amount', val: result.baseManpowerAmount },
          { key: 'ot', label: 'Overtime Amount', val: result.overtimeAmount },
          { key: 'mgmt', label: `Mgmt Fee (${managementFeePercent || 0}%)`, val: result.managementFee },
          { key: 'taxable', label: 'Taxable Total', val: result.taxableTotal },
          { key: 'gst', label: `GST (${gstRate || 0}%)`, val: result.gstAmount },
        ].map((row) => (
          <div
            key={row.key}
            className="flex items-center justify-between py-1 px-2.5 bg-white rounded-lg border border-green-100"
          >
            <span className="text-xs text-gray-600">{row.label}</span>
            <div className="flex items-center gap-1.5">
              <span className="text-xs sm:text-sm font-semibold text-gray-900">
                {formatINR(row.val)}
              </span>
              <button
                type="button"
                onClick={() => handleCopy(row.key, row.val)}
                className="p-1 text-green-700 hover:bg-green-50 rounded"
                title="Copy"
              >
                {copiedKey === row.key ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              </button>
            </div>
          </div>
        ))}

        <div className="flex items-center justify-between py-2 px-3 bg-green-600 text-white rounded-lg font-bold">
          <span className="text-xs sm:text-sm">Grand Billable Total</span>
          <div className="flex items-center gap-1.5">
            <span className="text-sm sm:text-base">{formatINR(result.grandTotal)}</span>
            <button
              type="button"
              onClick={() => handleCopy('grand', result.grandTotal)}
              className="p-1 hover:bg-green-700 rounded"
              title="Copy Grand Total"
            >
              {copiedKey === 'grand' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProRataCalculatorTab
