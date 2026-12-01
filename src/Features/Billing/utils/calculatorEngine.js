// Production-ready, deterministic Billing Calculator Engine (no eval)

const STORAGE_KEY = 'billing_calculator_history'
const MAX_HISTORY_ITEMS = 30

/**
 * Round to 2 decimal places safely avoiding IEEE-754 floating point drift
 */
export const round2 = (value) => {
  try {
    const num = Number(value)
    if (!Number.isFinite(num)) return 0
    return Math.round((num + Number.EPSILON) * 100) / 100
  } catch (error) {
    console.error('Error in round2:', error)
    return 0
  }
}

/**
 * Format number in Indian Rupee (INR) style: ₹ 1,23,456.78
 */
export const formatINR = (value, includeSymbol = true) => {
  try {
    const num = Number(value)
    if (!Number.isFinite(num)) return includeSymbol ? '₹ 0.00' : '0.00'
    const formatted = new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num)
    return includeSymbol ? `₹ ${formatted}` : formatted
  } catch (error) {
    console.error('Error in formatINR:', error)
    return includeSymbol ? '₹ 0.00' : '0.00'
  }
}

/**
 * Convert numeric amount to Indian Rupees in words (Crore / Lakh / Thousand)
 */
export const numberToINRWords = (amount) => {
  try {
    const num = Math.abs(Number(amount))
    if (!Number.isFinite(num)) return 'ZERO RUPEES ONLY'

    const rupees = Math.floor(num)
    const paise = Math.round((num - rupees) * 100)

    if (rupees === 0 && paise === 0) return 'ZERO RUPEES ONLY'

    const ones = ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE']
    const teens = [
      'TEN',
      'ELEVEN',
      'TWELVE',
      'THIRTEEN',
      'FOURTEEN',
      'FIFTEEN',
      'SIXTEEN',
      'SEVENTEEN',
      'EIGHTEEN',
      'NINETEEN',
    ]
    const tens = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'SIXTY', 'SEVENTY', 'EIGHTY', 'NINETY']

    const twoDigits = (n) => {
      if (n === 0) return ''
      if (n < 10) return ones[n]
      if (n < 20) return teens[n - 10]
      return `${tens[Math.floor(n / 10)]}${n % 10 ? ' ' + ones[n % 10] : ''}`
    }

    const threeDigits = (n) => {
      if (n === 0) return ''
      const h = Math.floor(n / 100)
      const rem = n % 100
      return `${h ? ones[h] + ' HUNDRED' : ''}${h && rem ? ' ' : ''}${twoDigits(rem)}`
    }

    let words = ''
    const crores = Math.floor(rupees / 10000000)
    const lakhs = Math.floor((rupees % 10000000) / 100000)
    const thousands = Math.floor((rupees % 100000) / 1000)
    const rest = rupees % 1000

    if (crores > 0) words += `${twoDigits(crores)} CRORE `
    if (lakhs > 0) words += `${twoDigits(lakhs)} LAKH `
    if (thousands > 0) words += `${twoDigits(thousands)} THOUSAND `
    if (rest > 0) words += `${threeDigits(rest)} `

    let result = `${Number(amount) < 0 ? 'MINUS ' : ''}${words.trim() || 'ZERO'} RUPEES`
    if (paise > 0) {
      result += ` AND ${twoDigits(paise)} PAISE`
    }
    return `${result} ONLY`
  } catch (error) {
    console.error('Error in numberToINRWords:', error)
    return ''
  }
}

/**
 * Safe arithmetic expression evaluator (supports +, -, *, /, %, parentheses, unary +/-)
 * Uses a recursive-descent parser — no eval() or Function()
 */
export const evaluateExpression = (rawExpr) => {
  try {
    if (typeof rawExpr !== 'string') {
      return { success: false, value: 0, error: 'Invalid expression' }
    }

    const expr = rawExpr
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-')
      .replace(/,/g, '')
      .trim()

    if (!expr) {
      return { success: true, value: 0, error: null }
    }

    // Validate allowed characters only
    if (!/^[0-9+\-*/%.()\s]+$/.test(expr)) {
      return { success: false, value: 0, error: 'Invalid characters in expression' }
    }

    // Tokenize
    const tokens = []
    let i = 0
    while (i < expr.length) {
      const ch = expr[i]
      if (ch === ' ') {
        i++
        continue
      }
      if ('+-*/%()'.includes(ch)) {
        tokens.push({ type: 'op', value: ch })
        i++
        continue
      }
      if ((ch >= '0' && ch <= '9') || ch === '.') {
        let numStr = ''
        let dotCount = 0
        while (i < expr.length && ((expr[i] >= '0' && expr[i] <= '9') || expr[i] === '.')) {
          if (expr[i] === '.') dotCount++
          if (dotCount > 1) {
            return { success: false, value: 0, error: 'Invalid decimal number' }
          }
          numStr += expr[i]
          i++
        }
        const parsed = Number(numStr)
        if (!Number.isFinite(parsed)) {
          return { success: false, value: 0, error: 'Invalid number' }
        }
        tokens.push({ type: 'num', value: parsed })
        continue
      }
      return { success: false, value: 0, error: 'Unexpected token' }
    }

    if (tokens.length === 0) {
      return { success: true, value: 0, error: null }
    }

    let pos = 0
    const peek = () => tokens[pos]
    const consume = () => tokens[pos++]

    // Grammar:
    // parseExpr -> parseTerm (('+' | '-') parseTerm)*
    // parseTerm -> parseUnary (('*' | '/' | '%') parseUnary)*
    // parseUnary -> ('+' | '-') parseUnary | parsePrimary
    // parsePrimary -> num | '(' parseExpr ')'

    const parsePrimary = () => {
      const tok = peek()
      if (!tok) throw new Error('Incomplete expression')
      if (tok.type === 'num') {
        consume()
        return tok.value
      }
      if (tok.type === 'op' && tok.value === '(') {
        consume()
        const val = parseExpr()
        const close = consume()
        if (!close || close.value !== ')') {
          throw new Error('Mismatched parentheses')
        }
        return val
      }
      throw new Error('Unexpected syntax')
    }

    const parseUnary = () => {
      const tok = peek()
      if (tok && tok.type === 'op' && (tok.value === '+' || tok.value === '-')) {
        consume()
        const val = parseUnary()
        return tok.value === '-' ? -val : val
      }
      return parsePrimary()
    }

    const parseTerm = () => {
      let left = parseUnary()
      while (
        peek() &&
        peek().type === 'op' &&
        (peek().value === '*' || peek().value === '/' || peek().value === '%')
      ) {
        const op = consume().value
        const right = parseUnary()
        if (op === '*') {
          left = left * right
        } else if (op === '/') {
          if (right === 0) throw new Error('Cannot divide by zero')
          left = left / right
        } else if (op === '%') {
          left = (left * right) / 100
        }
      }
      return left
    }

    const parseExpr = () => {
      let left = parseTerm()
      while (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value
        const right = parseTerm()
        left = op === '+' ? left + right : left - right
      }
      return left
    }

    const rawResult = parseExpr()
    if (pos < tokens.length) {
      throw new Error('Unexpected trailing input')
    }
    if (!Number.isFinite(rawResult)) {
      throw new Error('Result is out of range')
    }

    // Round to 6 decimals internally to remove binary float noise, display cleanly
    const clean = Math.round((rawResult + Number.EPSILON) * 1e6) / 1e6
    return { success: true, value: clean, error: null }
  } catch (error) {
    return { success: false, value: 0, error: error.message || 'Calculation error' }
  }
}

/**
 * GST & TDS Calculation
 */
export const calculateGstTds = ({
  amount = 0,
  gstRate = 18,
  mode = 'forward', // 'forward' (exclusive) | 'reverse' (inclusive)
  supplyType = 'intra', // 'intra' (CGST+SGST) | 'inter' (IGST)
  tdsEnabled = false,
  tdsRate = 2,
}) => {
  try {
    const numAmount = Math.max(0, Number(amount) || 0)
    const rate = Math.max(0, Number(gstRate) || 0)
    const tdsPct = tdsEnabled ? Math.max(0, Number(tdsRate) || 0) : 0

    let baseAmount = 0
    let totalGst = 0
    let grossTotal = 0

    if (mode === 'reverse') {
      baseAmount = rate > 0 ? numAmount / (1 + rate / 100) : numAmount
      totalGst = numAmount - baseAmount
      grossTotal = numAmount
    } else {
      baseAmount = numAmount
      totalGst = (baseAmount * rate) / 100
      grossTotal = baseAmount + totalGst
    }

    const cgst = supplyType === 'intra' ? totalGst / 2 : 0
    const sgst = supplyType === 'intra' ? totalGst / 2 : 0
    const igst = supplyType === 'inter' ? totalGst : 0

    // TDS is deducted on base taxable value
    const tdsAmount = (baseAmount * tdsPct) / 100
    const netPayable = grossTotal - tdsAmount

    return {
      success: true,
      baseAmount: round2(baseAmount),
      cgst: round2(cgst),
      sgst: round2(sgst),
      igst: round2(igst),
      totalGst: round2(totalGst),
      grossTotal: round2(grossTotal),
      tdsAmount: round2(tdsAmount),
      netPayable: round2(netPayable),
    }
  } catch (error) {
    console.error('Error in calculateGstTds:', error)
    return {
      success: false,
      baseAmount: 0,
      cgst: 0,
      sgst: 0,
      igst: 0,
      totalGst: 0,
      grossTotal: 0,
      tdsAmount: 0,
      netPayable: 0,
      error: error.message,
    }
  }
}

/**
 * Pro-Rata & Manpower Billing Calculation
 */
export const calculateProRata = ({
  rateType = 'monthly', // 'monthly' | 'daily'
  rate = 0,
  cycleDays = 30,
  presentDays = 30,
  headcount = 1,
  overtimeHours = 0,
  overtimeHourlyRate = 0,
  managementFeePercent = 0,
  gstRate = 18,
}) => {
  try {
    const r = Math.max(0, Number(rate) || 0)
    const cDays = Math.max(1, Number(cycleDays) || 30)
    const pDays = Math.max(0, Number(presentDays) || 0)
    const count = Math.max(0, Number(headcount) || 0)
    const otHours = Math.max(0, Number(overtimeHours) || 0)
    const otRate = Math.max(0, Number(overtimeHourlyRate) || 0)
    const mgmtPct = Math.max(0, Number(managementFeePercent) || 0)
    const gstPct = Math.max(0, Number(gstRate) || 0)

    const perDayRate = rateType === 'monthly' ? r / cDays : r
    const baseManpowerAmount = perDayRate * pDays * count
    const overtimeAmount = otHours * otRate
    const subtotal = baseManpowerAmount + overtimeAmount
    const managementFee = (subtotal * mgmtPct) / 100
    const taxableTotal = subtotal + managementFee
    const gstAmount = (taxableTotal * gstPct) / 100
    const grandTotal = taxableTotal + gstAmount

    return {
      success: true,
      perDayRate: round2(perDayRate),
      baseManpowerAmount: round2(baseManpowerAmount),
      overtimeAmount: round2(overtimeAmount),
      subtotal: round2(subtotal),
      managementFee: round2(managementFee),
      taxableTotal: round2(taxableTotal),
      gstAmount: round2(gstAmount),
      grandTotal: round2(grandTotal),
    }
  } catch (error) {
    console.error('Error in calculateProRata:', error)
    return {
      success: false,
      perDayRate: 0,
      baseManpowerAmount: 0,
      overtimeAmount: 0,
      subtotal: 0,
      managementFee: 0,
      taxableTotal: 0,
      gstAmount: 0,
      grandTotal: 0,
      error: error.message,
    }
  }
}

/**
 * Arrear Rate Difference Calculation
 */
export const calculateArrearDiff = ({
  oldRate = 0,
  newRate = 0,
  cycleDays = 30,
  affectedDays = 30,
  headcount = 1,
  gstRate = 18,
}) => {
  try {
    const oldR = Math.max(0, Number(oldRate) || 0)
    const newR = Math.max(0, Number(newRate) || 0)
    const cDays = Math.max(1, Number(cycleDays) || 30)
    const aDays = Math.max(0, Number(affectedDays) || 0)
    const count = Math.max(0, Number(headcount) || 0)
    const gstPct = Math.max(0, Number(gstRate) || 0)

    const rateDiffPerMonth = newR - oldR
    const perDayDiff = rateDiffPerMonth / cDays
    const arrearTaxable = perDayDiff * aDays * count
    const gstAmount = (arrearTaxable * gstPct) / 100
    const totalArrear = arrearTaxable + gstAmount

    return {
      success: true,
      rateDiffPerMonth: round2(rateDiffPerMonth),
      perDayDiff: round2(perDayDiff),
      arrearTaxable: round2(arrearTaxable),
      gstAmount: round2(gstAmount),
      totalArrear: round2(totalArrear),
    }
  } catch (error) {
    console.error('Error in calculateArrearDiff:', error)
    return {
      success: false,
      rateDiffPerMonth: 0,
      perDayDiff: 0,
      arrearTaxable: 0,
      gstAmount: 0,
      totalArrear: 0,
      error: error.message,
    }
  }
}

/**
 * Margin & Markup Calculation
 */
export const calculateMarginMarkup = ({ cost = 0, billingRate = 0 }) => {
  try {
    const c = Math.max(0, Number(cost) || 0)
    const b = Math.max(0, Number(billingRate) || 0)
    const profit = b - c
    const marginPercent = b > 0 ? (profit / b) * 100 : 0
    const markupPercent = c > 0 ? (profit / c) * 100 : 0

    return {
      success: true,
      profit: round2(profit),
      marginPercent: round2(marginPercent),
      markupPercent: round2(markupPercent),
    }
  } catch (error) {
    console.error('Error in calculateMarginMarkup:', error)
    return {
      success: false,
      profit: 0,
      marginPercent: 0,
      markupPercent: 0,
      error: error.message,
    }
  }
}

/**
 * History localStorage helpers
 */
export const getCalculatorHistory = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    console.error('Error reading calculator history:', error)
    return []
  }
}

export const saveCalculatorHistoryItem = (entry) => {
  try {
    const existing = getCalculatorHistory()
    const newItem = {
      id: `CALC_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      expression: entry.expression,
      result: entry.result,
      timestamp: new Date().toISOString(),
    }
    const updated = [newItem, ...existing].slice(0, MAX_HISTORY_ITEMS)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    return updated
  } catch (error) {
    console.error('Error saving calculator history:', error)
    return getCalculatorHistory()
  }
}

export const clearCalculatorHistory = () => {
  try {
    localStorage.removeItem(STORAGE_KEY)
    return []
  } catch (error) {
    console.error('Error clearing calculator history:', error)
    return []
  }
}
