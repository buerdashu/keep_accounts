export function parseMoneyToCents(value: string) {
  const normalized = value.trim()

  if (!/^\d+(\.\d{0,2})?$/.test(normalized)) {
    return null
  }

  const [yuan, cents = ''] = normalized.split('.')
  return Number(yuan) * 100 + Number(cents.padEnd(2, '0'))
}

export function centsToInputValue(value: number) {
  const sign = value < 0 ? '-' : ''
  const absoluteValue = Math.abs(value)
  const yuan = Math.floor(absoluteValue / 100)
  const cents = absoluteValue % 100

  if (cents === 0) {
    return `${sign}${yuan}`
  }

  return `${sign}${yuan}.${String(cents).padStart(2, '0')}`
}

export function centsToDecimal(value: number) {
  return Number(centsToInputValue(value))
}

export function formatCurrencyFromCents(value: number) {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
  }).format(value / 100)
}
