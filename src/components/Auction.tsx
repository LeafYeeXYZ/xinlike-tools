import { Gavel, Shuffle, Undo2 } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'

import { balance, checkBid, inventory, type Card, type Sale } from '../lib/auction'
import { shuffle } from '../lib/random'
import { RollingDraw } from './RollingDraw'

function label(card: Card) {
  return card.code ? `${card.name} · ${card.code}` : card.name
}

function SaleLog({ sales, budget, onUndo }: { sales: Sale[]; budget: number; onUndo: () => void }) {
  const buyers = Array.from(new Set(sales.map((s) => s.bidder)))
  return (
    <section className="mt-7">
      <div className="rule flex min-h-12 items-center justify-between gap-2">
        <h2 className="text-lg font-bold">成交记录 · {sales.length}</h2>
        {sales.length > 0 && (
          <button type="button" className="text-link minor" onClick={onUndo}>
            <Undo2 size={16} />
            撤销上一笔
          </button>
        )}
      </div>
      {sales.length ? (
        <>
          <ul className="my-3 flex flex-wrap gap-2" aria-label="各组余额">
            {buyers.map((buyer) => (
              <li className="well minor max-w-full px-3 py-2 wrap-anywhere" key={buyer}>
                {buyer} · 余 {balance(sales, buyer, budget)}
              </li>
            ))}
          </ul>
          <ol>
            {sales.map((sale) => (
              <li
                key={sale.card.name}
                className="rule grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_auto] gap-3 py-3 wrap-anywhere"
              >
                <span>{label(sale.card)}</span>
                <span>{sale.bidder}</span>
                <strong>{sale.price} 点</strong>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <p className="minor subtle pt-3">还没有成交，第一笔成交后将锁定预算</p>
      )}
    </section>
  )
}

export function Auction({
  cards,
  noun,
  filter,
}: {
  cards: Card[]
  noun: string
  filter?: ReactNode
}) {
  const [sales, setSales] = useState<Sale[]>([])
  const [selected, setSelected] = useState<Card | null>(null)
  const [seen, setSeen] = useState<string[]>([])
  const [budgetText, setBudget] = useState('100')
  const [buyer, setBuyer] = useState('')
  const [offer, setOffer] = useState<{ card: Card; value: string } | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const list = useId()
  const budget = Number(budgetText)
  const bidder = buyer.trim()
  const { available, choices } = inventory(cards, sales)
  const current = selected && available.includes(selected) ? selected : choices[0]
  const price = offer && offer.card === current ? offer.value : ''
  const left = balance(sales, bidder, budget)
  const groups = Array.from(
    new Set([
      ...sales.map((s) => s.bidder),
      ...Array.from({ length: 8 }, (_, i) => `第${i + 1}组`),
    ]),
  )

  function changeCard(card: Card | null) {
    setSelected(card)
    setError('')
    setNotice('')
    setOffer(null)
  }

  const otherCards = choices.filter((card) => card.name !== current?.name)
  const unseen = otherCards.filter((card) => !seen.includes(card.name))
  const pool = unseen.length ? unseen : otherCards

  function pick(card: Card) {
    setSeen(unseen.length ? [...seen, current.name] : [current.name])
    changeCard(card)
  }

  function sell() {
    if (!current) return
    const amount = Number(price)
    const problem = checkBid(budget, bidder, amount, sales)
    if (problem) {
      setError(problem)
      return
    }
    setSales([{ card: current, bidder, price: amount }, ...sales])
    changeCard(null)
    setNotice(`${bidder} 以 ${amount} 点拍下「${current.name}」，剩余 ${left - amount} 点`)
    setBuyer('')
  }

  return (
    <>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(19rem,1fr)]">
        <section className="panel auction-stage">
          {filter}
          <div className="my-4 grid grid-cols-2 items-center gap-2 first:mt-0 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
            <label className="col-span-2 flex min-w-0 items-center gap-2 sm:col-span-1">
              <span className="minor shrink-0">选择{noun}</span>
              <select
                className="field flex-1"
                aria-label={`选择${noun}`}
                value={current ? label(current) : ''}
                onChange={(event) =>
                  changeCard(available.find((item) => label(item) === event.target.value) ?? null)
                }
                disabled={!current}
              >
                {!current && <option value="">暂无拍品</option>}
                {available.map((item) => (
                  <option key={label(item)} value={label(item)}>
                    {label(item)}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="button"
              type="button"
              disabled={choices.length < 2}
              onClick={() => pick(shuffle(pool)[0])}
            >
              <Shuffle size={17} />
              随机抽取
            </button>
            <RollingDraw options={pool} onPick={pick} />
          </div>
          <div
            className="well flex min-h-[16rem] flex-col items-center justify-center gap-4 p-5 sm:min-h-[19rem] sm:p-8"
            aria-live="polite"
          >
            {current ? (
              <>
                {current.code && (
                  <span className="text-xl font-bold tracking-[.25em]">{current.code}</span>
                )}
                <h2 className="stage-title">{current.name}</h2>
                <p
                  className={
                    current.code
                      ? 'max-w-[36em] text-base leading-relaxed text-pretty sm:text-lg sm:leading-loose'
                      : 'text-center text-xl leading-relaxed text-balance sm:text-2xl'
                  }
                >
                  {current.description}
                </p>
              </>
            ) : (
              <p className="text-center text-xl">
                {!cards.length
                  ? '没有符合条件的职业，请调整筛选'
                  : filter
                    ? '当前范围已拍完，可调整筛选或回顾成交记录'
                    : '拍卖结束，一起看看大家的选择吧'}
              </p>
            )}
          </div>
          <p className="minor subtle mt-3">
            待拍 {choices.length} 项{filter ? ' · 同名职业只成交一次' : ' · 舒伯职业价值观'}
          </p>
        </section>
        <section className="panel">
          <h2 className="mb-4 text-xl font-bold">拍卖台</h2>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              sell()
            }}
          >
            <label className="label">
              每组预算（点）
              <input
                type="number"
                className="field"
                min="1"
                max="1000000"
                required
                value={budgetText}
                disabled={sales.length > 0}
                onChange={(e) => {
                  setBudget(e.target.value)
                  setError('')
                }}
              />
            </label>
            <label className="label">
              买家
              <input
                className="field"
                value={buyer}
                list={list}
                autoComplete="off"
                maxLength={24}
                placeholder="选择或填写组名"
                required
                onChange={(e) => {
                  setBuyer(e.target.value)
                  setError('')
                }}
              />
            </label>
            <datalist id={list}>
              {groups.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </datalist>
            <label className="label">
              成交价（点）
              <input
                className="field"
                type="number"
                min="1"
                required
                value={price}
                placeholder="输入成交价"
                onChange={(e) => {
                  setOffer({ card: current, value: e.target.value })
                  setError('')
                }}
              />
            </label>
            {bidder && (
              <p className="minor wrap-anywhere">
                {bidder} 当前余额 {left} 点
              </p>
            )}
            <button type="submit" className="button primary" disabled={!current}>
              <Gavel size={19} />
              确认成交
            </button>
            <div role="status" className={`minor wrap-anywhere ${error ? 'error' : 'subtle'}`}>
              {error || notice}
            </div>
          </form>
        </section>
      </div>
      <SaleLog
        sales={sales}
        budget={budget}
        onUndo={() => {
          changeCard(sales[0].card)
          setSales(sales.slice(1))
          setNotice(`已撤销「${sales[0].card.name}」的成交记录`)
        }}
      />
    </>
  )
}
