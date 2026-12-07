import React from 'react'

const NonPoExpenseLedgerTable = ({ transactions = [], loading = false }) => {
  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined || amount === 0) return '—'
    return `₹${Number(amount).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`
  }

  const formatBalance = (amount, type = 'DR') => {
    const num = Number(amount || 0)
    return `₹${num.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} ${type}`
  }

  const getBadgeClass = (type) => {
    if (type === 'Opening') return 'bg-yellow-100 text-yellow-800'
    if (type === 'Expense Voucher') return 'bg-green-100 text-green-800'
    if (type === 'Reversal') return 'bg-red-100 text-red-800'
    return 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full text-xs md:text-sm min-w-[1320px]">
          <thead className="bg-green-600 text-white">
            <tr>
              <th className="px-3 py-3 text-left font-semibold uppercase tracking-wider text-xs">Date</th>
              <th className="px-3 py-3 text-left font-semibold uppercase tracking-wider text-xs">Voucher No</th>
              <th className="px-3 py-3 text-left font-semibold uppercase tracking-wider text-xs">Claim ID</th>
              <th className="px-3 py-3 text-left font-semibold uppercase tracking-wider text-xs">Type</th>
              <th className="px-3 py-3 text-left font-semibold uppercase tracking-wider text-xs">Cost Center</th>
              <th className="px-3 py-3 text-left font-semibold uppercase tracking-wider text-xs">Site</th>
              <th className="px-3 py-3 text-left font-semibold uppercase tracking-wider text-xs">Site State</th>
              <th className="px-3 py-3 text-left font-semibold uppercase tracking-wider text-xs">Expense Type</th>
              <th className="px-3 py-3 text-center font-semibold uppercase tracking-wider text-xs">Billable</th>
              <th className="px-3 py-3 text-left font-semibold uppercase tracking-wider text-xs">Client</th>
              <th className="px-3 py-3 text-left font-semibold uppercase tracking-wider text-xs">Beneficiary</th>
              <th className="px-3 py-3 text-right font-semibold uppercase tracking-wider text-xs">Debit (₹)</th>
              <th className="px-3 py-3 text-right font-semibold uppercase tracking-wider text-xs">Credit (₹)</th>
              <th className="px-3 py-3 text-right font-semibold uppercase tracking-wider text-xs">Balance (₹)</th>
              <th className="px-3 py-3 text-left font-semibold uppercase tracking-wider text-xs">Narration</th>
              <th className="px-3 py-3 text-left font-semibold uppercase tracking-wider text-xs">Approved By</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {loading ? (
              <tr>
                <td colSpan={16} className="py-12 text-center text-gray-500">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <span className="w-7 h-7 border-3 border-green-600 border-t-transparent rounded-full animate-spin"></span>
                    <span className="text-xs font-medium">Loading ledger entries...</span>
                  </div>
                </td>
              </tr>
            ) : transactions.length === 0 ? (
              <tr>
                <td colSpan={16} className="py-12 text-center text-gray-500">
                  No ledger transactions found matching your filters.
                </td>
              </tr>
            ) : (
              transactions.map((txn) => (
                <tr
                  key={txn.id}
                  className={
                    txn.rowType === 'opening'
                      ? 'bg-yellow-50/70 font-semibold'
                      : 'hover:bg-green-50/40 transition-colors'
                  }
                >
                  <td className="px-3 py-3 whitespace-nowrap text-gray-700">{txn.date}</td>
                  <td className="px-3 py-3 whitespace-nowrap font-mono font-semibold text-green-700">
                    {txn.voucherLink ? (
                      <a
                        href={txn.voucherLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline"
                      >
                        {txn.voucherNo}
                      </a>
                    ) : (
                      txn.voucherNo
                    )}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap font-mono text-gray-700">
                    {txn.claimId}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold ${getBadgeClass(
                        txn.entryType
                      )}`}
                    >
                      {txn.entryType}
                    </span>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap font-mono text-gray-700">
                    {txn.costCenter}
                  </td>
                  <td className="px-3 py-3 max-w-[180px] truncate text-gray-800" title={txn.site}>
                    {txn.site}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-gray-700">{txn.siteState}</td>
                  <td className="px-3 py-3 max-w-[170px] truncate text-gray-700" title={txn.expenseType}>
                    {txn.expenseType}
                  </td>
                  <td className="px-3 py-3 text-center whitespace-nowrap">
                    {txn.billable === 'Yes' ? (
                      <span className="inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-800">
                        Yes
                      </span>
                    ) : txn.billable === 'No' ? (
                      <span className="inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-700">
                        No
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-3 py-3 max-w-[160px] truncate text-gray-700" title={txn.clientName}>
                    {txn.clientName}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-gray-800 font-medium">
                    {txn.beneficiary}
                  </td>
                  <td className="px-3 py-3 text-right whitespace-nowrap font-semibold text-red-600">
                    {formatCurrency(txn.debit)}
                  </td>
                  <td className="px-3 py-3 text-right whitespace-nowrap font-semibold text-green-700">
                    {formatCurrency(txn.credit)}
                  </td>
                  <td className="px-3 py-3 text-right whitespace-nowrap font-bold text-gray-900">
                    {formatBalance(txn.balance, txn.balanceType)}
                  </td>
                  <td className="px-3 py-3 max-w-[220px] truncate text-gray-600" title={txn.narration}>
                    {txn.narration}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-gray-700">{txn.approvedBy}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default NonPoExpenseLedgerTable
