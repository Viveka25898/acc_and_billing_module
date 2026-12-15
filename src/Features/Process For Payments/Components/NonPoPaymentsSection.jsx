import React, { useState, useMemo } from 'react'
import { toast } from 'react-toastify'
import UploadPaymentFile from './UploadPaymentFile'
import NonPoPaymentTable from './NonPoPaymentTable'
import PaymentBankSelectionModal from './PaymentBankSelectionModal'
import { MOCK_PENDING_NON_PO_PAYMENTS } from '../data/nonPoPaymentMockData'

const NonPoPaymentsSection = () => {
  const [requests, setRequests] = useState(MOCK_PENDING_NON_PO_PAYMENTS)

  // Filters State
  const [searchQuery, setSearchQuery] = useState('')
  const [urgencyFilter, setUrgencyFilter] = useState('all')
  const [expenseTypeFilter, setExpenseTypeFilter] = useState('all')
  const [costCenterFilter, setCostCenterFilter] = useState('all')

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  // Bank Selection Modal State (for Approve flow)
  const [isBankModalOpen, setIsBankModalOpen] = useState(false)
  const [pendingApproveRows, setPendingApproveRows] = useState([])
  const [pendingSummaryRows, setPendingSummaryRows] = useState([])

  // Dynamic Filter Options from current dataset
  const expenseTypeOptions = useMemo(() => {
    return Array.from(new Set(requests.map((r) => r.expenseType).filter(Boolean)))
  }, [requests])

  const costCenterOptions = useMemo(() => {
    return Array.from(new Set(requests.map((r) => r.costCentre).filter(Boolean)))
  }, [requests])

  // Filtered Requests
  const filteredRequests = useMemo(() => {
    return requests.filter((req) => {
      if (urgencyFilter !== 'all' && req.urgency !== urgencyFilter) return false
      if (expenseTypeFilter !== 'all' && req.expenseType !== expenseTypeFilter) return false
      if (costCenterFilter !== 'all' && req.costCentre !== costCenterFilter) return false
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim()
        const hay = [
          req.claimId,
          req.voucherNo,
          req.beneficiaryName,
          req.employeeName,
          req.siteName,
          req.costCentre,
        ]
          .join(' ')
          .toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [requests, urgencyFilter, expenseTypeFilter, costCenterFilter, searchQuery])

  // Paginated Slice
  const totalItems = filteredRequests.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const safePage = Math.min(currentPage, totalPages)

  const paginatedRequests = useMemo(() => {
    const start = (safePage - 1) * pageSize
    return filteredRequests.slice(start, start + pageSize)
  }, [filteredRequests, safePage, pageSize])

  // KPI Totals
  const totalAmountPayable = useMemo(() => {
    return filteredRequests.reduce((sum, r) => sum + (parseFloat(r.amountRequested) || 0), 0)
  }, [filteredRequests])

  const criticalCount = useMemo(() => {
    return filteredRequests.filter((r) => (r.urgency || '').toLowerCase() === 'critical').length
  }, [filteredRequests])

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
      urgencyFilter !== 'all' ||
      expenseTypeFilter !== 'all' ||
      costCenterFilter !== 'all'
  )

  const handleResetFilters = () => {
    setSearchQuery('')
    setUrgencyFilter('all')
    setExpenseTypeFilter('all')
    setCostCenterFilter('all')
    setCurrentPage(1)
  }

  const handleRefresh = () => {
    setRequests([...MOCK_PENDING_NON_PO_PAYMENTS])
    toast.info('Refreshed Non-PO pending payments list.')
  }

  const handleFileUpload = (file) => {
    toast.info(`Selected "${file?.name}" — payment file upload API will be connected next.`)
  }

  const handleApproveSelected = (selectedRows = []) => {
    if (!selectedRows.length) return
    setPendingApproveRows(selectedRows)
    setPendingSummaryRows(
      selectedRows.map((r) => ({
        'Beneficiary Name': r.beneficiaryName,
        'Claim ID': r.claimId,
        'Approved Amount': parseFloat(r.amountRequested) || 0,
      }))
    )
    setIsBankModalOpen(true)
  }

  const handleBankConfirm = (bank) => {
    const ids = new Set(pendingApproveRows.map((r) => r.id))
    setRequests((prev) => prev.filter((r) => !ids.has(r.id)))
    setIsBankModalOpen(false)
    setPendingApproveRows([])
    setPendingSummaryRows([])
    toast.success(
      `Processed ${ids.size} Non-PO payment(s) via ${bank?.bankName || bank?.bankCode || 'selected bank'} (Demo Mode).`
    )
  }

  return (
    <div className="space-y-4">
      {/* Top Banner & Upload */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-amber-600 to-amber-500 px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">Process Non-PO Payments</h2>
            <p className="text-amber-100 text-xs mt-0.5">
              Upload a bank payment file or approve from the pending Non-PO claims list below
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleRefresh}
              className="text-xs font-semibold px-3 py-1.5 rounded-full bg-amber-700/60 hover:bg-amber-700 text-white border border-amber-400/40 transition flex items-center gap-1 cursor-pointer"
              title="Refresh Pending Requests"
            >
              <span>🔄</span> Refresh
            </button>
            <button
              type="button"
              disabled
              className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold px-3.5 py-1.5 sm:py-2 rounded-full bg-amber-400/70 text-amber-100 cursor-not-allowed border border-amber-300/40 opacity-80"
              title="Available after generating payment files"
            >
              ⬇ Download Files
            </button>
          </div>
        </div>
        <div className="p-4">
          <UploadPaymentFile onFileUpload={handleFileUpload} uploading={false} />
        </div>
      </div>

      {/* Metric Cards Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
              Total Pending Claims
            </span>
            <p className="text-lg font-bold text-gray-800 mt-0.5">{totalItems}</p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 font-bold text-sm">
            ⚡
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
              Total Amount Payable
            </span>
            <p className="text-lg font-bold text-amber-700 mt-0.5">
              ₹{totalAmountPayable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 font-bold text-sm">
            💰
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
              Critical Urgency
            </span>
            <p className="text-lg font-bold text-red-600 mt-0.5">{criticalCount}</p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center text-red-600 font-bold text-sm">
            🔥
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="Search Claim ID, Voucher, Payee, Site..."
              className="w-full pl-8 pr-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 bg-gray-50/50"
            />
            <span className="absolute left-2.5 top-2.5 text-gray-400 text-xs pointer-events-none">
              🔍
            </span>
          </div>

          <select
            value={urgencyFilter}
            onChange={(e) => {
              setUrgencyFilter(e.target.value)
              setCurrentPage(1)
            }}
            className="w-full py-2 px-3 text-xs sm:text-sm border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white cursor-pointer"
          >
            <option value="all">All Urgencies</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="normal">Normal</option>
          </select>

          <select
            value={expenseTypeFilter}
            onChange={(e) => {
              setExpenseTypeFilter(e.target.value)
              setCurrentPage(1)
            }}
            className="w-full py-2 px-3 text-xs sm:text-sm border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white cursor-pointer"
          >
            <option value="all">All Expense Types</option>
            {expenseTypeOptions.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <select
              value={costCenterFilter}
              onChange={(e) => {
                setCostCenterFilter(e.target.value)
                setCurrentPage(1)
              }}
              className="flex-1 py-2 px-3 text-xs sm:text-sm border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white cursor-pointer"
            >
              <option value="all">All Cost Centers</option>
              {costCenterOptions.map((cc) => (
                <option key={cc} value={cc}>
                  {cc}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-3 py-2 text-xs font-semibold text-gray-600 hover:text-red-600 bg-gray-100 hover:bg-red-50 rounded-xl transition cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
        <div className="p-3 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-xs sm:text-sm font-semibold text-gray-700">
            Pending Non-PO Payment Requests
            <span className="text-xs font-normal text-gray-400 ml-2">
              (Page {safePage} of {totalPages} — {paginatedRequests.length} items)
            </span>
          </h3>
        </div>

        <div className="min-h-[280px]">
          <NonPoPaymentTable data={paginatedRequests} onApprove={handleApproveSelected} />
        </div>

        {/* Responsive Pagination Bar */}
        <div className="border-t border-gray-100 p-3 bg-gray-50/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="text-gray-600">
            Showing{' '}
            <strong className="text-gray-800">
              {totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1}
            </strong>{' '}
            to{' '}
            <strong className="text-gray-800">
              {Math.min(safePage * pageSize, totalItems)}
            </strong>{' '}
            of <strong className="text-gray-800">{totalItems}</strong> claims
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-gray-600">
              <span>Rows:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value))
                  setCurrentPage(1)
                }}
                className="border border-gray-200 rounded-lg px-2 py-1 text-xs bg-white cursor-pointer"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
                className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-all ${
                  safePage > 1
                    ? 'bg-white border border-gray-200 text-gray-700 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-300 shadow-sm cursor-pointer'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-100'
                }`}
              >
                ◄ Prev
              </button>

              <span className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-amber-600 text-white shadow-sm">
                {safePage} / {totalPages}
              </span>

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage >= totalPages}
                className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-all ${
                  safePage < totalPages
                    ? 'bg-white border border-gray-200 text-gray-700 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-300 shadow-sm cursor-pointer'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-100'
                }`}
              >
                Next ►
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bank Selection Modal */}
      {isBankModalOpen && (
        <PaymentBankSelectionModal
          isOpen={isBankModalOpen}
          onClose={() => {
            setIsBankModalOpen(false)
            setPendingApproveRows([])
            setPendingSummaryRows([])
          }}
          onBankSelect={handleBankConfirm}
          requestData={pendingSummaryRows}
          paymentType="nonPo"
        />
      )}
    </div>
  )
}

export default NonPoPaymentsSection
