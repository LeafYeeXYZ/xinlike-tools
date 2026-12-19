import { Play, Square, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'

import type { Card } from '../lib/auction'
import { shuffle } from '../lib/random'

export function RollingDraw({
  options,
  onPick,
}: {
  options: Card[]
  onPick: (card: Card) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()
  const [deck, setDeck] = useState<Card[]>([])
  const [index, setIndex] = useState(0)
  useEffect(() => {
    if (!deck.length) return
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % deck.length), 160)
    return () => clearInterval(timer)
  }, [deck])

  return (
    <>
      <button
        className="button"
        disabled={options.length === 0}
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setDeck(shuffle(options))
          setIndex(0)
          dialog.current?.showModal()
        }}
      >
        <Play size={16} />
        滚动抽取
      </button>
      <dialog
        className="bg bd m-auto w-[min(92vw,50rem)] p-6 shadow-xl"
        ref={dialog}
        aria-labelledby={id}
        onClose={() => setDeck([])}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 id={id}>滚动抽取</h2>
          <button
            className="square"
            type="button"
            aria-label="取消抽取"
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        <div className="grid min-h-[min(30dvh,16rem)] place-items-center" aria-hidden="true">
          <p className="stage-title motion-reduce:hidden">{deck[index]?.name}</p>
          <p className="motion-safe:hidden">抽取中…</p>
        </div>
        <div className="actions">
          <button
            type="button"
            className="button primary"
            onClick={() => {
              onPick(deck[index])
              dialog.current?.close()
            }}
          >
            <Square size={18} />
            停止抽取
          </button>
        </div>
      </dialog>
    </>
  )
}
