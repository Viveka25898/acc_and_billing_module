import React, { useState, useEffect } from 'react'
import { X, Calculator, Percent, Users, TrendingUp, Loader2 } from 'lucide-react'
import StandardCalculatorTab from './StandardCalculatorTab'
import GstTdsCalculatorTab from './GstTdsCalculatorTab'
import ProRataCalculatorTab from './ProRataCalculatorTab'
import ArrearMarginTab from './ArrearMarginTab'

const TABS = [
  { id: 'standard', label: 'Standard', icon: Calculator },
  { id: 'gst', label: 'GST & TDS', icon: Percent },
  { id: 'prorata', label: 'Pro-Rata', icon: Users },
  { id: 'arrear', label: 'Arrear', icon: TrendingUp },
]

const BillingCalculatorModal = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState('standard')
  const [isSwitching, setIsSwitching] = useState(false)

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleTabChange = (tabId) => {
    try {
      if (tabId === activeTab) return
      setIsSwitching(true)
      setActiveTab(tabId)
      setTimeout(() => setIsSwitching(false), 120)
    } catch (err) {
      console.error('Tab switch error:', err)
      setIsSwitching(false)
    }
  }

  return (
    <>
      {/* Subtle backdrop only on mobile so desktop stays non-blocking side-by-side */}
      <div
        className="fixed inset-0 bg-black/30 z-40 sm:hidden"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-label="Billing Calculator"
        className="fixed z-50 inset-x-2 bottom-2 top-16 sm:inset-auto sm:top-16 sm:right-4 md:right-6 sm:w-[390px] sm:max-h-[calc(100vh-5rem)] bg-white text-gray-900 rounded-2xl shadow-2xl border border-green-200 flex flex-col overflow-hidden"
      >
        {/* Header - Green & White Theme */}
        <div className="bg-green-600 text-white px-4 py-3 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-white/15 rounded-lg">
              <Calculator className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold leading-tight">Billing Calculator</h3>
              <p className="text-[10px] text-green-100">Keyboard & Click Ready • Esc to close</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-green-700 transition-colors text-white"
            aria-label="Close calculator"
            title="Close (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="bg-green-50 border-b border-green-200 px-2 py-1.5 grid grid-cols-4 gap-1 flex-shrink-0">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                className={`flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-lg text-xs font-semibold transition-all ${
                  active
                    ? 'bg-green-600 text-white shadow-sm'
                    : 'text-green-800 hover:bg-green-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* Body */}
        <div className="p-3.5 overflow-y-auto flex-1 bg-white">
          {isSwitching ? (
            <div className="flex items-center justify-center py-12 text-green-600">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : (
            <>
              {activeTab === 'standard' && <StandardCalculatorTab isActive={isOpen && activeTab === 'standard'} />}
              {activeTab === 'gst' && <GstTdsCalculatorTab />}
              {activeTab === 'prorata' && <ProRataCalculatorTab />}
              {activeTab === 'arrear' && <ArrearMarginTab />}
            </>
          )}
        </div>
      </aside>
    </>
  )
}

export default BillingCalculatorModal
