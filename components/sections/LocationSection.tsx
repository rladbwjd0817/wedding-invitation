'use client'

import { useEffect } from 'react'
import type { InvitationContent } from '@/lib/types'

declare global {
  interface Window {
    kakao: any // eslint-disable-line @typescript-eslint/no-explicit-any
  }
}

interface LocationSectionProps {
  location: InvitationContent['location']
  dateLine?: string
}

export default function LocationSection({ location, dateLine }: LocationSectionProps) {
  const { venueName, hall, address, lat, lng, mapQuery, transit, parking } = location

  useEffect(() => {
    const script = document.createElement('script')
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=ce0b7f577dbd7031221c5f63035179b4&autoload=false`
    script.onload = () => {
      window.kakao.maps.load(() => {
        const container = document.getElementById('kakao-map')
        const options = {
          center: new window.kakao.maps.LatLng(lat, lng),
          level: 3,
        }
        const map = new window.kakao.maps.Map(container, options)
        const marker = new window.kakao.maps.Marker({
          position: new window.kakao.maps.LatLng(lat, lng),
        })
        marker.setMap(map)
      })
    }
    document.head.appendChild(script)

    return () => {
      const existing = document.querySelector(`script[src*="dapi.kakao.com"]`)
      if (existing) existing.remove()
    }
  }, [lat, lng])

  return (
    <section className="py-16 bg-charcoal">
      {/* 섹션 제목 */}
      <div className="px-6 text-center mb-8">
        <h2 className="font-serif text-2xl text-gold tracking-wide">오시는 길</h2>
        <p className="font-sans text-xs text-warm-white/60 mt-2 tracking-[0.15em]">
          How to get there
        </p>
      </div>

      {/* 카카오맵 */}
      <div id="kakao-map" className="w-full h-62.5" />

      {/* 외부 지도 앱 연결 버튼 */}
      <div className="px-6 mt-4 flex gap-3">
        <a
          href={`https://map.kakao.com/link/search/${encodeURIComponent(mapQuery)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 py-3 text-center font-sans text-xs text-warm-white/70 border border-warm-white/20 rounded tracking-widest"
        >
          카카오맵
        </a>
        <a
          href={`https://map.naver.com/search?query=${encodeURIComponent(mapQuery)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 py-3 text-center font-sans text-xs text-warm-white/70 border border-warm-white/20 rounded tracking-widest"
        >
          네이버맵
        </a>
      </div>

      {/* 장소 텍스트 정보 */}
      <div className="px-6 mt-8 text-center">
        <p className="font-serif text-lg text-warm-white tracking-wide">{venueName}</p>
        {hall && <p className="font-sans text-xs text-warm-white/50 mt-1 tracking-[0.06em]">{hall}</p>}
        <p className="font-sans text-xs text-warm-white/40 mt-4 tracking-[0.08em]">{address}</p>
        {dateLine && (
          <p className="font-sans text-xs text-warm-white/40 mt-1 tracking-[0.08em]">{dateLine}</p>
        )}
      </div>

      {/* 교통 안내 */}
      <div className="px-6 mt-6 space-y-3">

        {/* 대중교통 */}
        {transit && transit.lines.length > 0 && (
          <div className="border border-warm-white/15 rounded-lg px-5 py-4">
            <div className="flex items-center gap-2 mb-3">
              <svg viewBox="0 0 20 16" fill="none" className="w-4 h-4 text-warm-white/50" aria-hidden="true">
                <rect x="1" y="1" width="18" height="11" rx="2" stroke="currentColor" strokeWidth="1.3"/>
                <path d="M1 5h18M7 5v7M13 5v7" stroke="currentColor" strokeWidth="1.3"/>
                <circle cx="4.5" cy="14" r="1.5" fill="currentColor"/>
                <circle cx="15.5" cy="14" r="1.5" fill="currentColor"/>
              </svg>
              <span className="font-sans text-xs text-warm-white/70 tracking-wider">대중교통</span>
            </div>
            <div className="font-sans text-xs text-warm-white/45 leading-relaxed">
              {transit.lines.map((line, i) => <p key={i}>{line}</p>)}
            </div>
            {transit.note && (
              <p className="font-sans text-xs text-warm-white/35 mt-3">{transit.note}</p>
            )}
          </div>
        )}

        {/* 주차 */}
        {parking && (
          <div className="border border-warm-white/15 rounded-lg px-5 py-4">
            <div className="flex items-center gap-2 mb-3">
              <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4 text-warm-white/50" aria-hidden="true">
                <rect x="1" y="1" width="14" height="14" rx="3" stroke="currentColor" strokeWidth="1.3"/>
                <path d="M5.5 11.5V4.5H9a3 3 0 0 1 0 5H5.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
              </svg>
              <span className="font-sans text-xs text-warm-white/70 tracking-wider">주차</span>
            </div>
            <p className="font-sans text-xs text-warm-white/45 leading-relaxed">{parking}</p>
          </div>
        )}

      </div>
    </section>
  )
}
