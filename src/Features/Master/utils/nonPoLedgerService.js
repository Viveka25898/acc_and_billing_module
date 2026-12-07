/**
 * nonPoLedgerService.js
 * ─────────────────────────────────────────────────────────────
 * API service layer for Non-PO Expense Ledger (X2003001)
 * and Non-PO Liability Ledger (L2001003).
 */

import axiosInstance from '../../../api/axiosInstance'

const getWithFallback = async (endpoints, config = {}) => {
  let lastError = null
  for (const endpoint of endpoints) {
    try {
      return await axiosInstance.get(endpoint, config)
    } catch (err) {
      lastError = err
      if (err?.response?.status === 404) {
        continue
      }
      throw err
    }
  }
  throw lastError
}

const LEDGER_SLUG_MAP = {
  expense: 'non-po-expense',
  liability: 'non-po-liability',
}

const buildCleanParams = (params = {}, includePagination = false) => {
  const clean = {}

  if (includePagination) {
    clean.page = Math.max(1, Number(params.page) || 1)
    clean.limit = Math.min(100, Math.max(1, Number(params.limit) || 20))
  }

  if (params.fromDate && String(params.fromDate).trim()) {
    clean.fromDate = String(params.fromDate).trim()
  }
  if (params.toDate && String(params.toDate).trim()) {
    clean.toDate = String(params.toDate).trim()
  }
  if (params.costCenter && params.costCenter !== 'All') {
    clean.costCenter = params.costCenter
  }
  if (params.siteState && params.siteState !== 'All') {
    clean.siteState = params.siteState
  }
  if (params.billable && params.billable !== 'All') {
    clean.billable = params.billable
  }
  if (includePagination && params.entryType && params.entryType !== 'All') {
    clean.entryType = params.entryType
  }
  if (includePagination && params.search && String(params.search).trim()) {
    clean.search = String(params.search).trim()
  }

  clean.includeReversed = Boolean(params.includeReversed)

  return clean
}

/**
 * Fetch Ledger Summary (Header Details, Summary Cards & Filter Options)
 * GET /account-master/ledger/{non-po-expense | non-po-liability}/:glCode/summary
 */
export const getNonPoLedgerSummary = async (type, glCode, params = {}) => {
  const slug = LEDGER_SLUG_MAP[type]
  if (!slug) throw new Error(`Unsupported Non-PO ledger type: ${type}`)

  const cleanParams = buildCleanParams(params, false)
  const endpoints = [
    `/account-master/ledger/${slug}/${encodeURIComponent(glCode)}/summary`,
    `/ledger/${slug}/${encodeURIComponent(glCode)}/summary`,
  ]

  const res = await getWithFallback(endpoints, { params: cleanParams })
  const results = res?.data?.results || res?.data?.data || res?.data || {}

  const header = results.headerDetails || {}
  const cards = results.summaryCards || {}
  const filterOptions = results.filterOptions || {}

  return {
    currency: results.currency || 'INR',
    headerDetails: {
      glCode: header.glCode || glCode,
      parentGl: header.parentGl || (type === 'expense' ? 'X2003' : 'L2001'),
      accountName:
        header.accountName ||
        (type === 'expense' ? 'Non PO Expense Ledger' : 'Non PO Liability Ledger'),
      accountType:
        header.accountType ||
        (type === 'expense' ? 'Expense (P&L)' : 'Current Liability'),
      financialYear: header.financialYear || '—',
      period: header.period || '—',
      openingBalanceDate: header.openingBalanceDate || '—',
      status: header.status || 'Active',
      description: header.description || '—',
      totalSites: Number(header.totalSites ?? 0),
      totalTransactions: Number(header.totalTransactions ?? 0),
      openingBalance: parseFloat(cards.openingBalance ?? 0) || 0,
      currency: results.currency === 'INR' ? 'INR (₹)' : results.currency || 'INR (₹)',
    },
    summaryCards: {
      openingBalance: parseFloat(cards.openingBalance ?? 0) || 0,
      totalDebit: parseFloat(cards.totalDebit ?? 0) || 0,
      totalCredit: parseFloat(cards.totalCredit ?? 0) || 0,
      closingBalance: parseFloat(cards.closingBalance ?? 0) || 0,
      balanceType: cards.balanceType || (type === 'expense' ? 'DR' : 'CR'),
    },
    filterOptions: {
      costCenters: Array.isArray(filterOptions.costCenters) ? filterOptions.costCenters : [],
      siteStates: Array.isArray(filterOptions.siteStates) ? filterOptions.siteStates : [],
    },
  }
}

/**
 * Fetch Paginated & Filtered Ledger Entries
 * GET /account-master/ledger/{non-po-expense | non-po-liability}/:glCode/entries
 */
export const getNonPoLedgerEntries = async (type, glCode, params = {}) => {
  const slug = LEDGER_SLUG_MAP[type]
  if (!slug) throw new Error(`Unsupported Non-PO ledger type: ${type}`)

  const cleanParams = buildCleanParams(params, true)
  const endpoints = [
    `/account-master/ledger/${slug}/${encodeURIComponent(glCode)}/entries`,
    `/ledger/${slug}/${encodeURIComponent(glCode)}/entries`,
  ]

  const res = await getWithFallback(endpoints, { params: cleanParams })
  const results = res?.data?.results || res?.data?.data || res?.data || {}
  const rawEntries = Array.isArray(results.entries) ? results.entries : []

  const entries = rawEntries.map((entry, idx) => ({
    id: entry.entryId || `npo-${type}-${idx}`,
    date: entry.date || '—',
    voucherNo: entry.voucherNo || '—',
    voucherLink: entry.voucherLink || null,
    claimId: entry.claimId || '—',
    entryType: entry.entryType || '—',
    rowType: entry.rowType || 'normal',
    costCenter: entry.costCenter || '—',
    site: entry.site || '—',
    siteState: entry.siteState || '—',
    expenseType: entry.expenseType || '—',
    billable: entry.billable || '—',
    clientId: entry.clientId || null,
    clientName: entry.clientName || '—',
    beneficiary: entry.beneficiary || '—',
    debit: parseFloat(entry.debit ?? 0) || 0,
    credit: parseFloat(entry.credit ?? 0) || 0,
    balance: parseFloat(entry.balance ?? 0) || 0,
    balanceType: entry.balanceType || (type === 'expense' ? 'DR' : 'CR'),
    narration: entry.narration || '—',
    approvedBy: entry.approvedBy || '—',
    entryStatus: entry.entryStatus || 'POSTED',
    attachments: Number(entry.attachments ?? 0),
    dataCompleteness: entry.dataCompleteness || 'FULL',
  }))

  const pagination = results.pagination || {
    page: cleanParams.page,
    limit: cleanParams.limit,
    totalItems: entries.length,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
  }

  return { entries, pagination }
}
