/**
 * nonPoExpenseService.js
 * ─────────────────────────────────────────────────────────────
 * API service layer for Non-PO / Emergency Expense feature.
 * Uses centralized axiosInstance (baseURL = VITE_API_BASE_URL).
 */

import axiosInstance from '../../../api/axiosInstance'

const BASE_PATHS = ['/accounts/non-po-expenses', '/non-po-expenses']

const REGION_CODE_MAP = {
  N: 'N',
  NORTH: 'N',
  S: 'S',
  SOUTH: 'S',
  E: 'E',
  EAST: 'E',
  W: 'W',
  WEST: 'W',
}

export const normalizeRegionCode = (region) => {
  if (!region || typeof region !== 'string') return ''
  const upper = region.trim().toUpperCase()
  return REGION_CODE_MAP[upper] || ''
}

const ROLE_LABEL_MAP = {
  employee: 'Employee',
  'operation-executive': 'Operation Executive',
  'operation-manager': 'Operation Manager',
  'line-manager': 'Line Manager',
  'regional-head': 'Regional Head',
  'avp-operations': 'AVP Operations',
  'vp-operations': 'VP Operations',
  ae: 'Account Executive',
  'account-executive': 'Account Executive',
  'account-manager': 'Accounts Manager',
}

export const formatRequesterRole = (role) => {
  if (!role || typeof role !== 'string') return ''
  const trimmed = role.trim()
  const key = trimmed.toLowerCase().replace(/[_\s]+/g, '-')
  if (ROLE_LABEL_MAP[key]) return ROLE_LABEL_MAP[key]
  return trimmed
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

const getWithFallback = async (suffix, config = {}) => {
  let lastError = null
  for (const base of BASE_PATHS) {
    try {
      return await axiosInstance.get(`${base}${suffix}`, config)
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

const postWithFallback = async (suffix, data, config = {}) => {
  let lastError = null
  for (const base of BASE_PATHS) {
    try {
      return await axiosInstance.post(`${base}${suffix}`, data, config)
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

/**
 * 1. Get Master Data for Non-PO Request Form
 * GET /accounts/non-po-expenses/master-data?region=W
 * @param {string} [region] Optional region code ('W' | 'E' | 'N' | 'S')
 */
export const getNonPoMasterData = async (region) => {
  const params = {}
  const normalizedRegion = normalizeRegionCode(region)
  if (normalizedRegion) {
    params.region = normalizedRegion
  }

  const response = await getWithFallback('/master-data', { params })
  const body = response?.data

  if (!body?.success || !body?.data) {
    throw new Error(body?.message || 'Failed to load Non-PO master data.')
  }

  return {
    financialYear: body.data.financialYear || '',
    expenseTypes: Array.isArray(body.data.expenseTypes) ? body.data.expenseTypes : [],
    categories: Array.isArray(body.data.categories) ? body.data.categories : [],
    sites: Array.isArray(body.data.sites) ? body.data.sites : [],
  }
}

/**
 * 2. Submit New Non-PO Expense Claim
 * POST /accounts/non-po-expenses (multipart/form-data)
 * @param {Object} payload Form values + File objects
 */
export const submitNonPoClaim = async (payload) => {
  const formData = new FormData()

  // Requester details
  formData.append('employeeId', payload.employeeCode || payload.employeeId || '')
  formData.append('employeeName', payload.employeeName || '')
  formData.append('requesterRole', formatRequesterRole(payload.requesterRole))
  formData.append('region', normalizeRegionCode(payload.region) || payload.region || '')

  // Expense details
  formData.append('expenseType', payload.expenseType || '')
  formData.append('urgency', payload.urgency || 'normal')
  if (payload.incidentDate) {
    formData.append('incidentDate', payload.incidentDate)
  }
  formData.append('categoryId', payload.categoryId || '')
  formData.append('categoryName', payload.categoryName || '')
  formData.append('billable', payload.billable || 'No')

  if (payload.billable === 'Yes') {
    if (payload.clientId) formData.append('clientId', payload.clientId)
    if (payload.clientName) formData.append('clientName', payload.clientName)
  }

  // Site & Cost Centre
  formData.append('siteId', payload.siteId || '')
  formData.append('siteName', payload.siteName || '')
  formData.append('costCentre', payload.costCentre || '')
  formData.append('expenseDate', payload.expenseDate || '')

  // Justification & Amount
  formData.append('claimReason', (payload.claimReason || '').trim())
  formData.append('nonPoJustification', (payload.nonPoJustification || '').trim())
  formData.append('amountRequested', String(payload.amountRequested ?? ''))

  // Bank Details
  formData.append('accountHolderName', (payload.accountHolderName || '').trim())
  formData.append('bankName', (payload.bankName || '').trim())
  formData.append('bankAccountNo', (payload.bankAccountNo || '').trim())
  formData.append('ifscCode', (payload.ifscCode || '').trim().toUpperCase())

  // GST Details
  formData.append('isGstBill', payload.isGstBill || 'No')
  if (payload.isGstBill === 'Yes') {
    formData.append('vendorGstin', (payload.vendorGstin || '').trim().toUpperCase())
    formData.append('invoiceNumber', (payload.invoiceNumber || '').trim())
  }

  // Passbook / Cancelled Cheque File
  if (payload.passbookImage?.rawFile instanceof File) {
    formData.append('passbookImage', payload.passbookImage.rawFile)
  }

  // Supporting Attachments + Parallel attachmentTypes
  const attachments = Array.isArray(payload.attachments) ? payload.attachments : []
  attachments.forEach((att) => {
    if (att?.rawFile instanceof File) {
      formData.append('attachmentTypes', att.type || 'Other')
      formData.append('attachments', att.rawFile)
    }
  })

  const response = await postWithFallback('', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })

  const body = response?.data
  if (!body?.success) {
    throw new Error(body?.message || 'Failed to submit Non-PO expense claim.')
  }

  return body
}

/**
 * 3. List My Non-PO Expense Claims
 * GET /accounts/non-po-expenses/my-requests
 * @param {Object} params { search, status, urgency, date, page, pageSize }
 */
export const getMyNonPoRequests = async (params = {}) => {
  const cleanParams = {}

  if (params.search && params.search.trim()) {
    cleanParams.search = params.search.trim()
  }
  if (params.status && params.status !== 'ALL') {
    cleanParams.status = params.status
  }
  if (params.urgency && params.urgency !== 'ALL') {
    cleanParams.urgency = params.urgency
  }
  if (params.date) {
    cleanParams.date = params.date
  }
  cleanParams.page = params.page || 1
  cleanParams.pageSize = Math.min(100, Math.max(1, params.pageSize || 10))

  const response = await getWithFallback('/my-requests', { params: cleanParams })
  const body = response?.data

  if (!body?.success) {
    throw new Error(body?.message || 'Failed to load your Non-PO expense claims.')
  }

  return {
    requests: Array.isArray(body.requests) ? body.requests : [],
    pagination: body.pagination || {
      currentPage: cleanParams.page,
      pageSize: cleanParams.pageSize,
      totalItems: 0,
      totalPages: 1,
    },
    stats: body.stats || {
      total: 0,
      drafts: 0,
      pending: 0,
      approved: 0,
      rejected: 0,
    },
  }
}

/**
 * 4. Get Single Non-PO Claim Detail
 * GET /accounts/non-po-expenses/:claimId
 * @param {string} claimId e.g. 'NPO-2026-N-000001'
 */
export const getNonPoClaimDetail = async (claimId) => {
  if (!claimId) {
    throw new Error('Claim ID is required to fetch details.')
  }

  const response = await getWithFallback(`/${encodeURIComponent(claimId)}`)
  const body = response?.data

  if (!body?.success || !body?.claim) {
    throw new Error(body?.message || 'Failed to load Non-PO claim details.')
  }

  return body.claim
}

/**
 * Fetch a protected attachment/passbook file via axiosInstance (attaches JWT & uses Vite proxy)
 * and return an Object URL for viewing or downloading.
 * @param {string} fileUrl Full or relative URL returned by the API
 */
export const fetchProtectedFileBlobUrl = async (fileUrl) => {
  if (!fileUrl) throw new Error('File URL is missing.')

  let requestUrl = fileUrl
  const baseUrl = import.meta.env.VITE_API_BASE_URL || '/legacy/api/v1'

  // If API returned a full URL (e.g. https://dev-int.ismart.org/legacy/api/v1/accounts/...),
  // strip the baseURL prefix so axiosInstance uses its configured baseURL & Vite proxy.
  const marker = '/legacy/api/v1'
  const idx = fileUrl.indexOf(marker)
  if (idx !== -1) {
    requestUrl = fileUrl.slice(idx + marker.length)
  } else if (baseUrl && fileUrl.startsWith(baseUrl)) {
    requestUrl = fileUrl.slice(baseUrl.length)
  }

  const response = await axiosInstance.get(requestUrl, {
    responseType: 'blob',
  })

  return URL.createObjectURL(response.data)
}

const SORT_BY_MAP = {
  newest: 'newest',
  oldest: 'oldest',
  amountDesc: 'amount_desc',
  amount_desc: 'amount_desc',
  amountAsc: 'amount_asc',
  amount_asc: 'amount_asc',
  urgency: 'urgency',
}

const APPROVAL_ROLE_ENDPOINTS = {
  'regional-head': {
    inbox: '/regional-head-inbox',
    approve: 'regional-head-approve',
    reject: 'regional-head-reject',
    label: 'Regional Head',
  },
  'line-manager': {
    inbox: '/regional-head-inbox',
    approve: 'regional-head-approve',
    reject: 'regional-head-reject',
    label: 'Regional Head',
  },
  'avp-operations': {
    inbox: '/avp-inbox',
    approve: 'avp-approve',
    reject: 'avp-reject',
    label: 'AVP Operations',
  },
  'vp-operations': {
    inbox: '/vp-inbox',
    approve: 'vp-approve',
    reject: 'vp-reject',
    label: 'VP Operations',
  },
  ae: {
    inbox: '/ae-inbox',
    approve: 'ae-approve',
    reject: 'ae-reject',
    label: 'Account Executive',
  },
  'account-manager': {
    inbox: '/am-inbox',
    approve: 'post-expense-voucher',
    reject: 'am-reject',
    label: 'Accounts Manager',
  },
}

export const isApprovalRoleApiSupported = (role) => Boolean(APPROVAL_ROLE_ENDPOINTS[role])

const getRoleEndpointConfig = (role) => {
  const config = APPROVAL_ROLE_ENDPOINTS[role]
  if (!config) {
    throw new Error(`Approval API is not configured for role: ${role}`)
  }
  return config
}

/**
 * 5. Role-Based Approval Inbox (Pending & All Claims)
 * GET /accounts/non-po-expenses/{regional-head-inbox | avp-inbox}
 * @param {string} role Approver role key
 * @param {Object} params { tab, urgency, expenseType, sortBy, search, page, pageSize }
 */
  export const getApprovalInboxByRole = async (role, params = {}) => {
    const { inbox, label } = getRoleEndpointConfig(role)

    const cleanParams = {
      tab: params.tab === 'all' ? 'all' : 'pending',
      page: params.page || 1,
      pageSize: Math.min(100, Math.max(1, params.pageSize || 10)),
    }

    if (params.urgency && params.urgency !== 'all') {
      cleanParams.urgency = params.urgency
    }
    if (params.expenseType && params.expenseType !== 'all') {
      cleanParams.expenseType = params.expenseType
    }
    if (params.sortBy && SORT_BY_MAP[params.sortBy]) {
      cleanParams.sortBy = SORT_BY_MAP[params.sortBy]
    }
    if (params.search && params.search.trim()) {
      cleanParams.search = params.search.trim()
    }

    const response = await getWithFallback(inbox, { params: cleanParams })
    const body = response?.data

    if (!body?.success) {
      throw new Error(body?.message || `Failed to load ${label} approval inbox.`)
    }

    return {
      kpis: body.kpis || {
        pendingCount: 0,
        pendingTotalAmount: 0,
        criticalCount: 0,
        totalProcessed: 0,
      },
      pagination: body.pagination || {
        currentPage: cleanParams.page,
        pageSize: cleanParams.pageSize,
        totalItems: 0,
        totalPages: 1,
      },
      requests: Array.isArray(body.requests) ? body.requests : [],
    }
  }

  /**
   * 6. Role-Based Approve Claim
   * POST /accounts/non-po-expenses/:claimId/{regional-head-approve | avp-approve}
   */
    export const approveClaimByRole = async (role, claimId, comments) => {
      const { approve, label } = getRoleEndpointConfig(role)
      if (!claimId) throw new Error('Claim ID is required for approval.')

        const response = await postWithFallback(`/${encodeURIComponent(claimId)}/${approve}`, {
          comments: (comments || `Approved by ${label}`).trim(),
        })
  const body = response?.data

  if(!body?.success) {
          throw new Error(body?.message || 'Failed to approve claim.')
        }

  return body
      }

/**
 * 7. Role-Based Reject Claim
 * POST /accounts/non-po-expenses/:claimId/{regional-head-reject | avp-reject}
 */
        export const rejectClaimByRole = async (role, claimId, rejectionReason = '') => {
          const { reject } = getRoleEndpointConfig(role)
          if (!claimId) throw new Error('Claim ID is required for rejection.')
          if (!rejectionReason || !rejectionReason.trim()) {
            throw new Error('Rejection reason is mandatory.')
          }

            const response = await postWithFallback(`/${encodeURIComponent(claimId)}/${reject}`, {
              rejectionReason: rejectionReason.trim(),
            })
  const body = response?.data

  if(!body?.success) {
              throw new Error(body?.message || 'Failed to reject claim.')
            }

  return body
          }

export const getRegionalHeadInbox = (params) => getApprovalInboxByRole('regional-head', params)
export const approveRegionalHeadClaim = (claimId, comments) => approveClaimByRole('regional-head', claimId, comments)
export const rejectRegionalHeadClaim = (claimId, rejectionReason) => rejectClaimByRole('regional-head', claimId, rejectionReason)

/**
 * 8. Accounts Manager — Generate Expense Voucher Preview (Step 1 -> Step 2)
 * POST /accounts/non-po-expenses/:claimId/generate-voucher-preview
 */
export const generateNonPoVoucherPreview = async (
  claimId,
  { totalGstAmount = 0, gstType = 'intra', voucherDate }
) => {
  if (!claimId) throw new Error('Claim ID is required to generate voucher preview.')

  const payload = {
    totalGstAmount: Number(totalGstAmount) || 0,
    gstType: gstType || 'intra',
    voucherDate: voucherDate || new Date().toISOString().slice(0, 10),
  }

  const response = await postWithFallback(
    `/${encodeURIComponent(claimId)}/generate-voucher-preview`,
    payload
  )
  const body = response?.data

  if (!body?.success || !body?.voucherPreview) {
    throw new Error(body?.message || 'Failed to generate expense voucher preview.')
  }

  return body.voucherPreview
}

/**
 * 9. Accounts Manager — Post Expense Voucher & Final Approve (Step 2)
 * POST /accounts/non-po-expenses/:claimId/post-expense-voucher
 */
export const postNonPoExpenseVoucher = async (claimId, voucherPayload) => {
  if (!claimId) throw new Error('Claim ID is required to post expense voucher.')

  const bodyPayload = {
    voucherNo: voucherPayload.voucherNo,
    voucherDate: voucherPayload.voucherDate || new Date().toISOString().slice(0, 10),
    totalAmount: Number(voucherPayload.totalAmount || 0),
    baseExpense: Number(voucherPayload.baseExpense || 0),
    totalGstAmount: Number(voucherPayload.totalGstAmount || 0),
    gstType: voucherPayload.gstType === 'inter' ? 'inter' : 'intra',
    cgstAmount: Number(voucherPayload.cgstAmount || 0),
    sgstAmount: Number(voucherPayload.sgstAmount || 0),
    igstAmount: Number(voucherPayload.igstAmount || 0),
    customNarration:
      voucherPayload.customNarration ||
      voucherPayload.narration ||
      `Being Non-PO Emergency Expense claim ${claimId} booked.`,
  }

  let response
  try {
    response = await postWithFallback(
      `/${encodeURIComponent(claimId)}/post-expense-voucher`,
      bodyPayload
    )
  } catch (err) {
    if (err?.response?.status === 404) {
      response = await postWithFallback(
        `/${encodeURIComponent(claimId)}/am-approve`,
        bodyPayload
      )
    } else {
      throw err
    }
  }

  const body = response?.data
  if (!body?.success) {
    throw new Error(body?.message || 'Failed to post expense voucher.')
  }

  return body
}
