import React, { useState } from 'react'

const NonPoPaymentTable = ({ data = [], onApprove }) => {
  const [selectedRows, setSelectedRows] = useState({})

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const all = {}
      data.forEach((r) => {
        all[r.id] = true
      })
      setSelectedRows(all)
    } else {
      setSelectedRows({})
    }
  }

  const handleSelectRow = (id) => {
    setSelectedRows((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const handleApprove = () => {
    const selected = data.filter((r) => selectedRows[r.id])
    if (selected.length > 0 && onApprove) {
      onApprove(selected)
      setSelectedRows({})
    }
  }

  const selectedList = data.filter((r) => selectedRows[r.id])
  const selectedCount = selectedList.length
  const selectedTotal = selectedList.reduce(
    (sum, r) => sum + (parseFloat(r.amountRequested) || 0),
    0
  )

  const getUrgencyBadge = (urgency) => {
    const key = (urgency || 'normal').toLowerCase()
    if (key === 'critical') {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-red-100 text-red-700 border border-red-200">
          ⚡ Critical
        </span>
      )
    }
    if (key === 'high') {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-100 text-amber-700 border border-amber-200">
          High
        </span>
      )
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-gray-100 text-gray-600 border border-gray-200">
        Normal
      </span>
    )
  }

  if (!data || data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center px-4">
        <div className="text-4xl mb-3">⚡</div>
        <p className="text-sm font-semibold text-gray-600">No pending Non-PO payment requests</p>
        <p className="text-xs text-gray-400 mt-1">
          Non-PO claims approved by Accounts Manager will appear here for payment disbursement.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-white relative">
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-xs sm:text-sm text-left whitespace-nowrap min-w-[1050px]">
          <thead className="bg-amber-50 text-gray-600 font-semibold border-b border-amber-100 sticky top-0 z-10">
            <tr>
              <th className="px-3 py-3 text-center w-12">
                <input
                  type="checkbox"
                  onChange={handleSelectAll}
                  checked={selectedCount === data.length && data.length > 0}
                  className="rounded text-amber-600 focus:ring-amber-500 w-4 h-4 cursor-pointer accent-amber-600"
                />
              </th>
              <th className="px-3 py-3 border-l border-amber-100/60">Claim ID & Date</th>
              <th className="px-3 py-3 border-l border-amber-100/60">Voucher No</th>
              <th className="px-3 py-3 border-l border-amber-100/60">Beneficiary / Requester</th>
              <th className="px-3 py-3 border-l border-amber-100/60">Site & Cost Centre</th>
              <th className="px-3 py-3 border-l border-amber-100/60">Expense & Urgency</th>
              <th className="px-3 py-3 border-l border-amber-100/60">Bank Details</th>
              <th className="px-3 py-3 border-l border-amber-100/60">Status</th>
              <th className="px-3 py-3 border-l border-amber-100/60 text-right pr-6">Amount (₹)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.map((row) => (
              <tr key={row.id} className="hover:bg-amber-50/40 transition-colors">
                <td className="px-3 py-3 text-center">
                  <input
                    type="checkbox"
                    checked={!!selectedRows[row.id]}
                    onChange={() => handleSelectRow(row.id)}
                    className="rounded text-amber-600 focus:ring-amber-500 w-4 h-4 cursor-pointer accent-amber-600"
                  />
                </td>
                <td className="px-3 py-3 border-l border-gray-50">
                  <div className="font-mono font-bold text-amber-700">{row.claimId}</div>
                  <div className="text-[11px] text-gray-400">{row.claimDate}</div>
                </td>
                <td className="px-3 py-3 border-l border-gray-50 font-mono text-gray-700">
                  <div>{row.voucherNo}</div>
                  <div className="text-[10px] text-gray-400">{row.voucherDate}</div>
                </td>
                <td className="px-3 py-3 border-l border-gray-50">
                  <div className="font-semibold text-gray-800">{row.beneficiaryName}</div>
                  <div className="text-[11px] text-gray-400">
                    By {row.employeeName} ({row.requesterRole})
                  </div>
                </td>
                <td className="px-3 py-3 border-l border-gray-50 max-w-[200px]">
                  <div className="font-medium text-gray-800 truncate" title={row.siteName}>
                    {row.siteName}
                  </div>
                  <div className="text-[11px] text-gray-500 font-mono">
                    {row.costCentre}
                    {row.billable === 'Yes' && (
                      <span className="ml-1.5 text-[10px] font-sans font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.2 rounded">
                        Billable
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-3 py-3 border-l border-gray-50">
                  <div className="font-medium text-gray-800 text-xs">{row.expenseType}</div>
                  <div className="mt-1">{getUrgencyBadge(row.urgency)}</div>
                </td>
                <td className="px-3 py-3 border-l border-gray-50 font-mono text-[11px]">
                  <div className="text-gray-700">A/C: {row.bankAccountNo || '—'}</div>
                  <div className="text-gray-400 uppercase">IFSC: {row.ifscCode || '—'}</div>
                </td>
                <td className="px-3 py-3 border-l border-gray-50">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-800 border border-blue-200">
                    {row.paymentStatus}
                  </span>
                </td>
                <td className="px-3 py-3 text-right pr-6 font-bold text-gray-800 border-l border-gray-50">
                  ₹
                  {(parseFloat(row.amountRequested) || 0).toLocaleString('en-IN', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Action Bar when rows are selected */}
      {selectedCount > 0 && (
        <div className="bg-amber-50 border-t border-amber-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-amber-900 font-medium">
            <strong>{selectedCount}</strong> claim(s) selected • Total Payable:{' '}
            <strong className="text-amber-800">
              ₹
              {selectedTotal.toLocaleString('en-IN', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </strong>
          </div>
          <button
            type="button"
            onClick={handleApprove}
            className="px-4 py-2 text-xs sm:text-sm font-bold text-white bg-amber-600 hover:bg-amber-700 active:scale-[0.98] rounded-xl shadow-sm transition cursor-pointer"
          >
            ✓ Approve & Generate Payment Files
          </button>
        </div>
      )}
    </div>
  )
}

export default NonPoPaymentTable
