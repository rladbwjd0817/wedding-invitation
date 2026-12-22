'use client'

import { useRef, useState } from 'react'

export interface VenuePick {
  venueName: string
  address: string
  lat: number
  lng: number
  mapQuery: string
}

const INPUT =
  'w-full bg-warm-white/5 border border-warm-white/15 rounded-lg px-3 py-2.5 ' +
  'font-sans text-sm text-warm-white placeholder:text-warm-white/25 ' +
  'outline-none focus:border-gold/50 transition-colors'

export default function VenueSearch({ onPick }: { onPick: (v: VenuePick) => void }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<VenuePick[]>([])
  const [status, setStatus] = useState<'idle' | 'loading' | 'empty' | 'error'>('idle')
  const reqId = useRef(0)

  async function search() {
    const q = query.trim()
    if (!q) return
    const id = ++reqId.current
    setStatus('loading')
    setResults([])
    try {
      const res = await fetch(`/api/venue?q=${encodeURIComponent(q)}`, { cache: 'no-store' })
      if (id !== reqId.current) return // 더 최근 검색이 있으면 무시
      if (!res.ok) { setStatus('error'); return }
      const data = (await res.json()) as { results?: VenuePick[] }
      if (id !== reqId.current) return
      const list = data.results ?? []
      setResults(list.slice(0, 8))
      setStatus(list.length ? 'idle' : 'empty')
    } catch {
      if (id === reqId.current) setStatus('error')
    }
  }

  function pick(r: VenuePick) {
    onPick(r)
    setResults([])
    setQuery('')
    setStatus('idle')
  }

  return (
    <div className="rounded-lg border border-gold/25 p-3 space-y-2" style={{ backgroundColor: 'rgba(184,149,106,0.06)' }}>
      <label className="block font-sans text-[11px] text-gold/80 mb-1 tracking-wide">
        식장 검색 (이름을 입력하면 주소·지도가 자동 입력돼요)
      </label>
      <div className="flex items-center gap-2">
        <input
          className={INPUT}
          value={query}
          placeholder="예: W시티컨벤션, 더컨벤션 울산"
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); search() } }}
        />
        <button
          type="button"
          onClick={search}
          disabled={!query.trim() || status === 'loading'}
          className="shrink-0 px-4 py-2.5 rounded-lg bg-gold text-warm-white font-sans text-sm font-medium tracking-wide disabled:opacity-30 transition-opacity"
        >
          {status === 'loading' ? '검색 중…' : '검색'}
        </button>
      </div>

      {status === 'empty' && (
        <p className="font-sans text-xs text-warm-white/40">검색 결과가 없어요. 다른 이름으로 검색해보세요.</p>
      )}
      {status === 'error' && (
        <p className="font-sans text-xs" style={{ color: '#F87171' }}>검색에 실패했어요. 잠시 후 다시 시도해주세요.</p>
      )}

      {results.length > 0 && (
        <ul className="space-y-1">
          {results.map((r, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => pick(r)}
                className="w-full text-left rounded-lg border border-warm-white/10 px-3 py-2 hover:border-gold/50 transition-colors"
              >
                <span className="block font-sans text-sm text-warm-white">{r.venueName}</span>
                <span className="block font-sans text-[11px] text-warm-white/40 mt-0.5">
                  {r.address}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
