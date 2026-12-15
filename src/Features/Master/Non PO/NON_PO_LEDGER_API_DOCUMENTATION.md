# Non-PO Expense & Liability Ledger API Documentation

**Base Prefix:** `/api/v1/account-master/ledger` (with optional `/legacy/api/v1` gateway prefix per environment).

---

## 1. Non-PO Expense Ledger (`X2003001`)

### 1.1 Data Sourcing & Integration Rule-Set

| Table Column | Source Module | Backend Sourcing Rules & Triggers |
| :--- | :--- | :--- |
| **Date** | Accounts | Date the Non-PO Expense Voucher was posted (`voucherDate`). |
| **Voucher No** | Accounts | **Trigger:** When Accounts Manager (AM) posts the Expense Voucher (`POST /non-po-expenses/:claimId/post-expense-voucher`), the system generates `EV-YYYY-XXXXXX`. |
| **Claim ID** | Non-PO Module | Reference claim number (`NPO-YYYY-<R>-XXXXXX`) linked to the posted voucher. |
| **Entry Type** | Accounts | `Opening`, `Expense Voucher`, or `Reversal`. |
| **Cost Center** | Non-PO Module | Financial cost centre mapped to the site on the claim (e.g., `BR109`, `CC-MH02-BKC`). |
| **Site** | Non-PO / Master | Operational site name where the expense was incurred. |
| **Site State** | Master (Site) | State derived from the operational site master record (e.g., `Delhi`, `Maharashtra`, `Karnataka`). |
| **Expense Type** | Non-PO Module | Classification from the claim (e.g., `Equipment / Emergency Breakdown`, `Site Operational Expense`). |
| **Billable to Client** | Non-PO Module | `"Yes"` or `"No"` indicating whether the expense is client-billable. |
| **Client** | Non-PO / Master | Client name when `billable === "Yes"`; `null` (displayed as `—`) when `billable === "No"`. |
| **Beneficiary** | Non-PO Module | Payee / beneficiary name from the claim (`accountHolderName`). |
| **Debit (₹)** | Accounts | Net base expense debited to `X2003001` (excludes input GST; GST goes to `A3007001001–003`). |
| **Credit (₹)** | Accounts | `0.00` for normal bookings; populated only for voucher reversals/adjustments. |
| **Balance (₹)** | Accounts | Running `DR` balance (`openingBalance + cumulativeDebit - cumulativeCredit`). |
| **Narration** | Accounts | Journal narration saved at voucher posting. |
| **Approved By** | Non-PO / Auth | Accounts Manager name/role who posted the voucher. |
| **Attachments** | Non-PO Module | Count of supporting documents attached to the claim/voucher. |

#### Source Precedence & Fallback Chain (CAUTION)
- **Site / Cost Center / Site State:** 1) Claim Snapshot (`siteName`, `costCentre`) → 2) Site Master (`siteId` lookup for `siteState`) → 3) Requester Default Region/Cost Center.
- **Financial Values (`Debit`/`Credit`):** Accounts GL journal lines **always** override `amountRequested` on the claim (since GST input credit is split out of `baseExpense`).
- **Data Completeness Flag:** If secondary Non-PO claim metadata (e.g., `expenseType` or `siteState`) is missing, do **not** fail the API—return `"dataCompleteness": "PARTIAL"`.

#### Document Link Policy (NOTE)
- If a voucher PDF/attachment link (`voucherLink`) is returned, it must be a short-lived signed URL (or authenticated endpoint). If unavailable, return `null` so the frontend renders a disabled icon gracefully.

---

### 1.2 Non-PO Expense Ledger Summary API (Header & Footer Totals)

- **Endpoint:** `GET /api/v1/account-master/ledger/non-po-expense/:glCode/summary`
- **Purpose:** Feeds Top Header metadata and Bottom Footer totals without scanning paginated rows on the frontend.
- **Strict GL Validation:** `glCode` must be a valid postable Non-PO Expense ledger (`X2003001` or `X2003XXX` with `isPostable = true`). Reject folder codes (e.g., `X2003`) with `400 INVALID_GL_CODE`.
- **Query Parameters:**
  - `fromDate` (Date `YYYY-MM-DD`, Optional)
  - `toDate` (Date `YYYY-MM-DD`, Optional)
  - `costCenter` (String, Optional)
  - `siteState` (String, Optional)
  - `billable` (`Yes` | `No`, Optional)

**Response Example (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "generatedAt": "2026-12-05T14:30:00Z",
    "currency": "INR",
    "headerDetails": {
      "glCode": "X2003001",
      "parentGl": "X2003",
      "accountName": "Non PO Expense Ledger",
      "accountType": "Expense (P&L)",
      "financialYear": "FY 2026-27",
      "period": "Apr 2026 - Mar 2027",
      "openingBalanceDate": "2026-04-01",
      "status": "Active",
      "description": "Emergency & Unplanned Non-PO Operational Expense Ledger",
      "totalSites": 3,
      "totalTransactions": 4
    },
    "summaryCards": {
      "openingBalance": 0.00,
      "totalDebit": 110127.12,
      "totalCredit": 0.00,
      "closingBalance": 110127.12,
      "balanceType": "DR"
    },
    "filterOptions": {
      "costCenters": ["BR109", "CC-MH02-BKC", "CC-BLR01-TECH"],
      "siteStates": ["Delhi", "Maharashtra", "Karnataka"]
    }
  }
}
```

---

### 1.3 Non-PO Expense Ledger Data Grid API (Paginated List)

- **Endpoint:** `GET /api/v1/account-master/ledger/non-po-expense/:glCode/entries`
- **Purpose:** Populates the paginated ledger table with lightweight presentation columns.
- **Query Parameters:**
  - `page` (Integer, Default `1`)
  - `limit` (Integer, Default `20`, Max `100`)
  - `fromDate`, `toDate` (Date `YYYY-MM-DD`, Optional)
  - `entryType` (`Opening` | `Expense Voucher` | `Reversal`, Optional)
  - `costCenter` (String, Optional)
  - `siteState` (String, Optional)
  - `billable` (`Yes` | `No`, Optional)
  - `search` (String — matches `voucherNo`, `claimId`, `site`, `client`, `beneficiary`, `narration`, Optional)
  - `sortBy` (`date` | `debit` | `voucherNo`, Default `date`)
  - `sortOrder` (`asc` | `desc`, Default `asc`)
  - `includeReversed` (Boolean, Default `false`)

**Response Example (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "entries": [
      {
        "entryId": "exp-entry-uuid-101",
        "date": "2026-11-22",
        "voucherNo": "EV-2026-000005",
        "voucherLink": null,
        "claimId": "NPO-2026-S-000005",
        "entryType": "Expense Voucher",
        "rowType": "normal",
        "costCenter": "CC-BLR01-TECH",
        "site": "Manyata Tech Park, Bengaluru",
        "siteState": "Karnataka",
        "expenseType": "Equipment / Emergency Breakdown",
        "billable": "Yes",
        "clientId": "client-infosys",
        "clientName": "Infosys BPM",
        "beneficiary": "Apex Power Controls & Services",
        "debit": 32627.12,
        "credit": 0.00,
        "balance": 84627.12,
        "balanceType": "DR",
        "narration": "Emergency HT busbar replacement (Base excl. 18% GST)",
        "approvedBy": "Deepak Sharma (AM)",
        "entryStatus": "POSTED",
        "attachments": 2,
        "dataCompleteness": "FULL"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "totalItems": 4,
      "totalPages": 1,
      "hasNextPage": false,
      "hasPreviousPage": false
    }
  }
}
```

---

## 2. Non-PO Liability Ledger (`L2001003`)

### 2.1 Data Sourcing & Integration Rule-Set

| Table Column | Source Module | Backend Sourcing Rules & Triggers |
| :--- | :--- | :--- |
| **Date** | Accounts | Date the liability was accrued (Expense Voucher posted) or settled (Payment posted). |
| **Voucher No** | Accounts | `EV-YYYY-XXXXXX` for accrual credit; `PAY-YYYY-XXXXXX` for payment debit. |
| **Claim ID** | Non-PO Module | Linked claim reference (`NPO-YYYY-<R>-XXXXXX`). |
| **Entry Type** | Accounts | `Opening`, `Voucher Accrued`, `Payment`, or `Reversal`. |
| **Cost Center** | Non-PO Module | Cost centre from the originating claim/site. |
| **Site** | Non-PO / Master | Operational site name. |
| **Site State** | Master (Site) | State derived from Site Master. |
| **Billable to Client** | Non-PO Module | `"Yes"` or `"No"` indicating whether the claim is client-billable. |
| **Client** | Non-PO / Master | Client name when `billable === "Yes"`; `null` when `"No"`. |
| **Beneficiary** | Non-PO Module | Payee / beneficiary name (`accountHolderName`). |
| **Debit (₹)** | Accounts | Settlement amount debited when payment is released against `L2001003`. |
| **Credit (₹)** | Accounts | Gross payable amount (Expense + GST) credited to `L2001003` when AM posts the voucher. |
| **Balance (₹)** | Accounts | Running `CR` balance (`openingBalance + cumulativeCredit - cumulativeDebit`). |
| **Narration** | Accounts | Journal narration for accrual or payment settlement. |
| **Approved By** | Non-PO / Auth | Accounts Manager who posted the voucher or released payment. |
| **Attachments** | Non-PO Module | Count of supporting documents on the linked claim/voucher. |

*(Note: Bank Account Number, IFSC, and UTR fields are intentionally excluded from both the Liability Summary and Data Grid APIs.)*

---

### 2.2 Non-PO Liability Ledger Summary API (Header & Footer Totals)

- **Endpoint:** `GET /api/v1/account-master/ledger/non-po-liability/:glCode/summary`
- **Strict GL Validation:** `glCode` must be a valid postable Non-PO Liability ledger (`L2001003` with `isPostable = true`). Reject folder codes (`L2001`) with `400 INVALID_GL_CODE`.
- **Query Parameters:** `fromDate`, `toDate`, `costCenter`, `siteState`, `billable` (all Optional).

**Response Example (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "generatedAt": "2026-12-05T14:30:00Z",
    "currency": "INR",
    "headerDetails": {
      "glCode": "L2001003",
      "parentGl": "L2001",
      "accountName": "Non PO Liability Ledger",
      "accountType": "Current Liability",
      "financialYear": "FY 2026-27",
      "period": "Apr 2026 - Mar 2027",
      "openingBalanceDate": "2026-04-01",
      "status": "Active",
      "description": "Shared Liability Ledger for Approved Non-PO Emergency Expense Payables",
      "totalSites": 3,
      "totalTransactions": 4
    },
    "summaryCards": {
      "openingBalance": 0.00,
      "totalDebit": 52000.00,
      "totalCredit": 97500.00,
      "closingBalance": 45500.00,
      "balanceType": "CR"
    },
    "filterOptions": {
      "costCenters": ["BR109", "CC-MH02-BKC", "CC-BLR01-TECH"],
      "siteStates": ["Delhi", "Maharashtra", "Karnataka"]
    }
  }
}
```

---

### 2.3 Non-PO Liability Ledger Data Grid API (Paginated List)

- **Endpoint:** `GET /api/v1/account-master/ledger/non-po-liability/:glCode/entries`
- **Query Parameters:** `page`, `limit`, `fromDate`, `toDate`, `entryType` (`Opening` | `Voucher Accrued` | `Payment` | `Reversal`), `costCenter`, `siteState`, `billable` (`Yes` | `No`), `search`, `sortBy`, `sortOrder`, `includeReversed`.

**Response Example (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "entries": [
      {
        "entryId": "lib-entry-uuid-201",
        "date": "2026-11-22",
        "voucherNo": "EV-2026-000005",
        "voucherLink": null,
        "claimId": "NPO-2026-S-000005",
        "entryType": "Voucher Accrued",
        "rowType": "normal",
        "costCenter": "CC-BLR01-TECH",
        "site": "Manyata Tech Park, Bengaluru",
        "siteState": "Karnataka",
        "billable": "Yes",
        "clientId": "client-infosys",
        "clientName": "Infosys BPM",
        "beneficiary": "Apex Power Controls & Services",
        "debit": 0.00,
        "credit": 38500.00,
        "balance": 38500.00,
        "balanceType": "CR",
        "narration": "Gross payable accrued (incl. 18% GST) for HT busbar replacement",
        "approvedBy": "Deepak Sharma (AM)",
        "entryStatus": "POSTED",
        "attachments": 2,
        "dataCompleteness": "FULL"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "totalItems": 4,
      "totalPages": 1,
      "hasNextPage": false,
      "hasPreviousPage": false
    }
  }
}
```

---

## 3. Shared Entry Details API (Optional Row Expansion)

- **Endpoint:** `GET /api/v1/account-master/ledger/non-po/entries/:entryId/details`
- **Purpose:** Fetches full claim & voucher breakdown when a user clicks a row or voucher number.
- **Validation:** Returns `404 ENTRY_NOT_FOUND` if `:entryId` does not exist.

**Response Example (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "entryId": "exp-entry-uuid-101",
    "glCode": "X2003001",
    "claimId": "NPO-2026-S-000005",
    "voucherNo": "EV-2026-000005",
    "voucherDate": "2026-11-22",
    "expenseMetadata": {
      "expenseType": "Equipment / Emergency Breakdown",
      "categoryName": "Emergency Electrical & DG Breakdown",
      "urgency": "critical",
      "siteName": "Manyata Tech Park, Bengaluru",
      "siteState": "Karnataka",
      "costCenter": "CC-BLR01-TECH",
      "billable": "Yes",
      "clientName": "Infosys BPM"
    },
    "taxBreakdown": {
      "isGstBill": "Yes",
      "vendorGstin": "29AAACA1234F1Z5",
      "invoiceNumber": "INV-9921",
      "baseExpense": 32627.12,
      "cgstAmount": 2936.44,
      "sgstAmount": 2936.44,
      "igstAmount": 0.00,
      "totalAmount": 38500.00
    },
    "narration": "Emergency HT busbar replacement (Base excl. 18% GST)",
    "approvedBy": "Deepak Sharma (AM)"
  }
}
```

---

## 4. Edge Cases & Fault Tolerance Rules

1. **Invalid GL Code / Folder Code:** If `glCode` is a folder (`X2003` or `L2001`) or non-postable, return `400 INVALID_GL_CODE`.
2. **Invalid Date Range:** If `fromDate > toDate`, strictly return `400 BAD_REQUEST` (`"fromDate cannot be greater than toDate"`).
3. **Missing Secondary Metadata:** If `siteState` or `clientName` cannot be resolved from Site/Client masters, do **not** fail—return `null` / `"-"` with `"dataCompleteness": "PARTIAL"`.
4. **Missing Voucher PDF:** If the PDF/document is unavailable, return `"voucherLink": null`.
5. **Billable Consistency:** When `billable === "No"`, `clientId` and `clientName` must be `null`.
6. **No Sensitive Bank/UTR Exposure:** Bank account numbers, IFSC codes, and UTR references must **not** be included in any of these ledger responses.
