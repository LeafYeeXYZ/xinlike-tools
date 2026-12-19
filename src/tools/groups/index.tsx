import { Copy, Dices, PenLine, Shuffle } from 'lucide-react'
import { useState } from 'react'

import { makeGroups, participants } from '../../lib/groups'
import { shuffle } from '../../lib/random'

export default function Groups() {
  const [useNames, setUseNames] = useState(false)
  const [total, setTotal] = useState('40')
  const [names, setNames] = useState('')
  const [count, setCount] = useState('8')
  const [groups, setGroups] = useState<string[][]>([])
  const [order, setOrder] = useState<number[]>([])
  const [error, setError] = useState('')
  const [copyStatus, setCopyStatus] = useState<'ok' | 'manual' | null>(null)
  const members = participants(names, Number(total), useNames)
  const text = groups.map((group, i) => `第${i + 1}组：${group.join('、')}`).join('\n')
  const current = order.at(-1)

  function divide() {
    setOrder([])
    setCopyStatus(null)
    setError('')
    try {
      setGroups(makeGroups(members, Number(count)))
    } catch (err) {
      setError(err instanceof Error ? err.message : '请检查人数和组数')
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopyStatus('ok')
    } catch {
      setCopyStatus('manual')
    }
  }
  if (!groups.length)
    return (
      <form
        className="panel mx-auto max-w-xl space-y-6"
        onSubmit={(e) => {
          e.preventDefault()
          divide()
        }}
        onChange={() => setError('')}
      >
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            className="button"
            aria-pressed={!useNames}
            onClick={() => {
              setUseNames(false)
              setError('')
            }}
          >
            连续学号
          </button>
          <button
            type="button"
            className="button"
            aria-pressed={useNames}
            onClick={() => {
              setUseNames(true)
              setError('')
            }}
          >
            粘贴名单
          </button>
        </div>
        {useNames ? (
          <label className="label">
            每行一个代号，空行会跳过
            <textarea
              className="field"
              placeholder={'小树\n小叶\n小花\n小草'}
              maxLength={10000}
              rows={6}
              value={names}
              required
              onChange={(e) => setNames(e.target.value)}
            />
          </label>
        ) : (
          <label className="label">
            全班人数
            <input
              type="number"
              className="field"
              min={2}
              max={300}
              value={total}
              required
              onChange={(e) => setTotal(e.target.value)}
            />
          </label>
        )}
        <label className="label">
          分成几组
          <input
            type="number"
            className="field"
            min={2}
            max={300}
            value={count}
            required
            onChange={(e) => setCount(e.target.value)}
          />
        </label>
        <p className="minor subtle">
          共 {members.length} 人 · 名单只在当前页面使用，建议用学号或代号
        </p>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button type="submit" className="button primary w-full">
          <Shuffle size={18} />
          随机分组
        </button>
      </form>
    )

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl">
          {members.length} 人 · {groups.length} 组
        </h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="button" onClick={() => setGroups([])}>
            <PenLine size={16} />
            修改
          </button>
          <button type="button" className="button" onClick={divide}>
            <Shuffle size={16} />
            重新分组
          </button>
          <button
            type="button"
            className="button"
            onClick={() => {
              void copy()
            }}
          >
            <Copy size={16} />
            {copyStatus === 'ok' ? '已复制' : '复制结果'}
          </button>
        </div>
      </div>
      {copyStatus === 'manual' && (
        <label className="label mb-4">
          请选中下方文本手动复制
          <textarea className="field" value={text} readOnly onFocus={(e) => e.target.select()} />
        </label>
      )}
      <div className="well mb-5 flex flex-wrap items-center gap-4 p-4">
        <button
          type="button"
          className="button primary"
          onClick={() => {
            const next = shuffle(groups.map((_, i) => i).filter((i) => !order.includes(i)))[0]
            setOrder(next === undefined ? [] : [...order, next])
          }}
        >
          <Dices size={18} />
          {order.length === groups.length ? '清空汇报顺序' : '抽汇报组'}
        </button>
        <p role="status" className="text-lg">
          {current !== undefined ? `请第 ${current + 1} 组汇报` : '还没有抽取汇报组'}
        </p>
        {order.length > 0 && (
          <p className="minor wrap-anywhere">已抽顺序　{order.map((i) => i + 1).join(' → ')}</p>
        )}
      </div>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((group, i) => (
          <li
            className={`panel ${current === i ? 'well ring-2 ring-blue-500' : ''}`}
            key={group[0]}
          >
            <h3 className="mb-2 text-xl font-bold">
              第 {i + 1} 组 <small className="minor subtle font-normal">· {group.length} 人</small>
            </h3>
            <p className="text-xl leading-relaxed wrap-anywhere">{group.join('　')}</p>
          </li>
        ))}
      </ul>
    </>
  )
}
