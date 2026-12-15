import React, { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  getNonPoLedgerSummary,
  getNonPoLedgerEntries,
} from '../../../utils/nonPoLedgerService'
import NonPoExpenseLedgerHeader from '../Components/NonPoExpenseLedgerHeader'
import NonPoExpenseLedgerFilter from '../Components/NonPoExpenseLedgerFilter'
import NonPoExpenseLedgerTable from '../Components/NonPoExpenseLedgerTable'
import NonPoExpenseLedgerFooter from '../Components/NonPoExpenseLedgerFooter'

const GL_CODE = 'X2003001'

const NonPoExpenseLedgerPage = () => {
  const [searchParams, setSearchParams] = useSearchParams()

  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1)
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20', 10) || 20))
  const fromDate = searchParams.get('fromDate') || ''
  const toDate = searchParams.get('toDate') || ''
  const entryType = searchParams.get('entryType') || 'All'
  const costCenter = searchParams.get('costCenter') || 'All'
  const siteState = searchParams.get('siteState') || 'All'
  const billable = searchParams.get('billable') || 'All'
  const searchQuery = searchParams.get('search') || ''

  const [filters, setFilters] = useState({
    fromDate,
    toDate,
    entryType,
    costCenter,
    siteState,
    billable,
    searchText: searchQuery,
  })

  // Sync local filter state when URL changes externally
  useEffect(() => {
    setFilters({
      fromDate,
      toDate,
      entryType,
      costCenter,
      siteState,
      billable,
      searchText: searchQuery,
    })
  }, [fromDate, toDate, entryType, costCenter, siteState, billable, searchQuery])

  // Debounced URL update when filters change
  const updateSearchParams = useCallback(
    (nextFilters, nextPage = 1, nextLimit = limit) => {
      const next = {}
      if (nextPage > 1) next.page = String(nextPage)
      if (nextLimit !== 20) next.limit = String(nextLimit)
      if (nextFilters.fromDate) next.fromDate = nextFilters.fromDate
      if (nextFilters.toDate) next.toDate = nextFilters.toDate
      if (nextFilters.entryType && nextFilters.entryType !== 'All') next.entryType = nextFilters.entryType
      if (nextFilters.costCenter && nextFilters.costCenter !== 'All') next.costCenter = nextFilters.costCenter
      if (nextFilters.siteState && nextFilters.siteState !== 'All') next.siteState = nextFilters.siteState
      if (nextFilters.billable && nextFilters.billable !== 'All') next.billable = nextFilters.billable
      if (nextFilters.searchText && nextFilters.searchText.trim()) next.search = nextFilters.searchText.trim()
      setSearchParams(next)
    },
    [limit, setSearchParams]
  )

  const handleFilterChange = (nextFilters) => {
    setFilters(nextFilters)
    // Immediate sync for dropdowns/dates; search text is debounced below
    if (nextFilters.searchText === filters.searchText) {
      updateSearchParams(nextFilters, 1, limit)
    }
  }

  // Debounce search text into URL
  useEffect(() => {
    if (filters.searchText === searchQuery) return
    const timer = setTimeout(() => {
      updateSearchParams(filters, 1, limit)
    }, 350)
    return () => clearTimeout(timer)
  }, [filters, searchQuery, limit, updateSearchParams])

  const handleReset = () => {
    const cleared = {
      fromDate: '',
      toDate: '',
      entryType: 'All',
      costCenter: 'All',
      siteState: 'All',
      billable: 'All',
      searchText: '',
    }
    setFilters(cleared)
    setSearchParams({})
  }

  // ─── API Data State ─────────────────────────────────────────────────────────
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [headerInfo, setHeaderInfo] = useState(null)
  const [summary, setSummary] = useState({
    openingBalance: 0,
    totalDebit: 0,
    totalCredit: 0,
    closingBalance: 0,
    balanceType: 'DR',
  })
  const [filterOptions, setFilterOptions] = useState({
    costCenters: [],
    siteStates: [],
  })
  const [entries, setEntries] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    totalItems: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
  })

  const loadLedger = useCallback(async () => {
    if (fromDate && toDate && fromDate > toDate) {
      setError('From Date cannot be greater than To Date.')
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const commonParams = {
        fromDate,
        toDate,
        costCenter,
        siteState,
        billable,
        includeReversed: false,
      }

      const [summaryRes, entriesRes] = await Promise.all([
        getNonPoLedgerSummary('expense', GL_CODE, commonParams),
        getNonPoLedgerEntries('expense', GL_CODE, {
          ...commonParams,
          entryType,
          search: searchQuery,
          page,
          limit,
        }),
      ])

      setHeaderInfo(summaryRes.headerDetails)
      setSummary(summaryRes.summaryCards)
      setFilterOptions(summaryRes.filterOptions)
      setEntries(entriesRes.entries)
      setPagination(entriesRes.pagination)
    } catch (err) {
      setError(err?.message || 'Failed to load Non-PO Expense Ledger.')
    } finally {
      setLoading(false)
    }
  }, [fromDate, toDate, costCenter, siteState, billable, entryType, searchQuery, page, limit])

  useEffect(() => {
    loadLedger()
  }, [loadLedger])

  return (
    <div className="min-h-screen bg-gray-100 p-2 sm:p-4 lg:p-6">
      <div className="max-w-7xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
        <NonPoExpenseLedgerHeader
          ledgerInfo={headerInfo}
          totalTransactions={headerInfo?.totalTransactions ?? 0}
          totalSites={headerInfo?.totalSites ?? 0}
        />

        <NonPoExpenseLedgerFilter
          filters={filters}
          onFilterChange={handleFilterChange}
          onReset={handleReset}
          costCenters={filterOptions.costCenters}
          siteStates={filterOptions.siteStates}
        />

        {error && (
          <div className="mx-4 sm:mx-6 lg:mx-8 mt-4 bg-red-50 border border-red-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-red-800">
            <div className="flex items-start gap-2.5 text-xs sm:text-sm">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={loadLedger}
              className="self-start sm:self-auto px-4 py-1.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg transition cursor-pointer"
            >
              ↻ Retry
            </button>
          </div>
        )}

        <NonPoExpenseLedgerTable transactions={entries} loading={loading} />

        {/* Pagination Bar */}
        {!loading && pagination.totalItems > 0 && (
          <div className="px-4 sm:px-6 lg:px-8 pb-4 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-600">
            <span>
              Showing{' '}
              <strong className="text-gray-800">
                {(pagination.page - 1) * pagination.limit + 1}
              </strong>{' '}
              to{' '}
              <strong className="text-gray-800">
                {Math.min(pagination.page * pagination.limit, pagination.totalItems)}
              </strong>{' '}
              of <strong className="text-gray-800">{pagination.totalItems}</strong> entries
            </span>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span>Rows:</span>
                <select
                  value={limit}
                  onChange={(e) => updateSearchParams(filters, 1, Number(e.target.value))}
                  className="border border-gray-300 rounded-md px-2 py-1 bg-white text-xs cursor-pointer"
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!pagination.hasPreviousPage && pagination.page <= 1}
                  onClick={() => updateSearchParams(filters, Math.max(1, page - 1), limit)}
                  className="px-3 py-1 border border-gray-300 rounded-md hover:bg-gray-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  ‹ Prev
                </button>
                <span className="px-2.5 py-1 font-bold bg-green-50 text-green-700 border border-green-200 rounded-md">
                  {pagination.page} / {Math.max(1, pagination.totalPages)}
                </span>
                <button
                  type="button"
                  disabled={!pagination.hasNextPage && pagination.page >= pagination.totalPages}
                  onClick={() => updateSearchParams(filters, page + 1, limit)}
                  className="px-3 py-1 border border-gray-300 rounded-md hover:bg-gray-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  Next ›
                </button>
              </div>
            </div>
          </div>
        )}

        <NonPoExpenseLedgerFooter summary={summary} balanceType={summary.balanceType || 'DR'} />
      </div>
    </div>
  )
}

export default NonPoExpenseLedgerPage
