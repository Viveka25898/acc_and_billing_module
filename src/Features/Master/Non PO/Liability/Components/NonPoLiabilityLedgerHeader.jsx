import React from 'react'

const NonPoLiabilityLedgerHeader = ({ ledgerInfo, totalTransactions = 0, totalSites = 0 }) => {
  if (!ledgerInfo) return null

  const formatCurrency = (amount) => {
    const num = Number(amount || 0)
    return `₹${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  return (
    <div className="bg-gradient-to-br from-green-600 to-green-700 text-white p-5 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-semibold flex items-center gap-3">
          <span className="text-2xl sm:text-3xl">📒</span>
          <span>
            {ledgerInfo.glCode} - {ledgerInfo.accountName}
          </span>
        </h1>
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white/20 border border-white/30">
          {ledgerInfo.status || 'Active'}
        </span>
      </div>

      {/* Account Details Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="space-y-1">
          <div className="text-xs opacity-90">GL Account Code</div>
          <div className="text-sm font-semibold font-mono">{ledgerInfo.glCode}</div>
        </div>
        <div className="space-y-1">
          <div className="text-xs opacity-90">Parent GL Code</div>
          <div className="text-sm font-semibold font-mono">{ledgerInfo.parentGl}</div>
        </div>
        <div className="space-y-1">
          <div className="text-xs opacity-90">Account Type</div>
          <div className="text-sm font-semibold">{ledgerInfo.accountType}</div>
        </div>
        <div className="space-y-1">
          <div className="text-xs opacity-90">Financial Year</div>
          <div className="text-sm font-semibold">{ledgerInfo.financialYear}</div>
        </div>
        <div className="space-y-1">
          <div className="text-xs opacity-90">Period</div>
          <div className="text-sm font-semibold">{ledgerInfo.period}</div>
        </div>
        <div className="space-y-1">
          <div className="text-xs opacity-90">Total Sites</div>
          <div className="text-sm font-semibold">{totalSites}</div>
        </div>
        <div className="space-y-1">
          <div className="text-xs opacity-90">Total Transactions</div>
          <div className="text-sm font-semibold">{totalTransactions}</div>
        </div>
        <div className="space-y-1">
          <div className="text-xs opacity-90">Currency</div>
          <div className="text-sm font-semibold">{ledgerInfo.currency}</div>
        </div>
        <div className="space-y-1 sm:col-span-2 lg:col-span-4">
          <div className="text-xs opacity-90">Description</div>
          <div className="text-sm font-semibold">{ledgerInfo.description}</div>
        </div>
      </div>

      {/* Opening Balance Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-green-500/30 rounded-lg p-4 border border-green-400/40">
          <div className="text-xs opacity-90">
            Opening Balance ({ledgerInfo.openingBalanceDate})
          </div>
          <div className="text-xl lg:text-2xl font-bold mt-1">
            {formatCurrency(ledgerInfo.openingBalance)}
          </div>
          <div className="text-xs opacity-80 mt-1">
            {ledgerInfo.accountType} | Non-PO Payable Liability
          </div>
        </div>
      </div>
    </div>
  )
}

export default NonPoLiabilityLedgerHeader
