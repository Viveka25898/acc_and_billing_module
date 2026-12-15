/**
 * nonPoExpenseSlice.js
 * ─────────────────────────────────────────────────────────────
 * Redux Toolkit slice for Non-PO / Emergency Expense workflow.
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import * as nonPoService from '../../Features/Non PO Expense/services/nonPoExpenseService'

const extractErrorMessage = (error) => {
  if (!error) return 'An unexpected error occurred'
  if (typeof error === 'string') return error
  if (error?.response?.data?.errors?.[0]?.errorMessage) {
    return error.response.data.errors[0].errorMessage
  }
  if (error?.response?.data?.message) return error.response.data.message
  if (error instanceof Error) return error.message
  if (error?.message) return error.message
  return 'An unexpected error occurred'
}

// ─── Async Thunks ────────────────────────────────────────────────────────────

/** Fetch Master Data (financialYear, expenseTypes, categories, sites) */
export const fetchNonPoMasterData = createAsyncThunk(
  'nonPoExpense/fetchMasterData',
  async (region, { rejectWithValue }) => {
    try {
      return await nonPoService.getNonPoMasterData(region)
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err))
    }
  }
)

/** Submit Non-PO Expense Claim (multipart/form-data) */
export const submitNonPoClaim = createAsyncThunk(
  'nonPoExpense/submitClaim',
  async (payload, { rejectWithValue }) => {
    try {
      return await nonPoService.submitNonPoClaim(payload)
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err))
    }
  },
  {
    condition: (_, { getState }) => {
      const { submitting } = getState().nonPoExpense || {}
      if (submitting) return false
    },
  }
)

/** Fetch My Non-PO Expense Requests (server-side filter & pagination) */
export const fetchMyNonPoRequests = createAsyncThunk(
  'nonPoExpense/fetchMyRequests',
  async (params = {}, { rejectWithValue }) => {
    try {
      return await nonPoService.getMyNonPoRequests(params)
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err))
    }
  }
)

/** Fetch Single Non-PO Claim Detail */
export const fetchNonPoClaimDetail = createAsyncThunk(
  'nonPoExpense/fetchClaimDetail',
  async (claimId, { rejectWithValue }) => {
    try {
      return await nonPoService.getNonPoClaimDetail(claimId)
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err))
    }
  }
)

/** Fetch Role-Based Approval Inbox (RH, AVP, etc.) */
export const fetchRoleApprovalInbox = createAsyncThunk(
  'nonPoExpense/fetchRoleApprovalInbox',
  async ({ role, params = {} }, { rejectWithValue }) => {
    try {
      return await nonPoService.getApprovalInboxByRole(role, params)
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err))
    }
  }
)

/** Approve Claim by Role (RH, AVP, etc.) */
export const approveRoleClaimThunk = createAsyncThunk(
  'nonPoExpense/approveRoleClaim',
  async ({ role, claimId, comments }, { rejectWithValue }) => {
    try {
      return await nonPoService.approveClaimByRole(role, claimId, comments)
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err))
    }
  },
  {
    condition: ({ claimId }, { getState }) => {
      const { approvingClaimIds } = getState().nonPoExpense || {}
      if (approvingClaimIds?.[claimId]) return false
    },
  }
)

/** Reject Claim by Role (RH, AVP, VP, AE, AM) */
export const rejectRoleClaimThunk = createAsyncThunk(
  'nonPoExpense/rejectRoleClaim',
  async ({ role, claimId, rejectionReason }, { rejectWithValue }) => {
    try {
      return await nonPoService.rejectClaimByRole(role, claimId, rejectionReason)
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err))
    }
  },
  {
    condition: (_, { getState }) => {
      const { rejecting } = getState().nonPoExpense || {}
      if (rejecting) return false
    },
  }
)

/** Accounts Manager: Generate Voucher Preview (Step 1 -> Step 2) */
export const generateVoucherPreviewThunk = createAsyncThunk(
  'nonPoExpense/generateVoucherPreview',
  async ({ claimId, totalGstAmount, gstType, voucherDate }, { rejectWithValue }) => {
    try {
      return await nonPoService.generateNonPoVoucherPreview(claimId, {
        totalGstAmount,
        gstType,
        voucherDate,
      })
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err))
    }
  }
)

/** Accounts Manager: Post Expense Voucher & Final Approve (Step 2) */
export const postExpenseVoucherThunk = createAsyncThunk(
  'nonPoExpense/postExpenseVoucher',
  async ({ claimId, voucherPayload }, { rejectWithValue }) => {
    try {
      return await nonPoService.postNonPoExpenseVoucher(claimId, voucherPayload)
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err))
    }
  },
  {
    condition: (_, { getState }) => {
      const { postingVoucher } = getState().nonPoExpense || {}
      if (postingVoucher) return false
    },
  }
)

/** Fetch Regional Head Approval Inbox */
export const fetchRegionalHeadInbox = createAsyncThunk(
  'nonPoExpense/fetchRegionalHeadInbox',
  async (params = {}, { rejectWithValue }) => {
    try {
      return await nonPoService.getRegionalHeadInbox(params)
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err))
    }
  }
)

/** Approve Claim by Regional Head */
export const approveRegionalHeadClaimThunk = createAsyncThunk(
  'nonPoExpense/approveRegionalHeadClaim',
  async ({ claimId, comments }, { rejectWithValue }) => {
    try {
      return await nonPoService.approveRegionalHeadClaim(claimId, comments)
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err))
    }
  },
  {
    condition: ({ claimId }, { getState }) => {
      const { approvingClaimIds } = getState().nonPoExpense || {}
      if (approvingClaimIds?.[claimId]) return false
    },
  }
)

/** Reject Claim by Regional Head */
export const rejectRegionalHeadClaimThunk = createAsyncThunk(
  'nonPoExpense/rejectRegionalHeadClaim',
  async ({ claimId, rejectionReason }, { rejectWithValue }) => {
    try {
      return await nonPoService.rejectRegionalHeadClaim(claimId, rejectionReason)
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err))
    }
  },
  {
    condition: (_, { getState }) => {
      const { rejecting } = getState().nonPoExpense || {}
      if (rejecting) return false
    },
  }
)

// ─── Initial State ───────────────────────────────────────────────────────────

const initialState = {
  masterData: {
    financialYear: '',
    expenseTypes: [],
    categories: [],
    sites: [],
  },
  masterLoading: false,
  masterError: null,

  submitting: false,
  submitError: null,
  lastSubmittedClaim: null,

  myRequests: [],
  myPagination: {
    currentPage: 1,
    pageSize: 10,
    totalItems: 0,
    totalPages: 1,
  },
  myStats: {
    total: 0,
    drafts: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  },
  myLoading: false,
  myError: null,

  claimDetail: null,
  detailLoading: false,
  detailError: null,

  approvalInbox: {
    requests: [],
    kpis: {
      pendingCount: 0,
      pendingTotalAmount: 0,
      criticalCount: 0,
      totalProcessed: 0,
    },
    pagination: {
      currentPage: 1,
      pageSize: 10,
      totalItems: 0,
      totalPages: 1,
    },
  },
  inboxLoading: false,
  inboxError: null,
  approvingClaimIds: {},
  rejecting: false,

  generatingVoucher: false,
  voucherPreviewError: null,
  postingVoucher: false,
}

// ─── Slice ───────────────────────────────────────────────────────────────────

const nonPoExpenseSlice = createSlice({
  name: 'nonPoExpense',
  initialState,
  reducers: {
    clearNonPoErrors: (state) => {
      state.masterError = null
      state.submitError = null
      state.myError = null
      state.detailError = null
      state.inboxError = null
      state.voucherPreviewError = null
    },
    resetSubmitState: (state) => {
      state.submitting = false
      state.submitError = null
      state.lastSubmittedClaim = null
    },
    clearClaimDetail: (state) => {
      state.claimDetail = null
      state.detailLoading = false
      state.detailError = null
    },
  },
  extraReducers: (builder) => {
    // ── Master Data ──
    builder
      .addCase(fetchNonPoMasterData.pending, (state) => {
        state.masterLoading = true
        state.masterError = null
      })
      .addCase(fetchNonPoMasterData.fulfilled, (state, action) => {
        state.masterLoading = false
        state.masterData = action.payload
      })
      .addCase(fetchNonPoMasterData.rejected, (state, action) => {
        state.masterLoading = false
        state.masterError = action.payload || 'Failed to load master data.'
      })

    // ── Submit Claim ──
    builder
      .addCase(submitNonPoClaim.pending, (state) => {
        state.submitting = true
        state.submitError = null
      })
      .addCase(submitNonPoClaim.fulfilled, (state, action) => {
        state.submitting = false
        state.lastSubmittedClaim = action.payload
      })
      .addCase(submitNonPoClaim.rejected, (state, action) => {
        state.submitting = false
        state.submitError = action.payload || 'Failed to submit Non-PO expense claim.'
      })

    // ── List My Requests ──
    builder
      .addCase(fetchMyNonPoRequests.pending, (state) => {
        state.myLoading = true
        state.myError = null
      })
      .addCase(fetchMyNonPoRequests.fulfilled, (state, action) => {
        state.myLoading = false
        state.myRequests = action.payload.requests
        state.myPagination = action.payload.pagination
        state.myStats = action.payload.stats
      })
      .addCase(fetchMyNonPoRequests.rejected, (state, action) => {
        state.myLoading = false
        state.myError = action.payload || 'Failed to load your Non-PO expense claims.'
      })

    // ── Claim Detail ──
    builder
      .addCase(fetchNonPoClaimDetail.pending, (state) => {
        state.detailLoading = true
        state.detailError = null
      })
      .addCase(fetchNonPoClaimDetail.fulfilled, (state, action) => {
        state.detailLoading = false
        state.claimDetail = action.payload
      })
      .addCase(fetchNonPoClaimDetail.rejected, (state, action) => {
        state.detailLoading = false
        state.detailError = action.payload || 'Failed to load claim details.'
      })

    // ── Role-Based Approval Inbox (Generic + RH) ──
    builder
      .addCase(fetchRoleApprovalInbox.pending, (state) => {
        state.inboxLoading = true
        state.inboxError = null
      })
      .addCase(fetchRoleApprovalInbox.fulfilled, (state, action) => {
        state.inboxLoading = false
        state.approvalInbox = action.payload
      })
      .addCase(fetchRoleApprovalInbox.rejected, (state, action) => {
        state.inboxLoading = false
        state.inboxError = action.payload || 'Failed to load approval inbox.'
      })

    // ── Role-Based Approve ──
    builder
      .addCase(approveRoleClaimThunk.pending, (state, action) => {
        const cid = action.meta?.arg?.claimId
        if (cid) state.approvingClaimIds[cid] = true
      })
      .addCase(approveRoleClaimThunk.fulfilled, (state, action) => {
        const cid = action.meta?.arg?.claimId
        if (cid) delete state.approvingClaimIds[cid]
      })
      .addCase(approveRoleClaimThunk.rejected, (state, action) => {
        const cid = action.meta?.arg?.claimId
        if (cid) delete state.approvingClaimIds[cid]
      })

    // ── Role-Based Reject ──
    builder
      .addCase(rejectRoleClaimThunk.pending, (state) => {
        state.rejecting = true
      })
      .addCase(rejectRoleClaimThunk.fulfilled, (state) => {
        state.rejecting = false
      })
      .addCase(rejectRoleClaimThunk.rejected, (state) => {
        state.rejecting = false
      })

    // ── AM Generate Voucher Preview ──
    builder
      .addCase(generateVoucherPreviewThunk.pending, (state) => {
        state.generatingVoucher = true
        state.voucherPreviewError = null
      })
      .addCase(generateVoucherPreviewThunk.fulfilled, (state) => {
        state.generatingVoucher = false
      })
      .addCase(generateVoucherPreviewThunk.rejected, (state, action) => {
        state.generatingVoucher = false
        state.voucherPreviewError = action.payload || 'Failed to generate voucher preview.'
      })

    // ── AM Post Expense Voucher ──
    builder
      .addCase(postExpenseVoucherThunk.pending, (state) => {
        state.postingVoucher = true
      })
      .addCase(postExpenseVoucherThunk.fulfilled, (state) => {
        state.postingVoucher = false
      })
      .addCase(postExpenseVoucherThunk.rejected, (state) => {
        state.postingVoucher = false
      })

    // ── Regional Head Inbox ──
    builder
      .addCase(fetchRegionalHeadInbox.pending, (state) => {
        state.inboxLoading = true
        state.inboxError = null
      })
      .addCase(fetchRegionalHeadInbox.fulfilled, (state, action) => {
        state.inboxLoading = false
        state.approvalInbox = action.payload
      })
      .addCase(fetchRegionalHeadInbox.rejected, (state, action) => {
        state.inboxLoading = false
        state.inboxError = action.payload || 'Failed to load approval inbox.'
      })

    // ── Regional Head Approve ──
    builder
      .addCase(approveRegionalHeadClaimThunk.pending, (state, action) => {
        const cid = action.meta?.arg?.claimId
        if (cid) state.approvingClaimIds[cid] = true
      })
      .addCase(approveRegionalHeadClaimThunk.fulfilled, (state, action) => {
        const cid = action.meta?.arg?.claimId
        if (cid) delete state.approvingClaimIds[cid]
      })
      .addCase(approveRegionalHeadClaimThunk.rejected, (state, action) => {
        const cid = action.meta?.arg?.claimId
        if (cid) delete state.approvingClaimIds[cid]
      })

    // ── Regional Head Reject ──
    builder
      .addCase(rejectRegionalHeadClaimThunk.pending, (state) => {
        state.rejecting = true
      })
      .addCase(rejectRegionalHeadClaimThunk.fulfilled, (state) => {
        state.rejecting = false
      })
      .addCase(rejectRegionalHeadClaimThunk.rejected, (state) => {
        state.rejecting = false
      })
  },
})

export const { clearNonPoErrors, resetSubmitState, clearClaimDetail } = nonPoExpenseSlice.actions

// ─── Selectors ───────────────────────────────────────────────────────────────
export const selectNonPoMasterData = (state) => state.nonPoExpense.masterData
export const selectNonPoMasterLoading = (state) => state.nonPoExpense.masterLoading
export const selectNonPoMasterError = (state) => state.nonPoExpense.masterError

export const selectNonPoSubmitting = (state) => state.nonPoExpense.submitting
export const selectNonPoSubmitError = (state) => state.nonPoExpense.submitError
export const selectLastSubmittedNonPoClaim = (state) => state.nonPoExpense.lastSubmittedClaim

export const selectMyNonPoRequests = (state) => state.nonPoExpense.myRequests
export const selectMyNonPoPagination = (state) => state.nonPoExpense.myPagination
export const selectMyNonPoStats = (state) => state.nonPoExpense.myStats
export const selectMyNonPoLoading = (state) => state.nonPoExpense.myLoading
export const selectMyNonPoError = (state) => state.nonPoExpense.myError

export const selectNonPoClaimDetail = (state) => state.nonPoExpense.claimDetail
export const selectNonPoDetailLoading = (state) => state.nonPoExpense.detailLoading
export const selectNonPoDetailError = (state) => state.nonPoExpense.detailError

export const selectNonPoApprovalInbox = (state) => state.nonPoExpense.approvalInbox
export const selectNonPoInboxLoading = (state) => state.nonPoExpense.inboxLoading
export const selectNonPoInboxError = (state) => state.nonPoExpense.inboxError
export const selectNonPoApprovingIds = (state) => state.nonPoExpense.approvingClaimIds
export const selectNonPoRejecting = (state) => state.nonPoExpense.rejecting
export const selectNonPoGeneratingVoucher = (state) => state.nonPoExpense.generatingVoucher
export const selectNonPoVoucherPreviewError = (state) => state.nonPoExpense.voucherPreviewError
export const selectNonPoPostingVoucher = (state) => state.nonPoExpense.postingVoucher

export default nonPoExpenseSlice.reducer
