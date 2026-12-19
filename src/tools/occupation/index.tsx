import './font.css'
import { useState } from 'react'

import { Auction } from '../../components/Auction'
import { fitsCode } from '../../lib/auction'
import occupations from './occupations.json'

const names = ['R 现实型', 'I 研究型', 'A 艺术型', 'S 社会型', 'E 企业型', 'C 事务型']

export default function Occupation() {
  const [filters, setFilters] = useState(['', '', ''])
  const cards = occupations.filter((card) => fitsCode(card, filters))
  return (
    <Auction
      cards={cards}
      noun="职业"
      filter={
        <fieldset className="min-w-0">
          <legend className="sr-only">霍兰德代码</legend>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-sm">霍兰德代码</span>
            <button
              type="button"
              className="text-link px-1 text-sm"
              onClick={() => setFilters(['', '', ''])}
            >
              清除
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {['第一位', '第二位', '第三位'].map((position, i) => (
              <select
                aria-label={`霍兰德代码${position}`}
                key={position}
                className="field"
                value={filters[i]}
                onChange={(event) =>
                  setFilters(filters.map((v, j) => (i === j ? event.target.value : v)))
                }
              >
                <option value="">{position}</option>
                {names.map((name) => (
                  <option
                    value={name[0]}
                    disabled={filters[i] !== name[0] && filters.includes(name[0])}
                    key={name}
                  >
                    {name}
                  </option>
                ))}
              </select>
            ))}
          </div>
        </fieldset>
      }
    />
  )
}
