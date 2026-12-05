/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useMemo } from 'react'
import { toast } from 'react-toastify'
import { useSelector, useDispatch } from 'react-redux'
import { selectAuthContext } from '../../../Auth/authSlice'
import {
  WORKFLOW_STATUS,
  EXPENSE_TYPES,
  URGENCY_OPTIONS,
  formatAmountINR,
  formatDateDMY,
} from '../config/nonPoExpenseConfig'
import {
  getPendingApprovalsForRole,
  approveExpenseRequest,
  rejectExpenseRequest,
} from '../data/nonPoExpenseMockData'
import { getNonPoClaimDetail, isApprovalRoleApiSupported } from '../services/nonPoExpenseService'
import {
  fetchNonPoMasterData,
  fetchNonPoClaimDetail,
  clearClaimDetail,
  fetchRoleApprovalInbox,
  approveRoleClaimThunk,
  rejectRoleClaimThunk,
  generateVoucherPreviewThunk,
  postExpenseVoucherThunk,
  selectNonPoMasterData,
  selectNonPoClaimDetail,
  selectNonPoDetailLoading,
  selectNonPoDetailError,
  selectNonPoApprovalInbox,
  selectNonPoInboxLoading,
  selectNonPoInboxError,
  selectNonPoApprovingIds,
  selectNonPoRejecting,
  selectNonPoGeneratingVoucher,
  selectNonPoVoucherPreviewError,
  selectNonPoPostingVoucher,
} from '../../../store/slices/nonPoExpenseSlice'
import NonPoStatusBadge from './NonPoStatusBadge'
import NonPoUrgencyBadge from './NonPoUrgencyBadge'
import NonPoBankPassbookModal from './NonPoBankPassbookModal'
import NonPoRejectModal from './NonPoRejectModal'
import NonPoClaimDetailDrawer from './NonPoClaimDetailDrawer'
import NonPoGstEntryModal from './NonPoGstEntryModal'
import NonPoExpenseVoucherModal from './NonPoExpenseVoucherModal'

const NonPoApprovalInbox = ({
  role = 'regional-head',
  roleTitle = 'Regional Head',
}) => {
  const dispatch = useDispatch()
  const authContext = useSelector(selectAuthContext)

  const isApiBackedRole = isApprovalRoleApiSupported(role)

  // ─── Redux State (Live API for Regional Head) ───────────────────────────────
  const masterData = useSelector(selectNonPoMasterData)
  const apiInbox = useSelector(selectNonPoApprovalInbox)
  const apiInboxLoading = useSelector(selectNonPoInboxLoading)
  const apiInboxError = useSelector(selectNonPoInboxError)
  const apiApprovingIds = useSelector(selectNonPoApprovingIds)
  const apiRejecting = useSelector(selectNonPoRejecting)
  const apiGeneratingVoucher = useSelector(selectNonPoGeneratingVoucher)
  const apiVoucherPreviewError = useSelector(selectNonPoVoucherPreviewError)
  const apiPostingVoucher = useSelector(selectNonPoPostingVoucher)

  const apiClaimDetail = useSelector(selectNonPoClaimDetail)
  const apiDetailLoading = useSelector(selectNonPoDetailLoading)
  const apiDetailError = useSelector(selectNonPoDetailError)

  // ─── Mock Data State (For roles not yet migrated to API) ────────────────────
  const [mockRequests, setMockRequests] = useState([])
  const [mockLoading, setMockLoading] = useState(true)
  const [mockApprovingIds, setMockApprovingIds] = useState({})
  const [mockRejecting, setMockRejecting] = useState(false)

  // ─── Shared UI & Tab State ──────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState('pending') // 'pending' | 'all'

  // Modals state
  const [selectedPassbookClaim, setSelectedPassbookClaim] = useState(null)
  const [selectedRejectClaim, setSelectedRejectClaim] = useState(null)
  const [selectedDetailClaim, setSelectedDetailClaim] = useState(null)
  const [selectedDetailClaimId, setSelectedDetailClaimId] = useState(null)

  // ─── AM 2-Step Voucher Modals State ─────────────────────────────────────────
  const [selectedGstEntryClaim, setSelectedGstEntryClaim] = useState(null)
  const [selectedVoucherData, setSelectedVoucherData] = useState(null)
  const [isPostingVoucher, setIsPostingVoucher] = useState(false)

  // ─── Filters State ──────────────────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [urgencyFilter, setUrgencyFilter] = useState('all')
  const [expenseTypeFilter, setExpenseTypeFilter] = useState('all')
  const [sortBy, setSortBy] = useState('newest')

  // ─── Pagination State ───────────────────────────────────────────────────────
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  // Debounce search query for API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery)
      setCurrentPage(1)
    }, 350)
    return () => clearTimeout(timer)
  }, [searchQuery])

  // Load Master Data for Expense Type filter dropdown when using live API
  useEffect(() => {
      if (isApiBackedRole && (!masterData?.expenseTypes || masterData.expenseTypes.length === 0)) {
        dispatch(fetchNonPoMasterData(authContext?.region))
      }
}, [isApiBackedRole, dispatch, authContext?.region, masterData?.expenseTypes])

// ─── Load Requests ──────────────────────────────────────────────────────────
const loadData = async () => {
    if (isApiBackedRole) {
      dispatch(
          fetchRoleApprovalInbox({
            role,
            params: {
              tab: activeTab,
              urgency: urgencyFilter,
              expenseType: expenseTypeFilter,
              sortBy,
              search: debouncedSearch,
              page: currentPage,
              pageSize,
            },
          })
      )
      return
    }

    setMockLoading(true)
    try {
      const data = await getPendingApprovalsForRole(role)
      setMockRequests(data.all || [])
    } catch (err) {
      toast.error('Failed to load pending approval requests.')
    } finally {
      setMockLoading(false)
    }
  }

  useEffect(() => {
      if (isApiBackedRole) {
        loadData()
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
}, [role, isApiBackedRole, activeTab, urgencyFilter, expenseTypeFilter, sortBy, debouncedSearch, currentPage, pageSize])

  useEffect(() => {
      if (!isApiBackedRole) {
        loadData()
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, isApiBackedRole])

// ─── Target Status for this Approver Role ───────────────────────────────────
const rolePendingStatus = useMemo(() => {
  if (role === 'regional-head' || role === 'line-manager') return WORKFLOW_STATUS.PENDING_RH
  if (role === 'avp-operations') return WORKFLOW_STATUS.PENDING_AVP
  if (role === 'vp-operations') return WORKFLOW_STATUS.PENDING_VP
  if (role === 'ae') return WORKFLOW_STATUS.PENDING_AE
  if (role === 'account-manager') return WORKFLOW_STATUS.PENDING_AM
  return WORKFLOW_STATUS.PENDING_RH
}, [role])

// ─── Expense Type Options (Live from Master Data or Config fallback) ────────
const expenseTypeOptions = useMemo(() => {
    if (isApiBackedRole && masterData?.expenseTypes?.length > 0) {
      return masterData.expenseTypes.map((et) => et.name)
    }
    return EXPENSE_TYPES
  }, [isApiBackedRole, masterData?.expenseTypes])

// ─── KPI Stats Calculations ─────────────────────────────────────────────────
const mockKpis = useMemo(() => {
  const pendingList = mockRequests.filter((r) => r.workflowStatus === rolePendingStatus)
  const pendingCount = pendingList.length
  const pendingTotalAmount = pendingList.reduce((acc, r) => acc + (Number(r.amountRequested) || 0), 0)
  const criticalCount = pendingList.filter((r) => r.urgency === 'critical').length
  const totalProcessed = mockRequests.filter((r) => r.workflowStatus !== rolePendingStatus).length

  return {
    pendingCount,
    pendingTotalAmount,
    criticalCount,
    totalProcessed,
  }
}, [mockRequests, rolePendingStatus])

const kpis = isApiBackedRole ? apiInbox.kpis : mockKpis

// ─── Mock Filtered & Sorted Requests ────────────────────────────────────────
const mockFilteredRequests = useMemo(() => {
  if (isApiBackedRole) return []
  return mockRequests
    .filter((req) => {
      if (activeTab === 'pending' && req.workflowStatus !== rolePendingStatus) {
        return false
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim()
        const matchId = req.claimId?.toLowerCase().includes(q)
        const matchEmp = req.employeeName?.toLowerCase().includes(q)
        const matchCode = req.employeeCode?.toLowerCase().includes(q)
        const matchSite = req.siteName?.toLowerCase().includes(q)
        const matchPayee = req.accountHolderName?.toLowerCase().includes(q)
        const matchAmt = String(req.amountRequested || '').includes(q)
        if (!matchId && !matchEmp && !matchCode && !matchSite && !matchPayee && !matchAmt) {
          return false
        }
      }
      if (urgencyFilter !== 'all' && req.urgency !== urgencyFilter) {
        return false
      }
      if (expenseTypeFilter !== 'all' && req.expenseType !== expenseTypeFilter) {
        return false
      }
      return true
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.claimDate || 0) - new Date(a.claimDate || 0)
      if (sortBy === 'oldest') return new Date(a.claimDate || 0) - new Date(b.claimDate || 0)
      if (sortBy === 'amountDesc') return (b.amountRequested || 0) - (a.amountRequested || 0)
      if (sortBy === 'amountAsc') return (a.amountRequested || 0) - (b.amountRequested || 0)
      return 0
    })
  }, [isApiBackedRole, mockRequests, activeTab, rolePendingStatus, searchQuery, urgencyFilter, expenseTypeFilter, sortBy])

const mockPaginatedRequests = useMemo(() => {
  const startIndex = (currentPage - 1) * pageSize
  return mockFilteredRequests.slice(startIndex, startIndex + pageSize)
}, [mockFilteredRequests, currentPage, pageSize])

// ─── Unified Display Values ─────────────────────────────────────────────────
const isLoading = isApiBackedRole ? apiInboxLoading : mockLoading
const inboxError = isApiBackedRole ? apiInboxError : null
const approvingIds = isApiBackedRole ? apiApprovingIds : mockApprovingIds
const isRejecting = isApiBackedRole ? apiRejecting : mockRejecting

const displayedRequests = isApiBackedRole ? apiInbox.requests : mockPaginatedRequests
const totalItems = isApiBackedRole ? (apiInbox.pagination?.totalItems ?? 0) : mockFilteredRequests.length
const totalPages = isApiBackedRole
  ? Math.max(1, apiInbox.pagination?.totalPages || 1)
  : Math.max(1, Math.ceil(mockFilteredRequests.length / pageSize))

const totalRegisterCount = isApiBackedRole
  ? (kpis.pendingCount || 0) + (kpis.totalProcessed || 0)
  : mockRequests.length

// ─── Open Claim Detail Drawer ───────────────────────────────────────────────
const handleOpenDetail = (claim) => {
  if (!claim?.claimId) return
    if (isApiBackedRole) {
      setSelectedDetailClaimId(claim.claimId)
      dispatch(fetchNonPoClaimDetail(claim.claimId))
    } else {
      setSelectedDetailClaim(claim)
    }
  }

  const handleCloseDetail = () => {
      if (isApiBackedRole) {
        setSelectedDetailClaimId(null)
        dispatch(clearClaimDetail())
      } else {
        setSelectedDetailClaim(null)
      }
    }

    // ─── Open Passbook Modal (Fetch fileUrl if from API list row) ───────────────
    const handleOpenPassbook = async (claim) => {
      if (!claim) return
      setSelectedPassbookClaim(claim)

        if (isApiBackedRole && !claim.passbookImage?.fileUrl && claim.claimId) {
          try {
            const fullClaim = await getNonPoClaimDetail(claim.claimId)
            setSelectedPassbookClaim((prev) =>
              prev?.claimId === fullClaim.claimId ? fullClaim : prev
            )
          } catch {
            // Keep basic bank details visible in modal if detail fetch fails
          }
        }
      }

      // ─── Action: Approve Claim ──────────────────────────────────────────────────
      const handleApprove = async (claim) => {
          if (role === 'account-manager' || claim.workflowStatus === WORKFLOW_STATUS.PENDING_AM) {
            setSelectedGstEntryClaim(claim)
            if (isApiBackedRole && !claim.attachments && claim.claimId) {
              try {
                const fullClaim = await getNonPoClaimDetail(claim.claimId)
                setSelectedGstEntryClaim((prev) =>
                  prev?.claimId === fullClaim.claimId ? fullClaim : prev
                )
              } catch {
                // Keep basic claim fields visible in modal
              }
            }
            return
          }

          const cid = claim.claimId

            if (isApiBackedRole) {
              try {
                const res = await dispatch(
                    approveRoleClaimThunk({
                      role,
                      claimId: cid,
                      comments: `Approved by ${roleTitle}`,
          })
        ).unwrap()

        toast.success(
          <div>
            <span className="font-bold">Claim {cid} Approved!</span>
            <p className="text-xs text-gray-600 mt-0.5">
              {res.message || `Advancing to next stage: ${ res.currentStage }`}
            </p>
          </div>
        )

        if (selectedDetailClaimId === cid) {
          handleCloseDetail()
        }
        loadData()
      } catch (err) {
        toast.error(typeof err === 'string' ? err : err?.message || 'Failed to approve claim. Please retry.')
      }
      return
    }

    // Mock approval for remaining roles
    setMockApprovingIds((prev) => ({ ...prev, [cid]: true }))
    try {
      const approverName = authContext?.name || authContext?.empName || roleTitle
      const updated = await approveExpenseRequest(cid, role, approverName, 'Approved by ' + roleTitle)

      setMockRequests((prev) => prev.map((r) => (r.claimId === cid ? updated : r)))

      toast.success(
        <div>
          <span className="font-bold">Claim {cid} Approved!</span>
          <p className="text-xs text-gray-600 mt-0.5">
            Advancing to next stage: {updated.currentStage}
          </p>
        </div>
      )

      if (selectedDetailClaim?.claimId === cid) {
        setSelectedDetailClaim(null)
      }
    } catch (err) {
      toast.error('Failed to approve claim. Please retry.')
    } finally {
      setMockApprovingIds((prev) => ({ ...prev, [cid]: false }))
    }
  }

  // ─── Action: AM Voucher Step 1 -> Step 2 (Open Expense Voucher Modal) ────────
  const handleGenerateVoucher = async (gstData) => {
    const todayStr = new Date().toISOString().slice(0, 10)

    if (isApiBackedRole) {
      const cid = gstData.claim?.claimId
      try {
        const preview = await dispatch(
          generateVoucherPreviewThunk({
            claimId: cid,
            totalGstAmount: gstData.totalGstAmount,
            gstType: gstData.gstType,
            voucherDate: todayStr,
          })
        ).unwrap()

        setSelectedGstEntryClaim(null)
        setSelectedVoucherData({
          ...preview,
          claim: gstData.claim,
          isViewOnly: false,
        })
      } catch (err) {
        toast.error(typeof err === 'string' ? err : err?.message || 'Failed to generate voucher preview.')
      }
      return
    }

    const rawNum = String(gstData.claim?.claimId || '').replace(/\D/g, '').slice(-4) || '0001'
    const generatedVoucherNo = `EV-${new Date().getFullYear()}-${rawNum}`

    setSelectedGstEntryClaim(null)
    setSelectedVoucherData({
      ...gstData,
      voucherNo: generatedVoucherNo,
      voucherDate: todayStr,
      isViewOnly: false,
    })
  }

  // ─── Action: AM Voucher Step 2 -> Back to Step 1 ─────────────────────────────
  const handleBackToGstEntry = () => {
    if (selectedVoucherData?.claim) {
      setSelectedGstEntryClaim(selectedVoucherData.claim)
    }
    setSelectedVoucherData(null)
  }

  // ─── Action: AM Post Voucher & Final Approve Claim ──────────────────────────
  const handlePostVoucher = async (voucherPayload) => {
    if (!voucherPayload?.claim && !voucherPayload?.claimId) return
    const cid = voucherPayload.claim?.claimId || voucherPayload.claimId

    if (isApiBackedRole) {
      try {
        const res = await dispatch(
          postExpenseVoucherThunk({
            claimId: cid,
            voucherPayload,
          })
        ).unwrap()

        toast.success(
          <div>
            <span className="font-bold">Expense Voucher Posted & Claim Approved!</span>
            <p className="text-xs text-gray-600 mt-0.5">
              {res.message || `Voucher ${voucherPayload.voucherNo} posted`}
            </p>
          </div>
        )

        setSelectedVoucherData(null)
        if (selectedDetailClaimId === cid) {
          handleCloseDetail()
        }
        loadData()
      } catch (err) {
        toast.error(typeof err === 'string' ? err : err?.message || 'Failed to post expense voucher. Please retry.')
      }
      return
    }

    setIsPostingVoucher(true)

    try {
      const approverName = authContext?.name || authContext?.empName || roleTitle || 'Accounts Manager'
      const updated = await approveExpenseRequest(
        cid,
        'account-manager',
        approverName,
        'Approved by Accounts Manager - Expense Voucher Posted',
        voucherPayload
      )

      setMockRequests((prev) => prev.map((r) => (r.claimId === cid ? updated : r)))

      toast.success(
        <div>
          <span className="font-bold">Expense Voucher Posted & Claim Approved!</span>
          <p className="text-xs text-gray-600 mt-0.5">
            Voucher {voucherPayload.voucherNo} posted • Debited: {formatAmountINR(voucherPayload.totalAmount)}
          </p>
        </div>
      )

      setSelectedVoucherData(null)
      if (selectedDetailClaim?.claimId === cid) {
        setSelectedDetailClaim(null)
      }
    } catch (err) {
      toast.error('Failed to post expense voucher. Please retry.')
    } finally {
      setIsPostingVoucher(false)
    }
  }

  // ─── Action: View Posted Voucher (View-only modal) ──────────────────────────
  const handleViewVoucher = async (claim) => {
    if (claim.expenseVoucher) {
      setSelectedVoucherData({
        ...claim.expenseVoucher,
        claim,
        isViewOnly: true,
      })
      return
    }

    if (isApiBackedRole && claim.hasExpenseVoucher && claim.claimId) {
      try {
        const fullClaim = await getNonPoClaimDetail(claim.claimId)
        if (fullClaim?.expenseVoucher) {
          setSelectedVoucherData({
            ...fullClaim.expenseVoucher,
            claim: fullClaim,
            isViewOnly: true,
          })
        }
      } catch {
        toast.error('Unable to load posted expense voucher.')
      }
    }
  }

  // ─── Action: Reject Claim (via Rejection Modal) ──────────────────────────────
  const handleConfirmReject = async (claimId, reason) => {
    if (isApiBackedRole) {
      try {
        const res = await dispatch(
          rejectRoleClaimThunk({
            role,
            claimId,
            rejectionReason: reason,
          })
        ).unwrap()

        toast.info(res.message || `Claim ${ claimId } has been rejected.`)
        setSelectedRejectClaim(null)
        if (selectedDetailClaimId === claimId) {
          handleCloseDetail()
        }
        loadData()
      } catch (err) {
        toast.error(typeof err === 'string' ? err : err?.message || 'Failed to reject claim. Please retry.')
      }
      return
    }

    setMockRejecting(true)
    try {
      const approverName = authContext?.name || authContext?.empName || roleTitle
      const updated = await rejectExpenseRequest(claimId, role, approverName, reason)

      setMockRequests((prev) => prev.map((r) => (r.claimId === claimId ? updated : r)))

      toast.info(`Claim ${ claimId } has been rejected.`)
      setSelectedRejectClaim(null)
      if (selectedDetailClaim?.claimId === claimId) {
        setSelectedDetailClaim(null)
      }
    } catch (err) {
      toast.error('Failed to reject claim. Please retry.')
    } finally {
      setMockRejecting(false)
    }
  }

  const handleClearFilters = () => {
    setSearchQuery('')
    setDebouncedSearch('')
    setUrgencyFilter('all')
    setExpenseTypeFilter('all')
    setSortBy('newest')
    setCurrentPage(1)
  }

  const activeDetailClaim = isApiBackedRole ? apiClaimDetail : selectedDetailClaim
  const isDetailOpen = isApiBackedRole ? Boolean(selectedDetailClaimId) : Boolean(selectedDetailClaim)
  const canActionDetail = Boolean(
    activeDetailClaim &&
      (activeDetailClaim.actionable ?? activeDetailClaim.workflowStatus === rolePendingStatus)
  )

  return (
    <div className="p-3 sm:p-6 max-w-7xl mx-auto space-y-5 sm:space-y-6">

      {/* ── Page Header Strip ──────────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-green-700 via-green-600 to-emerald-600 rounded-2xl p-4 sm:p-6 text-white shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-xl sm:text-2xl">⚡</span>
            <h1 className="text-lg sm:text-2xl font-bold tracking-tight">
              Non-PO Expense Approvals
            </h1>
            <span className="bg-white/20 text-white text-xs font-semibold px-2.5 py-0.5 rounded-full backdrop-blur-xs border border-white/30">
              {roleTitle}
            </span>
          </div>
          <p className="text-green-100 text-xs sm:text-sm">
            Review emergency site expenditure claims, verify bank passbooks, and approve disbursements.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex flex-wrap gap-1 bg-green-800/60 p-1 rounded-xl border border-green-500/30 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => {
              setActiveTab('pending')
              setCurrentPage(1)
            }}
            className={`px-3 sm:px-4 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'pending'
                ? 'bg-white text-green-800 shadow-sm'
                : 'text-green-100 hover:text-white'
            }`}
          >
            <span>⏳ Pending My Action</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                activeTab === 'pending'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-green-700 text-white'
              }`}
            >
              {kpis.pendingCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('all')
              setCurrentPage(1)
            }}
            className={`px-3 sm:px-4 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'all'
                ? 'bg-white text-green-800 shadow-sm'
                : 'text-green-100 hover:text-white'
            }`}
          >
            <span>📑 All Claims History</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                activeTab === 'all'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-green-700 text-white'
              }`}
            >
              {totalRegisterCount}
            </span>
          </button>
        </div>
      </div>

      {/* ── API Error Banner ───────────────────────────────────────────────── */}
      {inboxError && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-red-800 shadow-xs">
          <div className="flex items-start gap-3">
            <span className="text-xl">⚠️</span>
            <div>
              <p className="font-bold text-sm">Unable to load approval inbox</p>
              <p className="text-xs text-red-600 mt-0.5">{inboxError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={loadData}
            className="self-start sm:self-auto px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl transition cursor-pointer whitespace-nowrap"
          >
            ↻ Retry
          </button>
        </div>
      )}

      {/* ── KPI Summary Cards ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-2xs hover:shadow-xs transition">
          <div className="flex items-center justify-between text-xs text-gray-500 font-semibold mb-1">
            <span>Pending Approval</span>
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse"></span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-600">
            {kpis.pendingCount}
          </div>
          <div className="text-[11px] text-gray-400 mt-1">Awaiting {roleTitle} sign-off</div>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-2xs hover:shadow-xs transition">
          <div className="flex items-center justify-between text-xs text-gray-500 font-semibold mb-1">
            <span>Pending Value (₹)</span>
            <span className="text-green-600 font-bold">₹</span>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-gray-800 truncate">
            {formatAmountINR(kpis.pendingTotalAmount)}
          </div>
          <div className="text-[11px] text-gray-400 mt-1">Emergency disbursement sum</div>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-2xs hover:shadow-xs transition">
          <div className="flex items-center justify-between text-xs text-gray-500 font-semibold mb-1">
            <span>Critical Urgency</span>
            <span className="text-red-500 font-bold">🔥</span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-red-600">
            {kpis.criticalCount}
          </div>
          <div className="text-[11px] text-gray-400 mt-1">Requires same-day approval</div>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-2xs hover:shadow-xs transition">
          <div className="flex items-center justify-between text-xs text-gray-500 font-semibold mb-1">
            <span>Total In Register</span>
            <span className="text-blue-600 font-bold">📊</span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-gray-800">
            {totalRegisterCount}
          </div>
          <div className="text-[11px] text-gray-400 mt-1">Cumulative role archive</div>
        </div>
      </div>

      {/* ── Filter Bar ─────────────────────────────────────────────────────── */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-2xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search Box */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Claim ID, site, employee, payee..."
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-gray-50/50"
            />
            <span className="absolute left-3 top-2.5 text-gray-400 text-sm pointer-events-none">
              🔍
            </span>
          </div>

          {/* Urgency Filter */}
          <div>
            <select
              value={urgencyFilter}
              onChange={(e) => {
                setUrgencyFilter(e.target.value)
                setCurrentPage(1)
              }}
              className="w-full py-2 px-3 text-xs sm:text-sm border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white cursor-pointer"
            >
              <option value="all">All Urgencies</option>
              {URGENCY_OPTIONS.map((u) => (
                <option key={u.value} value={u.value}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>

          {/* Expense Type Filter */}
          <div>
            <select
              value={expenseTypeFilter}
              onChange={(e) => {
                setExpenseTypeFilter(e.target.value)
                setCurrentPage(1)
              }}
              className="w-full py-2 px-3 text-xs sm:text-sm border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white cursor-pointer"
            >
              <option value="all">All Expense Types</option>
              {expenseTypeOptions.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value)
                setCurrentPage(1)
              }}
              className="flex-1 py-2 px-3 text-xs sm:text-sm border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white cursor-pointer"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="amountDesc">Sort: Highest Amount</option>
              <option value="amountAsc">Sort: Lowest Amount</option>
              {isApiBackedRole && <option value="urgency">Sort: Urgency</option>}
            </select>

            {(searchQuery || urgencyFilter !== 'all' || expenseTypeFilter !== 'all' || sortBy !== 'newest') && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="px-3 py-2 text-xs font-semibold text-gray-600 hover:text-red-600 bg-gray-100 hover:bg-red-50 rounded-xl transition cursor-pointer"
                title="Clear Filters"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Table Container (Contained Horizontal Scrollbar inside Table, not page) ── */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[1100px]">
            <thead>
              <tr className="bg-gray-50/80 border-b border-gray-200 text-gray-600 uppercase text-[11px] font-bold tracking-wider">
                <th className="py-3.5 px-3 text-center w-14 font-bold">Sr. No.</th>
                <th className="py-3.5 px-4">Claim ID & Date</th>
                <th className="py-3.5 px-4">Requester</th>
                <th className="py-3.5 px-4">Site & Cost Centre</th>
                <th className="py-3.5 px-4">Expense & Urgency</th>
                <th className="py-3.5 px-4 text-right">Amount (₹)</th>
                <th className="py-3.5 px-4">Bank & Proof</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <span className="w-6 h-6 border-2 border-green-600 border-t-transparent rounded-full animate-spin"></span>
                      <span className="text-xs font-medium">Loading claims...</span>
                    </div>
                  </td>
                </tr>
              ) : displayedRequests.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center gap-1.5">
                      <span className="text-3xl">📭</span>
                      <p className="font-semibold text-gray-700 text-sm">
                        {activeTab === 'pending'
                          ? 'No pending claims requiring your approval.'
                          : 'No claims match your filter criteria.'}
                      </p>
                      <p className="text-xs text-gray-400">
                        {activeTab === 'pending'
                          ? 'All claims have been reviewed or are in other stages.'
                          : 'Try resetting the filters or searching with different terms.'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                displayedRequests.map((claim, index) => {
                  const isActionable =
                    typeof claim.actionable === 'boolean'
                      ? claim.actionable
                      : claim.workflowStatus === rolePendingStatus
                  const isApproving = approvingIds[claim.claimId] || false

                  return (
                    <tr
                      key={claim.claimId}
                      className="hover:bg-green-50/30 transition border-b border-gray-100"
                    >
                      {/* Sr. No. */}
                      <td className="py-3.5 px-3 text-center font-mono text-gray-500 font-semibold text-xs">
                        {(currentPage - 1) * pageSize + index + 1}
                      </td>

                      {/* 1. Claim ID & Date */}
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => handleOpenDetail(claim)}
                          className="font-mono font-bold text-green-700 hover:text-green-900 hover:underline block text-left cursor-pointer"
                          title="Click to view full claim details"
                        >
                          {claim.claimId}
                        </button>
                        <span className="text-gray-400 text-[11px] block mt-0.5">
                          {formatDateDMY(claim.claimDate)}
                        </span>
                      </td>

                      {/* 2. Requester */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-gray-800">{claim.employeeName}</div>
                        <div className="text-gray-400 text-[11px]">
                          {claim.requesterRole} • Region {claim.region}
                        </div>
                      </td>

                      {/* 3. Site & Cost Centre */}
                      <td className="py-3.5 px-4 max-w-[200px]">
                        <div className="font-medium text-gray-800 truncate" title={claim.siteName}>
                          {claim.siteName}
                        </div>
                        <div className="text-gray-500 text-[11px] font-mono">
                          {claim.costCentre}
                          {claim.billable === 'Yes' && (
                            <span className="ml-1 text-green-700 font-sans font-semibold">
                              (Billable)
                            </span>
                          )}
                        </div>
                      </td>

                      {/* 4. Expense & Urgency */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-gray-800 text-xs">
                          {claim.expenseType}
                        </div>
                        <div className="text-[11px] text-gray-500 truncate max-w-[180px] mb-1" title={claim.categoryName}>
                          {claim.categoryName}
                        </div>
                        <NonPoUrgencyBadge urgency={claim.urgency} />
                      </td>

                      {/* 5. Requested Amount */}
                      <td className="py-3.5 px-4 text-right">
                        <span className="font-extrabold text-green-800 text-sm">
                          {formatAmountINR(claim.amountRequested)}
                        </span>
                      </td>

                      {/* 6. Bank & Passbook Proof (With Eye icon) */}
                      <td className="py-3.5 px-4">
                        <div className="text-xs font-semibold text-gray-800 truncate max-w-[160px]" title={claim.accountHolderName}>
                          {claim.accountHolderName}
                        </div>
                        <div className="text-[11px] text-gray-500 font-mono">
                          {claim.bankAccountNo ? `A / C •••• ${ claim.bankAccountNo.slice(-4) } ` : '—'}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleOpenPassbook(claim)}
                          className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-md transition shadow-2xs cursor-pointer"
                          title="View Bank Passbook / Cancelled Cheque proof"
                        >
                          <span>👁️</span> Passbook Proof
                        </button>
                      </td>

                      {/* 7. Status */}
                      <td className="py-3.5 px-4">
                        <NonPoStatusBadge status={claim.workflowStatus} />
                      </td>

                      {/* 8. Action Buttons */}
                      <td className="py-3.5 px-4 text-center">
                        {isActionable ? (
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleApprove(claim)}
                              disabled={isApproving}
                              className="px-3 py-1.5 text-xs font-bold text-white bg-green-600 hover:bg-green-700 active:scale-[0.98] rounded-lg shadow-2xs transition flex items-center gap-1 disabled:opacity-50 cursor-pointer"
                              title="Approve and forward to next stage"
                            >
                              {isApproving ? (
                                <>
                                  <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                  <span>...</span>
                                </>
                              ) : (
                                <>
                                  <span>✓</span> Approve
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => setSelectedRejectClaim(claim)}
                              disabled={isApproving}
                              className="px-2.5 py-1.5 text-xs font-bold text-red-600 bg-red-50 border border-red-200 hover:bg-red-100 rounded-lg transition flex items-center gap-1 disabled:opacity-50 cursor-pointer"
                              title="Reject with mandatory reason"
                            >
                              <span>✕</span> Reject
                            </button>

                            <button
                              type="button"
                              onClick={() => handleOpenDetail(claim)}
                              className="p-1.5 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition cursor-pointer"
                              title="View full claim details"
                            >
                              ℹ️
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center gap-1.5">
                            {(claim.expenseVoucher || claim.hasExpenseVoucher) && (
                              <button
                                type="button"
                                onClick={() => handleViewVoucher(claim)}
                                className="px-2.5 py-1 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition shadow-2xs flex items-center gap-1 cursor-pointer"
                                title="View formal Expense Voucher"
                              >
                                <span>📑</span> Voucher
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleOpenDetail(claim)}
                              className="px-3 py-1 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition cursor-pointer"
                            >
                              View Details
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ── Pagination UI ──────────────────────────────────────────────────── */}
        <div className="bg-gray-50/90 border-t border-gray-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="text-gray-500">
            Showing{' '}
            <span className="font-semibold text-gray-700">
              {totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1}
            </span>{' '}
            to{' '}
            <span className="font-semibold text-gray-700">
              {Math.min(currentPage * pageSize, totalItems)}
            </span>{' '}
            of <span className="font-semibold text-gray-700">{totalItems}</span>{' '}
            entries
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs text-gray-600">
              <span>Rows:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value))
                  setCurrentPage(1)
                }}
                className="border border-gray-300 rounded-lg px-2 py-1 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-green-500 cursor-pointer"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(1)}
                className="px-2.5 py-1 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-40 transition font-mono text-xs cursor-pointer disabled:cursor-not-allowed"
                title="First Page"
              >
                ««
              </button>
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                className="px-2.5 py-1 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-40 transition text-xs font-medium cursor-pointer disabled:cursor-not-allowed"
              >
                Prev
              </button>

              <span className="px-3 py-1 font-bold text-xs bg-green-50 text-green-700 border border-green-200 rounded-lg">
                {currentPage} / {totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                className="px-2.5 py-1 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-40 transition text-xs font-medium cursor-pointer disabled:cursor-not-allowed"
              >
                Next
              </button>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage(totalPages)}
                className="px-2.5 py-1 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-40 transition font-mono text-xs cursor-pointer disabled:cursor-not-allowed"
                title="Last Page"
              >
                »»
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── MODALS ─────────────────────────────────────────────────────────── */}

      {/* 1. Bank Passbook Image Modal */}
      <NonPoBankPassbookModal
        isOpen={Boolean(selectedPassbookClaim)}
        claim={selectedPassbookClaim}
        onClose={() => setSelectedPassbookClaim(null)}
      />

      {/* 2. Rejection Reason Modal */}
      <NonPoRejectModal
        isOpen={Boolean(selectedRejectClaim)}
        claim={selectedRejectClaim}
        isRejecting={isRejecting}
        onClose={() => setSelectedRejectClaim(null)}
        onConfirmReject={handleConfirmReject}
      />

      {/* 3. Claim Full Details Drawer / Modal */}
      <NonPoClaimDetailDrawer
        isOpen={isDetailOpen}
        claim={activeDetailClaim}
        isLoading={isApiBackedRole ? apiDetailLoading : false}
        error={isApiBackedRole ? apiDetailError : null}
        onRetry={() => selectedDetailClaimId && dispatch(fetchNonPoClaimDetail(selectedDetailClaimId))}
        canAction={canActionDetail}
        isApproving={activeDetailClaim ? approvingIds[activeDetailClaim.claimId] : false}
        onClose={handleCloseDetail}
        onApprove={(claim) => handleApprove(claim)}
        onReject={(claim) => {
          handleCloseDetail()
          setSelectedRejectClaim(claim)
        }}
        onOpenPassbook={(claim) => handleOpenPassbook(claim)}
        onViewVoucher={(claim) => handleViewVoucher(claim)}
      />

      {/* 4. AM Step 1: GST Entry Modal */}
      <NonPoGstEntryModal
        isOpen={Boolean(selectedGstEntryClaim)}
        claim={selectedGstEntryClaim}
        isGenerating={isApiBackedRole ? apiGeneratingVoucher : false}
        apiError={isApiBackedRole ? apiVoucherPreviewError : null}
        onClose={() => setSelectedGstEntryClaim(null)}
        onGenerateVoucher={handleGenerateVoucher}
      />

      {/* 5. AM Step 2: Formal Expense Voucher Modal */}
      <NonPoExpenseVoucherModal
        isOpen={Boolean(selectedVoucherData)}
        voucherData={selectedVoucherData}
        isPosting={isApiBackedRole ? apiPostingVoucher : isPostingVoucher}
        isViewOnly={selectedVoucherData?.isViewOnly || false}
        onClose={() => setSelectedVoucherData(null)}
        onBack={handleBackToGstEntry}
        onPostVoucher={handlePostVoucher}
      />
    </div>
  )
}

export default NonPoApprovalInbox
