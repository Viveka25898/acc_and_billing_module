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

export default nonPoExpenseSlice.reducer
