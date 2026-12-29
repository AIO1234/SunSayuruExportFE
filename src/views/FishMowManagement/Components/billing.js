export const billingTypes = [
  { value: 'fish_mow', text: 'Fish Mow Unit Price' },
  { value: 'full_fish', text: 'Full Fish Unit Price' },
]

export const billingColumn = {
  key: 'billing_type',
  label: 'Billing Type',
  formatter: value => billingTypes.find(option => option.value === value)?.text || billingTypes[0].text,
}

function hundredths(amount) {
  const value = String(amount)
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(value)) return null

  const [whole, fraction = ''] = value.split('.')
  return BigInt(`${whole || '0'}${fraction.padEnd(2, '0')}`)
}

export function billedPrice(product) {
  return product.billing_type === 'full_fish' ? product.full_fish_unit_price : product.unit_price
}

export function productAmountInCents(product) {
  const fullFish = product.billing_type === 'full_fish'
  const price = hundredths(billedPrice(product))
  const quantity = hundredths(fullFish ? product.full_fish_weight : product.number_of_pieces)
  if (price === null || quantity === null) return null

  // Match the order's per-product rounding to the nearest cent.
  return (price * quantity + BigInt(50)) / BigInt(100)
}

export function productTotal(product) {
  const cents = productAmountInCents(product)
  return cents === null ? null : Number(cents) / 100
}
