/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import {
  formatAmountINR,
  formatDateDMY,
  WORKFLOW_STATUS,
} from '../config/nonPoExpenseConfig'
import {
  fetchMyNonPoRequests,
  fetchNonPoClaimDetail,
  clearClaimDetail,
  selectMyNonPoRequests,
  selectMyNonPoPagination,
  selectMyNonPoStats,
  selectMyNonPoLoading,
  selectMyNonPoError,
  selectNonPoClaimDetail,
  selectNonPoDetailLoading,
  selectNonPoDetailError,
} from '../../../store/slices/nonPoExpenseSlice'
import NonPoStatusBadge from './NonPoStatusBadge'
import NonPoUrgencyBadge from './NonPoUrgencyBadge'
import NonPoClaimDetailDrawer from './NonPoClaimDetailDrawer'
import NonPoBankPassbookModal from './NonPoBankPassbookModal'
import NonPoExpenseVoucherModal from './NonPoExpenseVoucherModal'

const NonPoMyRequests = ({
  role = 'employee',
  title = 'My Non-PO Expense Requests',
  createPath = '/dashboard/employee/non-po-expense-request',
  editPathPrefix = '/dashboard/employee/non-po-expense-request/edit',
}) => {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  // ─── Redux State ──────────────────────────────────────────────────────────
  const requests = useSelector(selectMyNonPoRequests)
  const pagination = useSelector(selectMyNonPoPagination)
  const stats = useSelector(selectMyNonPoStats)
  const loading = useSelector(selectMyNonPoLoading)
  const error = useSelector(selectMyNonPoError)
  const claimDetail = useSelector(selectNonPoClaimDetail)
  const detailLoading = useSelector(selectNonPoDetailLoading)
  const detailError = useSelector(selectNonPoDetailError)

  // Modals state
  const [selectedClaimId, setSelectedClaimId] = useState(null)
  const [selectedPassbookClaim, setSelectedPassbookClaim] = useState(null)
  const [selectedVoucherData, setSelectedVoucherData] = useState(null)

  const handleOpenDetail = (claimId) => {
    if (!claimId) return
    setSelectedClaimId(claimId)
    dispatch(fetchNonPoClaimDetail(claimId))
  }

  const handleCloseDetail = () => {
    setSelectedClaimId(null)
    dispatch(clearClaimDetail())
  }

  // ─── Filters & Pagination State (Server-Driven) ──────────────────────────
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [urgencyFilter, setUrgencyFilter] = useState('ALL')
  const [dateFilter, setDateFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  // Debounce search input to avoid excessive API calls while typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery)
      setCurrentPage(1)
    }, 350)
    return () => clearTimeout(timer)
  }, [searchQuery])

  // ─── Fetch Requests from API ──────────────────────────────────────────────
  const loadRequests = () => {
    dispatch(
      fetchMyNonPoRequests({
        search: debouncedSearch,
        status: statusFilter,
        urgency: urgencyFilter,
        date: dateFilter,
        page: currentPage,
        pageSize,
      })
    )
  }

  useEffect(() => {
    loadRequests()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, statusFilter, urgencyFilter, dateFilter, currentPage, pageSize])

  const hasActiveFilters = Boolean(
    searchQuery.trim() || statusFilter !== 'ALL' || urgencyFilter !== 'ALL' || dateFilter
  )

  const handleClearFilters = () => {
    setSearchQuery('')
    setDebouncedSearch('')
    setStatusFilter('ALL')
    setUrgencyFilter('ALL')
    setDateFilter('')
    setCurrentPage(1)
  }

  const totalPages = Math.max(1, pagination.totalPages || 1)
  const totalItems = pagination.totalItems ?? requests.length

  return (
    <div className="px-3 sm:px-4 py-4 sm:py-6 max-w-7xl mx-auto space-y-5 sm:space-y-6">

      {/* ── Page Header Strip ──────────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-green-700 via-green-600 to-emerald-600 rounded-2xl p-4 sm:p-6 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xl sm:text-2xl">📋</span>
            <h1 className="text-lg sm:text-2xl font-bold tracking-tight">{title}</h1>
          </div>
          <p className="text-green-100 text-xs sm:text-sm">
            Track and monitor the real-time approval status of your raised emergency and non-PO claims.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={loadRequests}
            disabled={loading}
            className="bg-green-800/50 hover:bg-green-800/70 text-white text-xs sm:text-sm font-semibold px-3 py-2.5 rounded-xl border border-white/20 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            title="Refresh list"
          >
            <span className={loading ? 'animate-spin inline-block' : ''}>↻</span>
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <NavLink
            to={createPath}
            className="bg-white text-green-800 text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl hover:bg-green-50 shadow-md transition flex items-center gap-2 whitespace-nowrap"
          >
            <span>➕</span> Raise Non-PO Request
          </NavLink>
        </div>
      </div>

      {/* ── Status KPI Counter Cards (From API Stats) ──────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-3.5">
        <div className="bg-white border border-gray-200 rounded-xl p-3.5 shadow-xs">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Claims</p>
          <p className="text-xl sm:text-2xl font-extrabold text-gray-800 mt-1">{stats.total ?? 0}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-3.5 shadow-xs">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Drafts</p>
          <p className="text-xl sm:text-2xl font-extrabold text-gray-600 mt-1">{stats.drafts ?? 0}</p>
        </div>
        <div className="border border-amber-200 rounded-xl p-3.5 shadow-xs bg-amber-50/30">
          <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider">In Approval</p>
          <p className="text-xl sm:text-2xl font-extrabold text-amber-700 mt-1">{stats.pending ?? 0}</p>
        </div>
        <div className="border border-green-200 rounded-xl p-3.5 shadow-xs bg-green-50/30">
          <p className="text-xs font-semibold text-green-700 uppercase tracking-wider">Approved</p>
          <p className="text-xl sm:text-2xl font-extrabold text-green-700 mt-1">{stats.approved ?? 0}</p>
        </div>
        <div className="border border-red-200 rounded-xl p-3.5 shadow-xs bg-red-50/30 col-span-2 sm:col-span-1">
          <p className="text-xs font-semibold text-red-700 uppercase tracking-wider">Rejected</p>
          <p className="text-xl sm:text-2xl font-extrabold text-red-700 mt-1">{stats.rejected ?? 0}</p>
        </div>
      </div>

      {/* ── API Error Banner ───────────────────────────────────────────────── */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-red-800 shadow-xs">
          <div className="flex items-start gap-3">
            <span className="text-xl">⚠️</span>
            <div>
              <p className="font-bold text-sm">Unable to load your Non-PO claims</p>
              <p className="text-xs text-red-600 mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={loadRequests}
            className="self-start sm:self-auto px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl transition cursor-pointer whitespace-nowrap"
          >
            ↻ Retry
          </button>
        </div>
      )}

      {/* ── Filter & Search Toolbar ────────────────────────────────────────── */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">

          {/* Search Box */}
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1">Search Claims</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
              <input
                type="text"
                placeholder="Claim ID, Site, Payee..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>

          {/* Status Dropdown Filter */}
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1">Workflow Status</label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setCurrentPage(1)
              }}
              className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value={WORKFLOW_STATUS.DRAFT}>Draft</option>
              <option value={WORKFLOW_STATUS.PENDING_RH}>Pending with Regional Head</option>
              <option value={WORKFLOW_STATUS.PENDING_AVP}>Pending with AVP</option>
              <option value={WORKFLOW_STATUS.PENDING_VP}>Pending with VP</option>
              <option value={WORKFLOW_STATUS.PENDING_AE}>Pending with Account Executive</option>
              <option value={WORKFLOW_STATUS.PENDING_AM}>Pending with Accounts Manager</option>
              <option value={WORKFLOW_STATUS.APPROVED_ACCOUNTS}>Approved (Accounts Processing)</option>
              <option value={WORKFLOW_STATUS.REJECTED}>Rejected</option>
            </select>
          </div>

          {/* Urgency Filter */}
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1">Urgency</label>
            <select
              value={urgencyFilter}
              onChange={(e) => {
                setUrgencyFilter(e.target.value)
                setCurrentPage(1)
              }}
              className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer"
            >
              <option value="ALL">All Urgencies</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="normal">Normal</option>
            </select>
          </div>

          {/* Date Filter & Clear */}
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1">Claim Date</label>
            <div className="flex gap-2">
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => {
                  setDateFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="px-3 py-1.5 text-xs font-semibold text-gray-600 hover:text-red-600 border border-gray-300 rounded-xl hover:bg-red-50 transition cursor-pointer whitespace-nowrap"
                  title="Reset all filters"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* ── Table Container ────────────────────────────────────────────────── */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto min-h-[300px]">
          <table className="w-full text-left text-sm min-w-[980px]">
            <thead className="bg-gray-50/80 text-gray-600 text-xs uppercase tracking-wider border-b border-gray-200">
              <tr>
                <th className="px-3 py-3.5 font-bold text-center w-14">Sr. No.</th>
                <th className="px-4 py-3.5 font-bold">Claim ID</th>
                <th className="px-4 py-3.5 font-bold">Claim Date</th>
                <th className="px-4 py-3.5 font-bold">Expense Type</th>
                <th className="px-4 py-3.5 font-bold">Site & Location</th>
                <th className="px-4 py-3.5 font-bold">Urgency</th>
                <th className="px-4 py-3.5 font-bold">Amount</th>
                <th className="px-4 py-3.5 font-bold">Workflow Status</th>
                <th className="px-4 py-3.5 font-bold">Current Stage</th>
                <th className="px-4 py-3.5 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs sm:text-sm">
              {loading ? (
                <tr>
                  <td colSpan={10} className="py-16 text-center text-gray-500">
                    <div className="inline-block w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin mb-3"></div>
                    <p className="font-medium text-sm">Loading your expense claims...</p>
                  </td>
                </tr>
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-16 text-center text-gray-500">
                    <span className="text-4xl block mb-2">📭</span>
                    <p className="font-bold text-gray-700 text-base">No Expense Claims Found</p>
                    <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
                      {hasActiveFilters
                        ? 'No claims match your selected filters. Try clearing them.'
                        : 'You have not submitted any Non-PO expense claims yet.'}
                    </p>
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={handleClearFilters}
                        className="mt-3 px-4 py-1.5 text-xs font-semibold text-green-700 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition cursor-pointer"
                      >
                        Clear All Filters
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                requests.map((req, index) => {
                  const isDraft = req.workflowStatus === WORKFLOW_STATUS.DRAFT
                  return (
                    <tr
                      key={req.claimId}
                      className="hover:bg-green-50/40 transition-colors"
                    >
                      {/* Sr. No. */}
                      <td className="px-3 py-3 text-center font-mono text-gray-500 font-semibold text-xs whitespace-nowrap">
                        {(currentPage - 1) * pageSize + index + 1}
                      </td>

                      {/* Claim ID */}
                      <td className="px-4 py-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleOpenDetail(req.claimId)}
                          className="font-mono font-bold text-green-700 hover:text-green-900 hover:underline cursor-pointer block text-left"
                          title="Click to view claim details"
                        >
                          {req.claimId}
                        </button>
                      </td>

                      {/* Claim Date */}
                      <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                        {formatDateDMY(req.claimDate)}
                      </td>

                      {/* Expense Type */}
                      <td className="px-4 py-3 text-gray-800 font-medium whitespace-nowrap">
                        <div>{req.expenseType}</div>
                        {req.categoryName && (
                          <div className="text-[11px] text-gray-400 font-normal truncate max-w-[200px]" title={req.categoryName}>
                            {req.categoryName}
                          </div>
                        )}
                        {req.billable === 'Yes' && (
                          <span className="mt-0.5 inline-block text-[10px] bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.5 rounded font-semibold">
                            Billable
                          </span>
                        )}
                      </td>

                      {/* Site */}
                      <td className="px-4 py-3 text-gray-600 max-w-xs truncate" title={req.siteName}>
                        <div className="font-medium text-gray-800 truncate">{req.siteName}</div>
                        <div className="text-[11px] text-gray-400 font-mono">{req.costCentre}</div>
                      </td>

                      {/* Urgency */}
                      <td className="px-4 py-3 whitespace-nowrap">
                        <NonPoUrgencyBadge urgency={req.urgency} />
                      </td>

                      {/* Amount */}
                      <td className="px-4 py-3 font-bold text-gray-900 whitespace-nowrap">
                        {formatAmountINR(req.amountRequested)}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3 whitespace-nowrap">
                        <NonPoStatusBadge status={req.workflowStatus} />
                      </td>

                      {/* Current Stage */}
                      <td className="px-4 py-3 text-xs font-semibold text-gray-600 whitespace-nowrap">
                        {req.currentStage}
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {req.expenseVoucher && (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedVoucherData({
                                  ...req.expenseVoucher,
                                  claim: req,
                                  isViewOnly: true,
                                })
                              }}
                              className="text-xs bg-emerald-50 text-emerald-800 border border-emerald-300 px-2.5 py-1.5 rounded-lg hover:bg-emerald-100 font-bold transition inline-flex items-center gap-1 shadow-2xs cursor-pointer"
                              title="View posted Expense Voucher"
                            >
                              <span>📑</span> Voucher
                            </button>
                          )}
                          {isDraft ? (
                            <button
                              type="button"
                              onClick={() => navigate(`${editPathPrefix}/${req.claimId}`)}
                              className="text-xs bg-amber-50 text-amber-700 border border-amber-300 px-3 py-1.5 rounded-lg hover:bg-amber-100 font-semibold transition inline-flex items-center gap-1 shadow-2xs cursor-pointer"
                            >
                              <span>✏️</span> Edit Draft
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleOpenDetail(req.claimId)}
                              className="text-xs bg-white text-green-700 border border-green-300 px-3 py-1.5 rounded-lg hover:bg-green-50 font-semibold transition shadow-2xs cursor-pointer"
                            >
                              View Details →
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ── Pagination Footer (Server-Driven) ──────────────────────────────── */}
        {!loading && totalItems > 0 && (
          <div className="bg-gray-50/70 border-t border-gray-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-gray-500">
              Showing{' '}
              <span className="font-semibold text-gray-700">
                {(currentPage - 1) * pageSize + 1}
              </span>{' '}
              to{' '}
              <span className="font-semibold text-gray-700">
                {Math.min(currentPage * pageSize, totalItems)}
              </span>{' '}
              of <span className="font-semibold text-gray-700">{totalItems}</span> claims
            </span>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5 text-gray-600">
                <span>Rows:</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value))
                    setCurrentPage(1)
                  }}
                  className="border border-gray-300 rounded-lg px-2 py-1 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-green-500 cursor-pointer"
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 border border-gray-300 rounded-lg text-gray-600 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed font-medium transition cursor-pointer"
                >
                  ‹ Previous
                </button>
                <span className="px-3 py-1.5 font-bold bg-green-50 text-green-700 border border-green-200 rounded-lg">
                  {currentPage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 border border-gray-300 rounded-lg text-gray-600 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed font-medium transition cursor-pointer"
                >
                  Next ›
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── MODALS & DRAWERS ── */}

      {/* 1. Claim Full Detail Drawer */}
      <NonPoClaimDetailDrawer
        isOpen={Boolean(selectedClaimId)}
        claim={claimDetail}
        isLoading={detailLoading}
        error={detailError}
        onRetry={() => selectedClaimId && dispatch(fetchNonPoClaimDetail(selectedClaimId))}
        canAction={false}
        onClose={handleCloseDetail}
        onOpenPassbook={(claim) => setSelectedPassbookClaim(claim)}
        onViewVoucher={(claim) => {
          if (claim.expenseVoucher) {
            setSelectedVoucherData({
              ...claim.expenseVoucher,
              claim,
              isViewOnly: true,
            })
          }
        }}
      />

      {/* 2. Bank Passbook Proof Modal */}
      <NonPoBankPassbookModal
        isOpen={Boolean(selectedPassbookClaim)}
        claim={selectedPassbookClaim}
        onClose={() => setSelectedPassbookClaim(null)}
      />

      {/* 3. Expense Voucher Modal (View Only for Employee) */}
      <NonPoExpenseVoucherModal
        isOpen={Boolean(selectedVoucherData)}
        voucherData={selectedVoucherData}
        isViewOnly={true}
        onClose={() => setSelectedVoucherData(null)}
      />
    </div>
  )
}

export default NonPoMyRequests
