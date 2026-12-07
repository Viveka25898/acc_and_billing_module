import React from 'react'

const NonPoLiabilityLedgerFilter = ({
  filters,
  onFilterChange,
  onReset,
  costCenters = [],
  siteStates = [],
}) => {
  const handleChange = (field, value) => {
    onFilterChange({
      ...filters,
      [field]: value,
    })
  }

  return (
    <div className="bg-gray-50 p-4 sm:p-6 border-b border-gray-200">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3 sm:gap-4 items-end">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">From Date</label>
          <input
            type="date"
            value={filters.fromDate}
            onChange={(e) => handleChange('fromDate', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">To Date</label>
          <input
            type="date"
            value={filters.toDate}
            onChange={(e) => handleChange('toDate', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Entry Type</label>
          <select
            value={filters.entryType}
            onChange={(e) => handleChange('entryType', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer"
          >
            <option value="All">All Types</option>
            <option value="Voucher Accrued">Voucher Accrued</option>
            <option value="Payment">Payment</option>
            <option value="Opening">Opening</option>
            <option value="Reversal">Reversal</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Cost Center</label>
          <select
            value={filters.costCenter}
            onChange={(e) => handleChange('costCenter', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer"
          >
            <option value="All">All Cost Centers</option>
            {costCenters.map((cc) => (
              <option key={cc} value={cc}>
                {cc}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Site State</label>
          <select
            value={filters.siteState}
            onChange={(e) => handleChange('siteState', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer"
          >
            <option value="All">All States</option>
            {siteStates.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Billable</label>
          <select
            value={filters.billable}
            onChange={(e) => handleChange('billable', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer"
          >
            <option value="All">All</option>
            <option value="Yes">Yes (Billable)</option>
            <option value="No">No (Non-Billable)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Search</label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Voucher, Claim ID, Payee..."
              value={filters.searchText}
              onChange={(e) => handleChange('searchText', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <button
              type="button"
              onClick={onReset}
              className="px-3 py-2 text-xs font-semibold text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-100 cursor-pointer whitespace-nowrap"
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default NonPoLiabilityLedgerFilter
