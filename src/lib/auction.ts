export type Card = { name: string; description: string; code?: string }
export type Sale = { card: Card; bidder: string; price: number }

export function balance(sales: Sale[], bidder: string, budget: number) {
  return sales.reduce((rest, sale) => (sale.bidder === bidder ? rest - sale.price : rest), budget)
}

export function inventory(cards: Card[], sales: Sale[]) {
  const taken = new Set(sales.map((sale) => sale.card.name))
  const available = cards.filter((card) => !taken.has(card.name))
  const choices = [...new Map(available.map((card) => [card.name, card])).values()]
  return { available, choices }
}

export function fitsCode(card: Card, filters: string[]) {
  return filters.every((letter, i) => !letter || card.code?.[i] === letter)
}

export function checkBid(budget: number, bidder: string, price: number, sales: Sale[]) {
  if (!Number.isInteger(budget) || budget < 1 || budget > 1000000)
    return '请设置 1 至 1000000 的整数预算'
  if (!bidder.trim()) return '请填写买家代号或组名'
  if (!Number.isInteger(price) || price < 1) return '成交价须为正整数'
  if (price > balance(sales, bidder.trim(), budget)) return '成交价超过了该买家的余额'
  return ''
}
