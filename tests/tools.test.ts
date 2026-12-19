import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'

import { findTool, tools } from '../shared/tools.ts'
import { balance, checkBid, fitsCode, inventory } from '../src/lib/auction.ts'
import { makeGroups, participants } from '../src/lib/groups.ts'
import { ballRadius, floor, scoreLayout, simulate, summarize, width } from '../src/lib/pachinko.ts'
import { formatTime, readDuration } from '../src/lib/timer.ts'
import occupations from '../src/tools/occupation/occupations.json' with { type: 'json' }
import values from '../src/tools/values/values.json' with { type: 'json' }

await test('每个目录项均有明确的本地工具入口，外部站点不进入下载路径', () => {
  assert.equal(new Set(tools.map((item) => item.id)).size, tools.length)
  for (const tool of tools) {
    assert.match(tool.id, /^[a-z]+(-[a-z]+)*$/)
    assert.equal(findTool(tool.id), tool)
    assert.ok(existsSync(`src/tools/${tool.id}/index.tsx`))
  }
  for (const path of ['major', 'timer.js', '../timer', '__proto__', '']) {
    assert.equal(findTool(path), undefined)
  }
})

await test('原始卡片完整，代码合法且可按任意位筛选', () => {
  assert.equal(occupations.length, 136)
  assert.equal(values.length, 13)
  assert.equal(new Set(values.map((c) => c.name)).size, values.length)
  for (const item of occupations) {
    assert.ok(item.description)
    assert.match(item.code, /^[RIASEC]{3}$/)
    assert.equal(new Set(item.code).size, 3)
  }
  const job = occupations[0]
  assert.ok(fitsCode(job, ['', 'I', 'A']))
  assert.ok(!fitsCode(job, ['', 'A', 'I']))
})

await test('同名职业只卖一次，撤销后恢复所有代码', () => {
  const sales = [
    {
      card: occupations.find((c) => c.name === '理发师') ?? occupations[0],
      bidder: 'A',
      price: 30,
    },
  ]
  const sold = inventory(occupations, sales)
  assert.equal(sold.choices.length, 130)
  assert.equal(sold.available.filter((c) => c.name === '理发师').length, 0)
  const restored = inventory(occupations, [])
  assert.equal(restored.choices.length, 131)
  assert.equal(restored.available.filter((c) => c.name === '理发师').length, 3)
})

await test('分组核算余额，允许花完预算，禁止超支、空买家和无效点数', () => {
  const sales = [
    { card: values[0], bidder: 'A', price: 30 },
    { card: values[1], bidder: 'B', price: 100 },
  ]
  assert.equal(balance(sales, 'A', 100), 70)
  assert.equal(balance(sales, 'B', 100), 0)
  assert.equal(checkBid(100, 'A', 70, sales), '')
  for (const price of [0, -2, 1.1, 71, NaN, Infinity]) assert.ok(checkBid(100, ' A ', price, sales))
  assert.ok(checkBid(100, '   ', 1, sales))
  assert.ok(checkBid(0, 'A', 1, []))
})

await test('不同人数和组数下每人出现一次，最大人数差为 1', () => {
  for (const n of [2, 7, 40, 53, 300]) {
    const members = participants('', n, false)
    for (const count of [2, Math.ceil(n / 2), n].filter((c) => c >= 2)) {
      const groups = makeGroups(members, count)
      const lengths = groups.map((a) => a.length)
      assert.equal(groups.length, count)
      assert.deepEqual(groups.flat().toSorted(), members.toSorted())
      assert.ok(Math.max(...lengths) - Math.min(...lengths) <= 1)
    }
  }
  assert.deepEqual(participants(' A \r\n\n B\n', 0, true), ['A', 'B'])
  assert.throws(() => makeGroups(['A', 'A'], 2))
  assert.throws(() => makeGroups(['A', 'B'], 3))
  assert.throws(() => makeGroups(['A', 'B'], 1.5))
})

await test('计时器校验时长和跨分钟显示', () => {
  assert.equal(readDuration('99', '59'), 5999)
  assert.equal(readDuration('', '9'), 9)
  for (const [m, s] of [
    ['0', '0'],
    ['100', '0'],
    ['0', '60'],
    ['-1', '5'],
    ['0', '0.5'],
  ])
    assert.equal(readDuration(m, s), 0)
  assert.equal(formatTime(60), '01:00')
  assert.equal(formatTime(59), '00:59')
  assert.equal(formatTime(0), '00:00')
})

await test('覆盖边缘位置与正中碰撞，落点在槽内且计分与观测一致', () => {
  const scores = scoreLayout()
  assert.deepEqual(
    scores.toSorted((a, b) => a - b),
    [10, 10, 10, 10, 10, 20, 20, 20, 30, 50],
  )
  const counts = Array.from({ length: 10 }, () => 0)
  let total = 0
  let shots = 0
  for (let aim = 0; aim <= 100; aim += 2) {
    for (const velocity of [-75, -30, 0, 30, 75]) {
      const { slot, path } = simulate(aim, velocity)
      assert.ok(slot >= 0 && slot < 10)
      assert.ok(path.every((p) => p.x >= ballRadius && p.x <= width - ballRadius))
      assert.equal(path.at(-1)?.y, floor)
      assert.ok(path.length < 600)
      counts[slot]++
      total += scores[slot]
      shots++
    }
  }
  assert.deepEqual(summarize(counts, scores), { shots, total, mean: total / shots })
})
